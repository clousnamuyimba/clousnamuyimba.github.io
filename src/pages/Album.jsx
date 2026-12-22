import { useEffect, useRef, useState } from "react";
import { ALBUM } from "../data/album.js";

/** Full-screen photo viewer: arrow keys, swipe, Esc to close. */
function Lightbox({ index, onClose, onStep }) {
  const photo = ALBUM[index];
  const closeBtn = useRef(null);
  const touch = useRef(null);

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

  const many = ALBUM.length > 1;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${ALBUM.length}: ${photo.caption}`}
      className="fixed inset-0 z-50 flex flex-col bg-[#050508]/95 backdrop-blur-md"
      onClick={onClose}
      onPointerDown={(e) => (touch.current = e.clientX)}
      onPointerUp={(e) => {
        if (touch.current == null || !many) return;
        const dx = e.clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 50) onStep(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between p-4 text-sm text-white/70">
        <span className="tabular-nums">
          {index + 1} / {ALBUM.length}
        </span>
        <button ref={closeBtn} type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/60 text-white" aria-label="Close photo">
          ✕
        </button>
      </div>
      <figure className="flex min-h-0 flex-1 flex-col items-center justify-center px-4 pb-6" onClick={(e) => e.stopPropagation()}>
        <img src={photo.src} alt={photo.alt} className="max-h-[78vh] max-w-full rounded-2xl object-contain shadow-2xl" />
        <figcaption className="mt-4 text-center text-white/80">{photo.caption}</figcaption>
      </figure>
      {many && (
        <>
          <button type="button" onClick={(e) => (e.stopPropagation(), onStep(-1))} aria-label="Previous photo" className="glass absolute top-1/2 left-3 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full text-xl text-white">
            ‹
          </button>
          <button type="button" onClick={(e) => (e.stopPropagation(), onStep(1))} aria-label="Next photo" className="glass absolute top-1/2 right-3 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full text-xl text-white">
            ›
          </button>
        </>
      )}
    </div>
  );
}

export default function Album() {
  const [open, setOpen] = useState(-1);
  const step = (d) => setOpen((i) => (i + d + ALBUM.length) % ALBUM.length);

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <p className="text-[11px] font-medium tracking-[0.3em] text-white/50 uppercase">Album</p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight text-white sm:text-6xl">Moments</h1>
      <p className="mt-4 max-w-[55ch] text-lg text-white/70">Talks, classrooms and the people along the way.</p>

      <ul className="mt-10 columns-2 gap-4 sm:columns-3 lg:columns-4">
        {ALBUM.map((photo, i) => (
          <li key={photo.src} className="mb-4 break-inside-avoid">
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group relative block w-full overflow-hidden rounded-2xl border border-white/10"
              aria-label={`Open photo: ${photo.caption}`}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading="lazy"
                className="block h-auto w-full transition duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10 text-left text-sm font-medium text-white">
                {photo.caption}
              </span>
            </button>
          </li>
        ))}
        <li className="mb-4 break-inside-avoid">
          <div className="glass grid aspect-[4/5] place-items-center rounded-2xl border-dashed p-6 text-center text-sm text-white/45">
            More photos coming soon
          </div>
        </li>
      </ul>

      {open >= 0 && <Lightbox index={open} onClose={() => setOpen(-1)} onStep={step} />}
    </div>
  );
}
