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
        className="glass-strong max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl p-5 outline-none sm:p-6"
      >
        <div className="relative">
          <div
            className="overflow-hidden rounded-2xl p-[2px]"
            style={{ background: "linear-gradient(135deg, #22d3ee, #a78bfa 50%, #34d399)" }}
          >
            <picture>
              <source srcSet="./author.webp" type="image/webp" />
              <img
                src="./author.jpg"
                alt={`Portrait of ${SITE.author.name}`}
                width="588"
                height="876"
                className="block aspect-[4/5] max-h-[46vh] w-full rounded-[14px] object-cover object-top"
              />
            </picture>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/65 text-white shadow-lg backdrop-blur hover:bg-black/80"
          >
            ✕
          </button>
        </div>
        <h2 id="author-name" className="mt-5 text-xl font-semibold text-white">
          {SITE.author.name}
        </h2>
        <p className="text-sm text-white/55">{SITE.author.role}</p>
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
