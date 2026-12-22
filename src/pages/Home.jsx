import { useEffect, useRef, useState } from "react";
import { SITE } from "../config.js";
import { POSTS, readTime } from "../data/posts.js";

/**
 * Full-screen home page. The portrait covers the whole screen.
 * Phones: the photo fills the screen directly (close to its natural size, so it stays sharp).
 * Wide screens: a soft, blurred copy fills the background and the sharp photo stands
 * at full height on the right, fading into it — so the image still covers everything
 * without being stretched past its resolution.
 */
const kampalaTime = () =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Kampala", hour: "2-digit", minute: "2-digit" }).format(new Date());

export default function Home({ go, openPost }) {
  const latest = POSTS[0];
  const photo = useRef(null);
  const text = useRef(null);
  const [time, setTime] = useState(kampalaTime);

  // Live Kampala clock
  useEffect(() => {
    const id = setInterval(() => setTime(kampalaTime()), 15000);
    return () => clearInterval(id);
  }, []);

  // Depth parallax: the portrait and the text drift in opposite directions with the pointer
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    function onMove(e) {
      const nx = e.clientX / innerWidth - 0.5;
      const ny = e.clientY / innerHeight - 0.5;
      if (photo.current) photo.current.style.transform = `translate3d(${(-nx * 22).toFixed(1)}px, ${(-ny * 14).toFixed(1)}px, 0) scale(1.05)`;
      if (text.current) text.current.style.transform = `translate3d(${(nx * 10).toFixed(1)}px, ${(ny * 6).toFixed(1)}px, 0)`;
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return (
    <section className="fixed inset-0 overflow-hidden">
      <div className="absolute inset-0" aria-hidden="true">
        {/* Wide screens: a soft, darkened copy of the portrait sits behind the text */}
        <img
          src="./portrait.jpg"
          alt=""
          className="absolute inset-0 hidden h-full w-full scale-110 object-cover object-[50%_20%] opacity-45 blur-xl md:block"
        />
        {/* The portrait: full screen on phones, the right ~60% on wide screens */}
        <div ref={photo} className="hero-parallax absolute inset-0 overflow-hidden" style={{ transform: "scale(1.05)" }}>
        <picture>
          <source srcSet="./portrait.webp" type="image/webp" />
          <img
            src="./portrait.jpg"
            alt=""
            fetchPriority="high"
            className="hero-photo absolute inset-0 h-full w-full object-cover object-[50%_8%] md:left-auto md:w-[64vw] md:object-[50%_12%]"
          />
        </picture>
          <div className="hero-sweep md:left-[36vw]" />
          <div className="hero-scan" />
        </div>
        {/* Readability shading under the text */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050508] via-[#050508]/45 to-[#050508]/20 md:hidden" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-[#050508]/95 via-[#050508]/70 via-40% to-transparent to-70% md:block" />
        <div className="absolute inset-x-0 bottom-0 hidden h-40 bg-gradient-to-t from-[#050508]/80 to-transparent md:block" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#050508]/80 to-transparent" />
      </div>

      <div className="relative z-10 h-full overflow-y-auto [scrollbar-width:none]">
      <div className="flex min-h-full flex-col justify-end px-6 pt-20 pb-[max(env(safe-area-inset-bottom),28px)] sm:px-10 md:justify-center md:pb-10 md:pl-[7vw]">
        <div ref={text} className="hero-parallax hero-stagger max-w-xl">
          <p className="flex items-center gap-2 text-[11px] font-medium tracking-[0.3em] text-white/60 uppercase">
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34d399] opacity-70 motion-reduce:hidden" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#34d399]" />
            </span>
            {SITE.author.location} · <span className="tabular-nums">{time}</span> EAT
          </p>
          <h1 className="mt-3 font-semibold tracking-tight text-white">
            <span className="block text-2xl leading-tight font-medium text-white/80 sm:text-4xl">Namuyimba</span>
            <span className="holo-text block text-[4.25rem] leading-[0.95] sm:text-8xl md:text-[7rem] [@media(max-height:680px)]:text-[3.4rem]">Clous</span>
          </h1>
          <p className="mt-4 text-xl leading-snug font-medium text-white sm:text-2xl [@media(max-height:680px)]:mt-2 [@media(max-height:680px)]:text-lg">{SITE.author.role}</p>

          {/* Where he teaches */}
          <p className="mt-4 text-[11px] font-medium tracking-[0.22em] text-white/50 uppercase [@media(max-height:680px)]:hidden">Educator with</p>
          <ul className="mt-2 flex flex-wrap gap-2 [@media(max-height:680px)]:mt-3" aria-label="Organisations">
            {SITE.author.orgs.map((org) => (
              <li
                key={org}
                className="rounded-full border border-[#5eead4]/35 bg-[#5eead4]/10 px-3 py-1.5 text-xs font-semibold text-[#99f6e4] backdrop-blur sm:text-[13px]"
              >
                {org}
              </li>
            ))}
          </ul>

          {/* What he's doing now */}
          <p className="mt-4 flex max-w-lg items-start gap-2.5 rounded-2xl border border-[#a78bfa]/35 bg-[#a78bfa]/12 px-3.5 py-2.5 text-[13px] leading-snug font-medium text-[#e9e3ff] backdrop-blur sm:text-sm">
            <span className="relative mt-1.5 flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#a78bfa] opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#c4b5fd]" />
            </span>
            {SITE.author.now}
          </p>

          {/* Short profile with a link to the full About page */}
          <p className="mt-3 max-w-lg text-[0.95rem] leading-relaxed text-white/65 sm:text-base [@media(max-height:900px)]:line-clamp-3 [@media(max-height:680px)]:hidden">
            {SITE.author.summary}{" "}
          </p>
          <button
            type="button"
            onClick={() => go("about")}
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#5eead4] underline-offset-4 hover:underline"
          >
            Read more about me <span aria-hidden="true">→</span>
          </button>

          {SITE.author.media?.[0] && (
            <p className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border border-white/12 bg-black/30 px-3 py-1.5 text-xs text-white/70 backdrop-blur [@media(max-height:900px)]:hidden">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#f43f5e]" aria-hidden="true" />
              <span className="truncate">
                As featured on {SITE.author.media[0].outlet} {SITE.author.media[0].show}
              </span>
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => go("contact")}
              data-magnetic
              className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-[#050508] transition hover:brightness-110"
              style={{ background: "linear-gradient(120deg, #22d3ee, #a78bfa 55%, #34d399)" }}
            >
              Contact me <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              onClick={() => go("blog")}
              data-magnetic
              className="glass rounded-full px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Explore the blog
            </button>
          </div>

          <button
            type="button"
            onClick={() => openPost(0)}
            className="glass group mt-6 flex w-full max-w-md [@media(max-height:940px)]:hidden items-center gap-4 rounded-2xl p-3 pr-4 text-left transition hover:-translate-y-0.5"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[10px] font-semibold tracking-widest text-[#050508] uppercase" style={{ background: latest.accentHex }}>
              New
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-white">{latest.title}</span>
              <span className="block text-xs text-white/50">
                {latest.category} · {readTime(latest)} min read
              </span>
            </span>
            <span aria-hidden="true" className="ml-auto text-white/50 transition group-hover:translate-x-1 group-hover:text-white">
              →
            </span>
          </button>
        </div>
      </div>
      </div>
    </section>
  );
}
