import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ALBUM, ALBUM_SECTIONS } from "../data/album.js";

const fmtDate = (iso) =>
  iso ? new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

const PlayBadge = () => (
  <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
    <span className="grid h-14 w-14 place-items-center rounded-full border border-white/40 bg-black/55 backdrop-blur">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff">
        <path d="M8 5.5v13l11-6.5z" />
      </svg>
    </span>
  </span>
);

/** Full-screen viewer for photos and video: arrow keys, swipe, Esc to close. */
function Lightbox({ items, index, onClose, onStep }) {
  const item = items[index];
  const closeBtn = useRef(null);
  const start = useRef(null);
  const many = items.length > 1;

  useEffect(() => {
    closeBtn.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onStep]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${item.type === "video" ? "Video" : "Photo"} ${index + 1} of ${items.length}: ${item.caption}`}
      className="fixed inset-0 z-[70] flex flex-col bg-[#050508]/96 backdrop-blur-md"
      onClick={onClose}
      onPointerDown={(e) => (start.current = e.clientX)}
      onPointerUp={(e) => {
        if (start.current == null || !many || item.type === "video") return;
        const dx = e.clientX - start.current;
        start.current = null;
        if (Math.abs(dx) > 50) onStep(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between p-4 text-sm text-white/70">
        <span className="tabular-nums">
          {index + 1} / {items.length}
        </span>
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          className="grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/60 text-white"
          aria-label="Close"
        >
          ✕
        </button>
      </div>
      <figure className="flex min-h-0 flex-1 flex-col items-center justify-center px-3 pb-5 sm:px-16" onClick={(e) => e.stopPropagation()}>
        {item.type === "video" ? (
          <video key={item.src} src={item.src} poster={item.thumb} controls autoPlay playsInline className="max-h-[76vh] max-w-full rounded-2xl bg-black shadow-2xl" />
        ) : (
          <img key={item.src} src={item.src} alt={item.alt} className="max-h-[76vh] max-w-full rounded-2xl object-contain shadow-2xl" />
        )}
        <figcaption className="mt-4 max-w-2xl text-center">
          <span className="block text-white/90">{item.caption}</span>
          {item.date && <span className="mt-1 block text-sm text-white/45">{fmtDate(item.date)}</span>}
        </figcaption>
      </figure>
      {many && (
        <>
          <button
            type="button"
            onClick={(e) => (e.stopPropagation(), onStep(-1))}
            aria-label="Previous"
            className="glass absolute top-1/2 left-2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full text-2xl text-white sm:left-4"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={(e) => (e.stopPropagation(), onStep(1))}
            aria-label="Next"
            className="glass absolute top-1/2 right-2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full text-2xl text-white sm:right-4"
          >
            ›
          </button>
        </>
      )}
    </div>
  );
}

function Tile({ item, onOpen }) {
  return (
    <li data-reveal className="mb-3 break-inside-avoid sm:mb-4">
      <button
        type="button"
        onClick={onOpen}
        data-tilt
        className="group block w-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] text-left transition hover:border-white/25"
        aria-label={`Open ${item.type === "video" ? "video" : "photo"}: ${item.caption}`}
      >
        <span className="relative block overflow-hidden">
          <img
            src={item.thumb}
            alt={item.alt}
            width={item.width}
            height={item.height}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full transition duration-500 group-hover:scale-[1.03]"
          />
          {item.type === "video" && <PlayBadge />}
        </span>
        <span className="block px-3 py-2.5">
          <span className="block text-[13px] leading-snug font-medium text-white/90 sm:text-sm">{item.caption}</span>
          {item.date && <span className="mt-0.5 block text-xs text-white/45">{fmtDate(item.date)}</span>}
        </span>
      </button>
    </li>
  );
}

export default function Album() {
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(-1);

  const visible = useMemo(() => (filter === "all" ? ALBUM : ALBUM.filter((i) => i.section === filter)), [filter]);
  const sections = filter === "all" ? ALBUM_SECTIONS : ALBUM_SECTIONS.filter((s) => s.id === filter);
  const step = useCallback((d) => setOpen((i) => (i + d + visible.length) % visible.length), [visible.length]);
  const close = useCallback(() => setOpen(-1), []);
  const photos = ALBUM.filter((i) => i.type === "image").length;
  const videos = ALBUM.length - photos;

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <p className="text-[11px] font-medium tracking-[0.3em] text-white/50 uppercase">Album</p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight text-white sm:text-6xl">Moments</h1>
      <p className="mt-4 max-w-[55ch] text-lg text-white/70">
        Classrooms, clubs, workshops and the people along the way. {photos} photos{videos ? ` · ${videos} video` : ""}.
      </p>

      {/* Section filter */}
      <div className="mt-8 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]" role="group" aria-label="Show">
        {[{ id: "all", title: "All", count: ALBUM.length }, ...ALBUM_SECTIONS.map((s) => ({ ...s, count: s.items.length }))].map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setFilter(s.id)}
            aria-pressed={filter === s.id}
            className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${
              filter === s.id ? "bg-white font-semibold text-[#050508]" : "glass text-white/75 hover:text-white"
            }`}
          >
            {s.title} <span className={filter === s.id ? "text-[#050508]/50" : "text-white/40"}>{s.count}</span>
          </button>
        ))}
      </div>

      {sections.map((section) => (
        <section key={section.id} className="mt-10" aria-labelledby={`album-${section.id}`}>
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id={`album-${section.id}`} className="text-2xl font-semibold text-white">
              {section.title}
            </h2>
            <p className="text-sm text-white/50">{section.text}</p>
          </div>
          <ul className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
            {section.items.map((item) => (
              <Tile key={item.src} item={item} onOpen={() => setOpen(visible.findIndex((v) => v.src === item.src))} />
            ))}
          </ul>
        </section>
      ))}

      {/* Rendered at the top level so nothing (like the menu bar) can cover it */}
      {open >= 0 && createPortal(<Lightbox items={visible} index={open} onClose={close} onStep={step} />, document.body)}
    </div>
  );
}
