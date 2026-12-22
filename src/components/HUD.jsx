import { useEffect, useState } from "react";
import { SITE } from "../config.js";

const ICONS = {
  x: <path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" />,
  linkedin: <path d="M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1-.02-5ZM3 9.75h4V21H3V9.75ZM9.5 9.75h3.8v1.54h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-4.98c0-1.19-.02-2.72-1.66-2.72-1.66 0-1.92 1.3-1.92 2.63V21h-4V9.75Z" />,
  github: <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />,
  instagram: <path d="M12 2.2c3.2 0 3.58 0 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s0 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58 0-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.21 15.58 2.2 15.2 2.2 12s0-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.21 8.8 2.2 12 2.2Zm0 2.16c-3.15 0-3.5 0-4.75.07-.97.04-1.5.2-1.85.34-.47.18-.8.4-1.15.75-.35.35-.57.68-.75 1.15-.14.35-.3.88-.34 1.85C3.1 9.77 3.1 10.13 3.1 12s0 2.23.06 3.48c.04.97.2 1.5.34 1.85.18.47.4.8.75 1.15.35.35.68.57 1.15.75.35.14.88.3 1.85.34 1.25.06 1.6.07 4.75.07s3.5 0 4.75-.07c.97-.04 1.5-.2 1.85-.34.47-.18.8-.4 1.15-.75.35-.35.57-.68.75-1.15.14-.35.3-.88.34-1.85.06-1.25.07-1.6.07-3.48s0-2.23-.07-3.48c-.04-.97-.2-1.5-.34-1.85a3.08 3.08 0 0 0-.75-1.15 3.08 3.08 0 0 0-1.15-.75c-.35-.14-.88-.3-1.85-.34C15.5 4.37 15.15 4.36 12 4.36Zm0 3.08a4.56 4.56 0 1 1 0 9.12 4.56 4.56 0 0 1 0-9.12Zm0 7.52a2.96 2.96 0 1 0 0-5.92 2.96 2.96 0 0 0 0 5.92Zm5.8-7.7a1.06 1.06 0 1 1-2.13 0 1.06 1.06 0 0 1 2.13 0Z" />,
  youtube: <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.75 15.02V8.98L15.5 12l-5.75 3.02Z" />,
};
const WHATSAPP_ICON = (
  <path d="M17.5 14.4c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.4.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.2-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.46 9.48-9.46a9.4 9.4 0 0 1 6.7 2.78 9.4 9.4 0 0 1 2.77 6.7c0 5.22-4.25 9.45-9.47 9.45Zm8.06-17.52A11.33 11.33 0 0 0 12.04.66C5.76.66.65 5.76.65 12.04c0 2 .52 3.96 1.52 5.69L.55 23.6l6.01-1.58a11.36 11.36 0 0 0 5.47 1.4h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.19-5.9-3.33-8.05Z" />
);

const TIER_LABEL = { high: "GPU", medium: "GPU·M", low: "LITE" };
export const PAGES = [
  ["home", "Home"],
  ["blog", "Blog"],
  ["about", "About me"],
  ["album", "Album"],
  ["contact", "Contact"],
];

