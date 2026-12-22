import { useEffect, useLayoutEffect, useRef, useState } from "react";
import CopyBlock from "./CopyBlock.jsx";
import { readTime } from "../data/posts.js";

const fmtDate = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

const closedClip = (o) => `circle(0px at ${o.x}px ${o.y}px)`;
const openClip = (o) => `circle(150vmax at ${o.x}px ${o.y}px)`;

function Block({ block, accent }) {
  switch (block.type) {
    case "h2":
      return <h2>{block.text}</h2>;
    case "quote":
      return <blockquote>{block.text}</blockquote>;
    case "list":
      return (
        <ul>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "prompt":
      return <CopyBlock kind="prompt" label={block.label} text={block.text} accent={accent} />;
    case "code":
      return <CopyBlock kind="code" label={block.lang} text={block.code} accent={accent} />;
    default:
      return <p>{block.text}</p>;
  }
}

/**
 * Distraction-free reader. Opens with a two-layer liquid wipe from the button
 * that launched it: a coloured wave first, then the reading surface.
 */
export default function Reader({ post, next, origin, onClose, onNext }) {
  const [phase, setPhase] = useState("enter"); // enter → open → leave
  const scroller = useRef(null);
  const bar = useRef(null);
  const title = useRef(null);
  const o = origin || { x: window.innerWidth / 2, y: window.innerHeight / 2 };

  useLayoutEffect(() => {
    // Two frames so the browser paints the closed state before transitioning
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setPhase("open")));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (phase === "open") title.current?.focus({ preventScroll: true });
  }, [phase]);

  function close() {
    if (phase === "leave") return;
    setPhase("leave");
    setTimeout(onClose, 650);
  }

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // New article inside the reader: jump to top
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    if (bar.current) bar.current.style.transform = "scaleX(0)";
  }, [post.slug]);

  function onScroll() {
    const el = scroller.current;
    const max = el.scrollHeight - el.clientHeight;
    const p = max > 0 ? el.scrollTop / max : 1;
    if (bar.current) bar.current.style.transform = `scaleX(${p})`;
  }

  const open = phase === "open";
  const wave = open ? openClip(o) : closedClip(o);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="reader-title">
      {/* Layer 1: coloured liquid wave */}
      <div
        className="wipe-layer"
        style={{
          clipPath: wave,
          background: `radial-gradient(circle at ${o.x}px ${o.y}px, ${post.accentHex}, #7c3aed 45%, #050508 80%)`,
          transitionDelay: phase === "leave" ? "0.12s" : "0s",
        }}
      />
      {/* Layer 2: the reading surface, slightly behind the wave */}
      <div
        className="wipe-layer glass-strong"
        style={{ clipPath: wave, transitionDelay: phase === "leave" ? "0s" : "0.12s", background: "rgb(6 6 10 / 0.94)" }}
      >
        {/* Floating progress bar */}
        <div className="fixed inset-x-0 top-0 z-10 h-[3px] bg-white/5">
          <div
            ref={bar}
            className="h-full origin-left"
            style={{
              transform: "scaleX(0)",
              background: `linear-gradient(90deg, #22d3ee, #a78bfa, #34d399)`,
              boxShadow: `0 0 14px ${post.accentHex}`,
            }}
          />
        </div>

        <button
          type="button"
          onClick={close}
          className="glass fixed top-4 right-4 z-10 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-white/85 transition hover:text-white"
          aria-label="Close article and return to the feed"
        >
          <span aria-hidden="true">✕</span>
          <span className="hidden sm:inline">Close</span>
          <kbd className="hidden rounded border border-white/15 px-1.5 text-[10px] text-white/50 sm:inline">Esc</kbd>
        </button>

        <div ref={scroller} onScroll={onScroll} className="reader-scroll h-full overflow-y-auto">
          <article
            className="mx-auto max-w-[68ch] px-5 pt-24 pb-32 transition-all duration-700 sm:px-8"
            style={{
              opacity: open ? 1 : 0,
              transform: open ? "translateY(0)" : "translateY(24px)",
              transitionDelay: open ? "0.35s" : "0s",
              "--accent": post.accentHex,
            }}
          >
            <header>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold tracking-[0.18em] text-white/55 uppercase">
                <span
                  className="rounded-full border px-3 py-1.5"
                  style={{ borderColor: `${post.accentHex}55`, color: post.accentHex }}
                >
                  {post.category}
                </span>
                <span>{readTime(post)} min read</span>
                <span aria-hidden="true">·</span>
                <time dateTime={post.date}>{fmtDate(post.date)}</time>
              </div>
              <h1
                id="reader-title"
                ref={title}
                tabIndex={-1}
                className="mt-6 text-[2.1rem] leading-[1.1] font-semibold tracking-tight text-white outline-none sm:text-5xl"
              >
                {post.title}
              </h1>
              <p className="mt-6 font-serif text-xl leading-relaxed text-white/70">{post.excerpt}</p>
              <div className="mt-10 h-px" style={{ background: `linear-gradient(90deg, ${post.accentHex}, transparent)` }} />
            </header>

            <div className="reader-prose mt-10">
              {post.blocks.map((b, i) => (
                <Block key={i} block={b} accent={post.accentHex} />
              ))}
            </div>

            <footer className="mt-20 border-t border-white/10 pt-10">
              {next && (
                <button
                  type="button"
                  onClick={() => onNext(next)}
                  className="glass group block w-full rounded-3xl p-6 text-left transition hover:-translate-y-0.5"
                >
                  <span className="text-[11px] font-semibold tracking-[0.18em] text-white/50 uppercase">Next article</span>
                  <span className="mt-2 block text-xl font-semibold text-white">
                    {next.title}{" "}
                    <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1" style={{ color: next.accentHex }}>
                      →
                    </span>
                  </span>
                </button>
              )}
              <button type="button" onClick={close} className="mt-6 text-sm text-white/55 underline-offset-4 hover:text-white hover:underline">
                ← Back to the feed
              </button>
            </footer>
          </article>
        </div>
      </div>
    </div>
  );
}
