/**
 * Blog posts. Add a new object to the top of POSTS to publish.
 *
 * Block types: p, h2, list, quote, prompt (copyable AI prompt), code (copyable snippet).
 * `keywords` feed the "Ask my blog" navigator; add words people might type.
 */

export const POSTS = [
  {
    slug: "ai-workflow-automation",
    title: "From Inbox Chaos to a Calm Pipeline: Your First AI Workflow",
    category: "AI Systems",
    date: "2026-12-18",
    accent: [0.08, 0.86, 1.0],
    accentHex: "#22d3ee",
    excerpt:
      "Most automation fails because it starts with tools instead of the work. Here's a four-step pattern for turning one repetitive task into a reliable AI-assisted pipeline.",
    tags: ["automation", "workflow", "LLM", "productivity"],
    keywords: ["ai", "automation", "automate", "agents", "agent", "llm", "claude", "prompt", "pipeline", "email", "inbox", "workflow", "productivity", "zapier", "python", "api"],
    blocks: [
      { type: "p", text: "Every team I work with has the same hidden tax: dozens of small, repetitive decisions made by hand every day. Which email needs a reply today? Which form is complete? Which customer message is a complaint? None is hard. Together they eat the morning." },
      { type: "p", text: "AI models are now good at exactly this kind of judgment, but most first attempts at automation stall. They start with a tool and go looking for a problem. The pattern below starts with the work instead." },
      { type: "h2", text: "1. Pick one decision, not one department" },
      { type: "p", text: "Write the decision as a single sentence with a clear output: “Label each incoming message as urgent, routine or spam.” If you can't write the output as a short list of options, the task is not ready to automate yet." },
      { type: "h2", text: "2. Write the rules a new colleague would need" },
      { type: "p", text: "Before touching code, write the instructions you would give a capable new hire on their first day. These become your prompt. Be concrete about edge cases, and say what to do when unsure." },
      {
        type: "prompt",
        label: "Triage prompt",
        text:
          "You sort incoming customer messages for a small business.\n\nLabel each message with exactly one of: URGENT, ROUTINE, SPAM.\n- URGENT: payment problems, safety issues, or a customer who says they will cancel.\n- ROUTINE: questions, feedback, and requests that can wait 24 hours.\n- SPAM: marketing, scams, or messages unrelated to our services.\n\nIf you are unsure, choose URGENT and explain why in one sentence.\n\nReply as JSON: {\"label\": \"...\", \"reason\": \"...\"}",
      },
      { type: "h2", text: "3. Wrap it in a few lines of code" },
      { type: "p", text: "The model call is the easy part. What makes it reliable is structured output, a fallback when the answer is malformed, and a log of every decision so a person can review it." },
      {
        type: "code",
        lang: "python",
        code:
          "import json\nimport anthropic\n\nclient = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY from the environment\nPROMPT = open(\"triage_prompt.txt\").read()\n\ndef triage(message: str) -> dict:\n    reply = client.messages.create(\n        model=\"claude-sonnet-5-5\",\n        max_tokens=200,\n        system=PROMPT,\n        messages=[{\"role\": \"user\", \"content\": message}],\n    )\n    try:\n        result = json.loads(reply.content[0].text)\n    except (json.JSONDecodeError, IndexError):\n        result = {\"label\": \"URGENT\", \"reason\": \"Could not parse; sent to a person.\"}\n    log_decision(message, result)  # keep an audit trail\n    return result",
      },
      { type: "h2", text: "4. Keep a human on the edge cases" },
      { type: "p", text: "Run the pipeline in “suggest” mode for two weeks. A person accepts or corrects every label. Corrections become examples in the prompt. When the correction rate is low enough for the stakes involved, let it act on its own, and keep sampling a few decisions every week." },
      { type: "quote", text: "Automate the decision you understand, review the ones you don't, and write down the difference." },
      { type: "p", text: "Start with one decision. Once it runs quietly in the background, the next one is twice as easy, because the logging, review and fallback pieces are already built." },
    ],
  },
  {
    slug: "tech-for-emerging-markets",
    title: "Building for the Next Billion: Design Rules for Emerging Markets",
    category: "Innovation",
    date: "2026-12-10",
    accent: [0.10, 0.95, 0.62],
    accentHex: "#34d399",
    excerpt:
      "Shared phones, prepaid data, power cuts and mobile money. Products that win in markets like Uganda treat these as design inputs, not edge cases.",
    tags: ["emerging markets", "mobile-first", "offline-first", "Africa"],
    keywords: ["emerging", "markets", "africa", "uganda", "kampala", "next billion", "mobile", "money", "momo", "ussd", "offline", "data", "bandwidth", "3g", "low-end", "android", "fintech", "startup", "solutions"],
    blocks: [
      { type: "p", text: "Many products are designed in an office with fibre internet, a new laptop and a phone that's never below 50% battery. Then they meet the real world: a shared Android phone with 2 GB of storage, data bought in small daily bundles, and a power cut in the middle of checkout." },
      { type: "p", text: "Building for emerging markets is not about making a “lite” version of something designed elsewhere. It's a different set of constraints, and great products start from them." },
      { type: "h2", text: "Treat data as money" },
      { type: "p", text: "For prepaid users, every megabyte has a price. Ship small pages, compress images aggressively, and never auto-play video. Show file sizes before downloads so people can decide." },
      { type: "h2", text: "Assume the connection will drop" },
      { type: "p", text: "Offline-first is not a feature; it's the baseline. Cache the app shell, queue actions while offline and sync when the network returns. A service worker gets you most of the way." },
      {
        type: "code",
        lang: "javascript",
        code:
          "// sw.js: serve cached pages first, refresh them in the background\nconst CACHE = \"app-v1\";\n\nself.addEventListener(\"fetch\", (event) => {\n  if (event.request.method !== \"GET\") return;\n  event.respondWith(\n    caches.open(CACHE).then(async (cache) => {\n      const cached = await cache.match(event.request);\n      const network = fetch(event.request)\n        .then((res) => {\n          if (res.ok) cache.put(event.request, res.clone());\n          return res;\n        })\n        .catch(() => cached);\n      return cached || network;\n    })\n  );\n});",
      },
      { type: "h2", text: "Meet people where they already pay and talk" },
      {
        type: "list",
        items: [
          "Mobile money is the default wallet for many people. Integrate it before cards.",
          "WhatsApp is where customers already are. Use it for receipts, reminders and support.",
          "USSD and SMS reach feature phones that will never run your app.",
          "Shared devices mean short sessions, easy sign-out and no assumptions about who is holding the phone.",
        ],
      },
      { type: "h2", text: "Design with, not for" },
      { type: "p", text: "The best research tool is a week in the market with the people you're building for. Watch how a shopkeeper records sales, how a teacher shares notes, how a family shares one phone. The workarounds they've invented are your product roadmap." },
      { type: "quote", text: "Constraints are not the enemy of good design. Ignoring them is." },
    ],
  },
  {
    slug: "digital-pedagogy",
    title: "Digital Pedagogy: Teaching Well When the Classroom Is a Phone",
    category: "Digital Pedagogy",
    date: "2026-12-02",
    accent: [0.58, 0.32, 1.0],
    accentHex: "#a78bfa",
    excerpt:
      "Putting lessons online is easy; making people learn from them is not. Five principles for teaching through small screens, with AI as a teaching assistant rather than a replacement.",
    tags: ["education", "teaching", "edtech", "AI in education"],
    keywords: ["pedagogy", "teaching", "teacher", "teachers", "learning", "learners", "students", "education", "school", "classroom", "lesson", "lesson plan", "curriculum", "edtech", "e-learning", "course", "exam"],
    blocks: [
      { type: "p", text: "When schools moved online, many simply recorded the same lecture and posted it. Learners watched, or meant to, and forgot. A phone is not a small classroom. It's a different medium, and it rewards different teaching." },
      { type: "h2", text: "1. Short, then practice" },
      { type: "p", text: "Explain one idea in a few minutes, then ask the learner to use it straight away. Retrieval, not re-watching, is what makes ideas stick." },
      { type: "h2", text: "2. Design for the 5-inch screen and the 1-hour bundle" },
      { type: "p", text: "Use large text, one idea per screen, and downloadable notes that work offline. Audio is often better than video: it's smaller and can be followed while doing chores." },
      { type: "h2", text: "3. Make feedback instant" },
      { type: "p", text: "Auto-marked quick checks after each section tell learners where they stand. Save teacher time for the feedback only a person can give." },
      { type: "h2", text: "4. Keep the community in the loop" },
      { type: "p", text: "Study groups on WhatsApp or Telegram turn isolated learners into a class. Give them a weekly question to discuss, not just a link to watch." },
      { type: "h2", text: "5. Use AI as a teaching assistant" },
      { type: "p", text: "AI can draft lesson plans, generate practice questions at several difficulty levels and explain a concept in simpler words. The teacher stays in charge of what is accurate, appropriate and true to the curriculum." },
      {
        type: "prompt",
        label: "Lesson plan prompt",
        text:
          "Act as an experienced teacher. Create a 40-minute lesson plan for [class, e.g. P.6] on [topic] following the Ugandan curriculum.\n\nInclude:\n1. Learning outcomes (2–3, measurable)\n2. A 5-minute starter that connects to learners' daily life\n3. Main activity with clear teacher and learner roles\n4. Three quick check questions with answers\n5. A take-home task that needs no internet\n\nKeep the language simple and the materials low-cost.",
      },
      { type: "quote", text: "Technology changes where learning happens. Good teaching still decides whether it happens." },
    ],
  },
  {
    slug: "future-hardware",
    title: "The Next Decade of Hardware: Edge AI, Better Batteries and Repairable Devices",
    category: "Future Hardware",
    date: "2026-11-24",
    accent: [0.95, 0.45, 0.85],
    accentHex: "#f472b6",
    excerpt:
      "The most important hardware shifts won't happen in flagship phones. They'll happen in cheap devices that run AI offline, last longer between charges and can be fixed at the corner shop.",
    tags: ["hardware", "edge AI", "batteries", "repair"],
    keywords: ["hardware", "future", "innovation", "device", "devices", "chip", "chips", "npu", "edge", "on-device", "battery", "batteries", "solar", "repair", "repairable", "iot", "sensor", "sensors", "phone", "laptop", "robotics"],
    blocks: [
      { type: "p", text: "Hardware headlines tend to follow the most expensive devices. The changes that will matter most for most people are quieter: what a low-cost phone, sensor or laptop can do in five years' time." },
      { type: "h2", text: "AI moves onto the device" },
      { type: "p", text: "Dedicated neural processors are spreading from flagship phones into mid-range and budget chips. Small language and vision models are getting more capable at a given size. Together, these make offline AI realistic: translation, voice typing and tutoring that work without a data bundle and keep personal data on the device." },
      { type: "h2", text: "Energy becomes the real spec" },
      { type: "p", text: "Where power is unreliable, battery life matters more than benchmark scores. Expect continued progress in battery chemistry, more efficient chips and better solar charging, all aimed at devices that last days, not hours." },
      { type: "h2", text: "Repair is a feature" },
      { type: "p", text: "Right-to-repair rules and modular designs are pushing manufacturers toward replaceable batteries and screens. In markets with strong repair cultures, that means devices that live longer and cost less to own." },
      { type: "h2", text: "Sensors everywhere, cheaply" },
      {
        type: "list",
        items: [
          "Soil and weather sensors that tell a farmer when to plant or irrigate",
          "Low-cost air-quality monitors for schools and clinics",
          "Smart meters that make pay-as-you-go solar affordable",
        ],
      },
      { type: "p", text: "Each needs the same things: low power, long-range low-bandwidth radio and data that's useful to the person who owns the device." },
      {
        type: "code",
        lang: "python",
        code:
          "# Tiny on-device rule: only send data when something changes,\n# saving battery and airtime on a solar-powered soil sensor.\nTHRESHOLD = 0.05  # 5% change in soil moisture\n\ndef should_send(previous: float, current: float) -> bool:\n    if previous == 0:\n        return True\n    return abs(current - previous) / previous >= THRESHOLD",
      },
      { type: "quote", text: "The future of hardware isn't the most powerful device. It's the most useful device people can afford to own and fix." },
    ],
  },
];

const WORDS_PER_MINUTE = 220;

/** Estimated minutes to read a post, rounded up. */
export function readTime(post) {
  const text = post.blocks
    .map((b) => b.text || b.code || (b.items || []).join(" "))
    .join(" ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
