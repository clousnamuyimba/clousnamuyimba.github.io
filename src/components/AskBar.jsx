import { useEffect, useMemo, useRef, useState } from "react";
import { ask, buildIndex, SUGGESTIONS } from "../lib/ask.js";

/**
 * Floating "Ask Clous" command bar. Typing glides the carousel to the best
 * match; Enter confirms. Press "/" or Ctrl/⌘+K anywhere to focus it.
 */
export default function AskBar({ posts, onGoTo, onOpen, onAuthor, hidden }) {
  const index = useMemo(() => buildIndex(posts), [posts]);
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [result, setResult] = useState(null);
  const input = useRef(null);
  const timer = useRef(0);

  useEffect(() => {
    function onKey(e) {
      const typing = e.target.closest?.("input, textarea, [contenteditable]");
      if ((e.key === "/" && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function run(q, { commit }) {
    const r = ask(q, posts, index);
    if (r.kind === "post" && (commit || r.score >= 4)) onGoTo(r.index);
    if (r.kind === "author" && commit) onAuthor();
    setResult(q.trim() ? r : null);
    return r;
  }

  function onChange(e) {
    const q = e.target.value;
    setQuery(q);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => run(q, { commit: false }), 380);
  }

  function onSubmit(e) {
    e.preventDefault();
    clearTimeout(timer.current);
    const r = run(query, { commit: true });
    if (r.kind === "author") input.current?.blur();
  }

  function pick(s) {
    setQuery(s);
    run(s, { commit: true });
  }

  if (hidden) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-[max(env(safe-area-inset-bottom),12px)] sm:pb-6" data-no-carousel>
      <div className="pointer-events-auto w-full max-w-[580px]">
        {/* Response / suggestions */}
        <div aria-live="polite" className="pointer-events-none mb-2 min-h-[2.25rem] px-1 [&>*]:pointer-events-auto">
          {result?.kind === "post" && (
            <div className="glass inline-flex max-w-full items-center gap-3 rounded-full py-1.5 pr-1.5 pl-4 text-sm">
              <span className="truncate text-white/75">
                <span className="text-white/45">Gliding to</span> {result.post.title}
              </span>
              <button
                type="button"
                onClick={() => onOpen(result.index)}
                className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold text-[#050508]"
                style={{ background: result.post.accentHex }}
              >
                Read
              </button>
            </div>
          )}
          {result?.kind === "author" && (
            <div className="glass inline-flex items-center gap-3 rounded-full py-1.5 pr-1.5 pl-4 text-sm text-white/75">
              Meet the author
              <button type="button" onClick={onAuthor} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#050508]">
                Open
              </button>
            </div>
          )}
          {result?.kind === "none" && (
            <p className="glass inline-block rounded-full px-4 py-1.5 text-sm text-white/65">
              Nothing on that yet. Try “AI”, “teaching”, “hardware” or “emerging markets”.
            </p>
          )}
          {!result && focused && (
            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(s)}
                  className="glass shrink-0 rounded-full px-3.5 py-1.5 text-xs text-white/75 transition hover:text-white"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={onSubmit} role="search" className="glass flex items-center gap-2 rounded-2xl p-1.5 pl-4">
          <span aria-hidden="true" className="text-lg leading-none">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="url(#askg)" strokeWidth="2" strokeLinecap="round">
              <defs>
                <linearGradient id="askg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#22d3ee" />
                  <stop offset=".5" stopColor="#a78bfa" />
                  <stop offset="1" stopColor="#34d399" />
                </linearGradient>
              </defs>
              <path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4L12 3zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
            </svg>
          </span>
          <label htmlFor="ask" className="sr-only">
            Ask Clous
          </label>
          <input
            id="ask"
            ref={input}
            value={query}
            onChange={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Ask Clous… e.g. “AI automation”"
            autoComplete="off"
            enterKeyHint="search"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-[16px] text-white placeholder:text-white/40 focus:outline-none"
          />
          <kbd className="hidden rounded-md border border-white/15 px-1.5 py-0.5 text-[11px] text-white/45 sm:block">/</kbd>
          <button
            type="submit"
            aria-label="Ask Clous"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[#050508] transition hover:brightness-110"
            style={{ background: "linear-gradient(135deg, #22d3ee, #a78bfa 55%, #34d399)" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </form>
        <p className="mt-1.5 hidden text-center text-[11px] text-white/30 sm:block">Runs in your browser. Nothing you type is sent anywhere.</p>
      </div>
    </div>
  );
}
