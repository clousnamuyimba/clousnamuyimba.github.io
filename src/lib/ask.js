/**
 * "Ask my blog" — an on-device navigator.
 *
 * Turns a typed question into either:
 *   { kind: "author" }                     → show the author card
 *   { kind: "post", index, score, post }   → glide the carousel to that post
 *   { kind: "none" }                       → nothing relevant
 *
 * It scores every post with weighted keyword matching plus a small synonym map,
 * so "show me stuff on robots" finds the hardware post. Nothing is sent to a
 * server: it runs entirely in the visitor's browser.
 */

const STOPWORDS = new Set(
  "a an the and or of on in to for about with me my show find any some anything something articles article posts post blog read want what whats is are do does how i you your there tell give stuff things thing please can on onto".split(" ")
);

const SYNONYMS = {
  ai: ["artificial", "intelligence", "llm", "model", "models", "agent", "agents", "gpt", "claude", "machine", "ml"],
  automation: ["automate", "automating", "automated", "workflow", "workflows", "pipeline", "zapier", "bot", "bots"],
  teaching: ["teach", "teacher", "teachers", "pedagogy", "classroom", "school", "schools", "education", "learning", "learners", "students", "lesson", "lessons", "curriculum", "edtech"],
  emerging: ["africa", "african", "uganda", "kampala", "kenya", "nigeria", "developing", "global", "south", "billion", "frontier"],
  mobile: ["phone", "phones", "android", "smartphone", "ussd", "sms", "momo", "money"],
  hardware: ["device", "devices", "chip", "chips", "gadget", "gadgets", "robot", "robots", "robotics", "sensor", "sensors", "iot", "battery", "batteries", "laptop", "npu", "silicon"],
  future: ["innovation", "innovations", "trends", "next", "tomorrow", "upcoming"],
  offline: ["bandwidth", "data", "connectivity", "internet", "network", "3g"],
};

const AUTHOR_PATTERNS = [
  /\bwho\b.*\b(you|author|writes?|wrote|behind|runs?|owns?)\b/,
  /\b(author|about (you|the author|me)|bio|biography|contact|reach (you|out)|hire|whatsapp|portfolio|your work)\b/,
  /^(who|about)\??$/,
];

/** A tiny English stemmer: "teachers" → "teach", "devices" → "device". */
function stem(word) {
  let w = word.replace(/'s$/, "");
  if (w.length <= 4) return w;
  if (w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (/(ss|x|ch|sh)es$/.test(w)) return w.slice(0, -2);
  if (w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  if (w.endsWith("ing") && w.length > 5) return w.slice(0, -3);
  if (w.endsWith("ed") && w.length > 4) return w.slice(0, -2);
  if (w.endsWith("er") && w.length > 4) return w.slice(0, -2);
  return w;
}

function tokenize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter((w) => w && !STOPWORDS.has(w));
}

/** Expand query words with synonyms in both directions. */
function expand(words) {
  const out = new Set(words);
  for (const w of words) {
    for (const [key, list] of Object.entries(SYNONYMS)) {
      if (w === key || list.includes(w)) {
        out.add(key);
        list.forEach((s) => out.add(s));
      }
    }
  }
  return [...out];
}

/** Pre-computes a weighted bag of stems for each post. */
export function buildIndex(posts) {
  return posts.map((post) => {
    const fields = [
      [post.title, 3],
      [post.category, 3],
      [(post.tags || []).join(" "), 2],
      [(post.keywords || []).join(" "), 2],
      [post.excerpt, 1],
      [post.blocks.map((b) => b.text || (b.items || []).join(" ")).join(" "), 0.25],
    ];
    const weights = new Map();
    for (const [text, weight] of fields) {
      for (const w of tokenize(text)) {
        const s = stem(w);
        weights.set(s, Math.max(weights.get(s) || 0, weight));
      }
    }
    return weights;
  });
}

export function ask(query, posts, index) {
  const q = query.trim().toLowerCase();
  if (!q) return { kind: "none" };
  if (AUTHOR_PATTERNS.some((re) => re.test(q))) return { kind: "author" };

  const raw = tokenize(q);
  if (!raw.length) return { kind: "none" };
  const original = new Set(raw.map(stem));
  const terms = expand(raw).map(stem);

  let best = { score: 0, index: -1 };
  index.forEach((weights, i) => {
    let score = 0;
    for (const t of new Set(terms)) {
      const w = weights.get(t);
      if (w) score += original.has(t) ? w : w * 0.6; // exact words beat synonyms
    }
    // Small bonus for the title containing the whole query phrase
    if (posts[i].title.toLowerCase().includes(q)) score += 3;
    if (score > best.score) best = { score, index: i };
  });

  if (best.index < 0 || best.score < 1.5) return { kind: "none" };
  return { kind: "post", index: best.index, score: best.score, post: posts[best.index] };
}

export const SUGGESTIONS = [
  "Show me articles on AI automation",
  "Building for emerging markets",
  "Teaching with phones",
  "Future hardware",
  "Who is the author?",
];