/** Persistent heads-up display: brand mark, page links, socials, WhatsApp and render mode. */
export default function HUD({ route, go, active, total, tier, tierReasons, onToggleTier }) {
  const [menu, setMenu] = useState(false);
  const socials = Object.entries(SITE.socials).filter(([, url]) => url);
  const nav = (id) => {
    setMenu(false);
    go(id);
  };

  useEffect(() => {
    if (!menu) return;
    const onKey = (e) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-3 px-4 pt-[max(env(safe-area-inset-top),14px)] sm:px-7 sm:pt-6">
        <button type="button" onClick={() => nav("home")} className="group flex items-center gap-2.5" aria-label={`${SITE.name} home`}>
          <span className="relative grid h-9 w-9 place-items-center rounded-full">
            <span className="absolute inset-0 rounded-full opacity-90 blur-[6px]" style={{ background: "conic-gradient(#22d3ee, #a78bfa, #34d399, #22d3ee)" }} />
            <span className="absolute inset-[3px] rounded-full bg-[#050508]" />
            <span className="relative h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_14px_#fff]" />
          </span>
          <span className="text-[13px] font-semibold tracking-[0.42em] text-white uppercase">{SITE.name}</span>
        </button>

        <nav className="glass hidden items-center gap-1 rounded-full p-1 lg:flex" aria-label="Pages">
          {PAGES.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => nav(id)}
              aria-current={route === id ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-[13px] transition ${route === id ? "bg-white text-[#050508]" : "text-white/70 hover:text-white"}`}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {socials.map(([name, url]) => (
            <a key={name} href={url} target="_blank" rel="me noopener noreferrer" aria-label={name} className="hidden h-9 w-9 place-items-center rounded-full text-white/60 transition hover:text-white xl:grid">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                {ICONS[name]}
              </svg>
            </a>
          ))}
          <button
            type="button"
            onClick={onToggleTier}
            title={`Render mode: ${tier}. ${tierReasons}. Click to switch.`}
            aria-label={`Render mode ${TIER_LABEL[tier]}. Switch to ${tier === "low" ? "full GPU" : "lite"} mode`}
            className="glass hidden rounded-full px-3 py-2 font-mono text-[10px] tracking-[0.15em] text-white/70 transition hover:text-white sm:block"
          >
            <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle" style={{ background: tier === "low" ? "#fbbf24" : "#34d399" }} />
            {TIER_LABEL[tier]}
          </button>
          <a
            href={SITE.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-400/20"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              {WHATSAPP_ICON}
            </svg>
            <span className="hidden sm:inline">WhatsApp</span>
            <span className="sr-only sm:hidden">Chat on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setMenu(true)}
            className="glass grid h-10 w-10 place-items-center rounded-full text-white lg:hidden"
            aria-label="Open menu"
            aria-expanded={menu}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h10" />
            </svg>
          </button>
        </div>
      </header>

      {menu && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-[#050508]/92 px-6 pt-[max(env(safe-area-inset-top),16px)] backdrop-blur-xl lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex justify-end">
            <button type="button" onClick={() => setMenu(false)} className="grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/60 text-white" aria-label="Close menu" autoFocus>
              ✕
            </button>
          </div>
          <nav className="mt-6 flex flex-col gap-1" aria-label="Pages">
            {PAGES.map(([id, label], n) => (
              <button
                key={id}
                type="button"
                onClick={() => nav(id)}
                aria-current={route === id ? "page" : undefined}
                className="flex items-baseline gap-4 border-b border-white/10 py-4 text-left text-3xl font-semibold text-white"
              >
                <span className="font-mono text-xs text-white/35">{String(n + 1).padStart(2, "0")}</span>
                <span className={route === id ? "" : "text-white/75"}>{label}</span>
              </button>
            ))}
          </nav>
          <button type="button" onClick={onToggleTier} className="mt-8 self-start font-mono text-xs tracking-[0.15em] text-white/50">
            Render mode: {TIER_LABEL[tier]} (tap to switch)
          </button>
        </div>
      )}

      {route === "blog" && (
        <>
          <div className="pointer-events-none fixed bottom-7 left-7 z-20 hidden items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-white/45 lg:flex" aria-hidden="true">
            <span className="text-white/80">{String(active + 1).padStart(2, "0")}</span>
            <span className="h-px w-16 bg-white/15">
              <span className="block h-px bg-white/70 transition-all duration-700" style={{ width: `${((active + 1) / total) * 100}%` }} />
            </span>
            <span>{String(total).padStart(2, "0")}</span>
          </div>
          <div className="pointer-events-none fixed right-7 bottom-7 z-20 hidden font-mono text-[10px] tracking-[0.2em] text-white/35 uppercase lg:block" aria-hidden="true">
            Drag · Scroll · ← →
          </div>
        </>
      )}
    </>
  );
}
