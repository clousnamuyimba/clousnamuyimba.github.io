import { useEffect, useRef } from "react";
import { readTime } from "../data/posts.js";

const fmtDate = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/**
 * Weighted depth carousel. Position is a spring-driven float, so cards glide,
 * overshoot slightly and settle. Drag (mouse or touch), wheel, arrow keys and
 * the dots all move it. Transforms are written straight to the DOM each frame,
 * so React never re-renders during motion.
 */
export default function Carousel({ posts, active, onChange, onOpen, onProgress, disabled }) {
  const stage = useRef(null);
  const cards = useRef([]);
  const pos = useRef(active);
  const vel = useRef(0);
  const target = useRef(active);
  const drag = useRef(null);
  const dragged = useRef(false);
  const last = posts.length - 1;

  useEffect(() => {
    target.current = active;
  }, [active]);

  /* Animation loop */
  useEffect(() => {
    let raf;
    let prev = performance.now();
    const spacing = () => Math.min(window.innerWidth * 0.62, 470);

    function tick(now) {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - prev) / 16.667, 3); // frames at 60fps
      prev = now;
      if (!drag.current) {
        const force = (target.current - pos.current) * 0.085;
        vel.current = (vel.current + force * dt) * Math.pow(0.8, dt);
        pos.current += vel.current * dt;
        if (Math.abs(vel.current) < 0.0004 && Math.abs(target.current - pos.current) < 0.0004) {
          pos.current = target.current;
          vel.current = 0;
        }
      }
      const s = spacing();
      cards.current.forEach((el, i) => {
        if (!el) return;
        const o = i - pos.current;
        const a = Math.abs(o);
        const x = o * s;
        const z = -a * 190;
        const rot = Math.max(-1, Math.min(1, o)) * -24;
        const scale = 1 - Math.min(a, 2) * 0.07;
        el.style.transform = `translate(-50%, -50%) translate3d(${x}px, 0, ${z}px) rotateY(${rot}deg) scale(${scale})`;
        el.style.opacity = String(Math.max(0, 1 - a * 0.42));
        el.style.zIndex = String(100 - Math.round(a * 10));
        el.style.filter = a > 0.5 ? `blur(${Math.min((a - 0.5) * 2.5, 4)}px)` : "none";
        el.style.pointerEvents = a > 1.6 ? "none" : "auto";
      });
      onProgress?.(last > 0 ? pos.current / last : 0);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [last, onProgress]);

  /* Wheel and keyboard */
  useEffect(() => {
    if (disabled) return;
    let acc = 0;
    let lock = 0;
    function onWheel(e) {
      if (e.target.closest?.("input, textarea, [data-no-carousel]")) return;
      e.preventDefault();
      const now = performance.now();
      acc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (now < lock) return;
      if (Math.abs(acc) > 40) {
        const step = acc > 0 ? 1 : -1;
        acc = 0;
        lock = now + 420;
        onChange(Math.max(0, Math.min(last, target.current + step)));
      }
    }
    function onKey(e) {
      if (e.target.closest?.("input, textarea")) return;
      if (e.key === "ArrowRight") onChange(Math.min(last, target.current + 1));
      else if (e.key === "ArrowLeft") onChange(Math.max(0, target.current - 1));
      else if (e.key === "Home") onChange(0);
      else if (e.key === "End") onChange(last);
    }
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [disabled, last, onChange]);

  /* Drag / swipe with momentum */
  function onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    drag.current = { x: e.clientX, pos: pos.current, lastX: e.clientX, lastT: performance.now(), v: 0, id: e.pointerId };
    dragged.current = false;
  }
  function onPointerMove(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!dragged.current && Math.abs(dx) > 6) {
      dragged.current = true;
      stage.current?.setPointerCapture?.(e.pointerId);
    }
    if (!dragged.current) return;
    const s = Math.min(window.innerWidth * 0.62, 470);
    const now = performance.now();
    d.v = ((e.clientX - d.lastX) / Math.max(now - d.lastT, 1)) * 16.667; // px per frame
    d.lastX = e.clientX;
    d.lastT = now;
    // Rubber-band past the ends
    let p = d.pos - dx / s;
    if (p < 0) p *= 0.35;
    if (p > last) p = last + (p - last) * 0.35;
    pos.current = p;
  }
  function onPointerUp(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!dragged.current) return;
    const s = Math.min(window.innerWidth * 0.62, 470);
    vel.current = -d.v / s;
    const projected = pos.current + vel.current * 9;
    onChange(Math.max(0, Math.min(last, Math.round(projected))));
  }
  function onClickCapture(e) {
    if (dragged.current) {
      e.stopPropagation();
      e.preventDefault();
      dragged.current = false;
    }
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Articles"
      className="relative h-full w-full select-none"
      style={{ perspective: "1400px", touchAction: "pan-y" }}
    >
      <div
        ref={stage}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        style={{ transformStyle: "preserve-3d" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={onClickCapture}
      >
        {posts.map((post, i) => {
          const isActive = i === active;
          return (
            <article
              key={post.slug}
              ref={(el) => (cards.current[i] = el)}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${posts.length}: ${post.title}`}
              aria-hidden={!isActive}
              className="glass-card absolute left-1/2 top-[calc(50%-28px)] [@media(max-height:720px)]:top-[calc(50%+16px)] w-[min(84vw,440px)] rounded-[28px] p-6 sm:p-8 [@media(max-height:720px)]:p-5"
              style={{ "--card-accent": post.accentHex, willChange: "transform, opacity" }}
              onClick={() => !isActive && onChange(i)}
            >
              {/* accent edge */}
              <div
                className="pointer-events-none absolute inset-x-8 -top-px h-px"
                style={{ background: `linear-gradient(90deg, transparent, ${post.accentHex}, transparent)` }}
              />
              <div className="flex items-center justify-between gap-3 text-[11px] font-medium tracking-[0.18em] text-white/55 uppercase">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-white/80">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: post.accentHex, boxShadow: `0 0 10px ${post.accentHex}` }} />
                  {post.category}
                </span>
                <span className="tabular-nums">
                  {String(i + 1).padStart(2, "0")} / {String(posts.length).padStart(2, "0")}
                </span>
              </div>

              <h2 className="mt-7 text-[1.7rem] leading-[1.15] font-semibold tracking-tight text-white sm:text-[2rem] [@media(max-height:720px)]:mt-4 [@media(max-height:720px)]:text-[1.4rem]">
                {post.title}
              </h2>
              <p className="mt-4 line-clamp-3 text-[0.95rem] leading-relaxed text-white/75 [@media(max-height:720px)]:hidden">{post.excerpt}</p>

              <div className="mt-6 flex items-center gap-3 text-xs text-white/55 [@media(max-height:720px)]:mt-3">
                <span>{readTime(post)} min read</span>
                <span aria-hidden="true">·</span>
                <time dateTime={post.date}>{fmtDate(post.date)}</time>
              </div>

              <button
                type="button"
                tabIndex={isActive ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  const r = e.currentTarget.getBoundingClientRect();
                  onOpen(i, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
                }}
                className="group relative mt-7 [@media(max-height:720px)]:mt-4 [@media(max-height:720px)]:py-3 inline-flex w-full items-center justify-between overflow-hidden rounded-2xl border px-5 py-4 text-sm font-semibold tracking-wide text-white transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 sm:w-auto sm:gap-6"
                style={{
                  borderColor: `${post.accentHex}66`,
                  background: `linear-gradient(120deg, ${post.accentHex}2e, transparent 70%)`,
                  boxShadow: `0 0 0 0 ${post.accentHex}00`,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.boxShadow = `0 10px 40px -10px ${post.accentHex}aa`)}
                onMouseLeave={(e) => (e.currentTarget.style.boxShadow = `0 0 0 0 ${post.accentHex}00`)}
              >
                Launch Experience
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </button>
            </article>
          );
        })}
      </div>

      {/* Dots */}
      <div className="absolute bottom-[9.5rem] left-1/2 z-[150] flex -translate-x-1/2 gap-2 sm:bottom-40" data-no-carousel>
        {posts.map((p, i) => (
          <button
            key={p.slug}
            type="button"
            aria-label={`Go to article ${i + 1}: ${p.title}`}
            aria-current={i === active}
            onClick={() => onChange(i)}
            className="grid h-6 w-6 place-items-center"
          >
            <span
              className="block h-1.5 rounded-full transition-all duration-500"
              style={{
                width: i === active ? 22 : 6,
                background: i === active ? p.accentHex : "rgb(255 255 255 / 0.3)",
                boxShadow: i === active ? `0 0 12px ${p.accentHex}` : "none",
              }}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
