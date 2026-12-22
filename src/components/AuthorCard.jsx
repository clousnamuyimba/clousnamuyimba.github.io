import { useEffect, useRef } from "react";
import { SITE } from "../config.js";

export default function AuthorCard({ onClose }) {
  const panel = useRef(null);

  useEffect(() => {
    panel.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const socials = Object.entries(SITE.socials).filter(([, url]) => url);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={onClose} data-no-carousel>
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="author-name"
        onClick={(e) => e.stopPropagation()}
        className="glass-strong w-full max-w-md rounded-3xl p-7 outline-none"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full">
              <span className="absolute inset-0 rounded-full blur-[8px]" style={{ background: "conic-gradient(#22d3ee, #a78bfa, #34d399, #22d3ee)" }} />
              <span className="absolute inset-[3px] rounded-full bg-[#050508]" />
              <span className="relative text-lg font-semibold">{SITE.author.name.charAt(0)}</span>
            </span>
            <div>
              <h2 id="author-name" className="text-xl font-semibold text-white">
                {SITE.author.name}
              </h2>
              <p className="text-sm text-white/55">{SITE.author.role}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-white/60 hover:text-white">
            ✕
          </button>
        </div>
        <p className="mt-5 leading-relaxed text-white/75">{SITE.author.bio}</p>
        <p className="mt-3 text-sm text-white/45">📍 {SITE.author.location}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <a
            href={SITE.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-200 hover:bg-emerald-400/20"
          >
            Message on WhatsApp
          </a>
          {socials.map(([name, url]) => (
            <a key={name} href={url} target="_blank" rel="me noopener noreferrer" className="rounded-full border border-white/15 px-4 py-2 text-sm capitalize text-white/75 hover:text-white">
              {name}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
