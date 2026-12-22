# Clous

A dark-mode, GPU-accelerated personal blog and portfolio. Articles float in a
spatial carousel over a liquid WebGL backdrop, open in a distraction-free reader,
and can be found by typing a question into the "Ask my blog" bar.

Built with **React**, **Tailwind CSS** and **OGL** (a tiny WebGL library) with
hand-written GLSL shaders.

## Write or edit a post

All posts live in [`src/data/posts.js`](src/data/posts.js). On GitHub you can edit it in the browser
(open the file → ✏️ pencil → **Commit changes**) and the site rebuilds itself in about a minute.

Copy an existing post object to the **top** of the `POSTS` list and change it:

```js
{
  slug: "my-new-post",               // used in the link: /#/post/my-new-post
  title: "My new post",
  category: "AI Systems",            // the small label on the card
  date: "2026-12-22",
  accent: [0.08, 0.86, 1.0],         // glow colour for the backdrop (RGB, 0–1)
  accentHex: "#22d3ee",              // the same colour for the interface
  excerpt: "One or two sentences shown on the card.",
  tags: ["ai", "ideas"],
  keywords: ["words", "people", "might", "type"],   // helps "Ask my blog" find it
  blocks: [
    { type: "p", text: "A paragraph." },
    { type: "h2", text: "A heading" },
    { type: "list", items: ["First point", "Second point"] },
    { type: "quote", text: "A pull quote." },
    { type: "prompt", label: "My prompt", text: "A copyable AI prompt." },
    { type: "code", lang: "python", code: "print('a copyable code snippet')" },
  ],
},
```

Your name, bio, WhatsApp link and social links are in [`src/config.js`](src/config.js).

> **WhatsApp link:** `wa.me` links need a phone number in international format,
> e.g. `https://wa.me/2567XXXXXXXX`. A name alone won't open a chat.

## How it stays fast — the Adaptive Performance Engine

[`src/lib/perf.js`](src/lib/perf.js) picks a render tier before anything heavy loads:

| Tier | When | What runs |
|---|---|---|
| **high** | Desktop-class GPU on a fast connection | Full-resolution GLSL backdrop, 1,400 particles, cursor ribbons |
| **medium** | Capable phones and tablets | Same shaders at reduced resolution, 500 particles |
| **low** | No WebGL, software or entry-level GPU, 2G/3G, data saver, low memory, or reduced motion | No WebGL at all: CSS glass gradients animated by the compositor |

The WebGL code (`src/gl`, `src/fx`) is a separate ~17 KB (gzipped) download that low-tier visitors never fetch.
While running, the engine measures real frame rate and steps down if a device can't keep up.
Visitors can switch modes with the **GPU / LITE** button in the top bar; to test, add `?mode=full` or `?mode=lite` to the address.

## Project map

```
src/
  config.js            your name, bio, WhatsApp and social links
  data/posts.js        the articles
  gl/shaders.js        GLSL: liquid orb with chromatic aberration, particle field
  gl/engine.js         OGL renderer, pointer physics, FPS watchdog
  fx/ribbons.js        neon cursor / touch ribbons
  lib/perf.js          Adaptive Performance Engine
  lib/ask.js           "Ask my blog" matcher (runs in the browser, no server)
  components/          Carousel, Reader, AskBar, HUD, AuthorCard, Backdrop
```

## Run it on a computer

```bash
npm install
npm run dev      # local preview
npm run build    # production files in dist/
```

## Publishing

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it.
One-time setup in the repository: **Settings → Pages → Source: GitHub Actions**.
