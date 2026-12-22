import { SITE } from "../config.js";
import { POSTS, readTime } from "../data/posts.js";

/**
 * Full-screen home page. The portrait covers the whole screen.
 * Phones: the photo fills the screen directly (close to its natural size, so it stays sharp).
 * Wide screens: a soft, blurred copy fills the background and the sharp photo stands
 * at full height on the right, fading into it — so the image still covers everything
 * without being stretched past its resolution.
 */
export default function Home({ go, openPost }) {
  const latest = POSTS[0];
  return (
    <section className="fixed inset-0 overflow-hidden">
      <div className="absolute inset-0" aria-hidden="true">
        {/* Wide screens: ambient blurred cover */}
        <img
          src="./author.jpg"
          alt=""
          className="absolute inset-0 hidden h-full w-full scale-110 object-cover object-[50%_25%] opacity-35 blur-2xl md:block"
        />
        {/* The portrait */}
        <picture>
          <source srcSet="./author.webp" type="image/webp" />
          <img
            src="./author.jpg"
            alt=""
            fetchPriority="high"
            className="hero-photo absolute inset-0 h-full w-full object-cover object-[46%_12%] md:inset-auto md:top-0 md:right-[5vw] md:h-full md:w-auto md:max-w-none md:object-contain"
          />
        </picture>
        {/* Readability shading: darkens only the edges where text sits */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050508] via-[#050508]/35 to-[#050508]/30 md:via-transparent md:to-transparent" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-[#050508] via-[#050508]/75 to-transparent md:block md:to-60%" />
        <div className="absolute inset-y-0 right-0 hidden w-[22vw] bg-gradient-to-l from-[#050508]/85 to-transparent md:block" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#050508]/80 to-transparent" />
      </div>

      <div className="relative z-10 flex h-full flex-col justify-end px-6 pb-[max(env(safe-area-inset-bottom),28px)] sm:px-10 md:justify-center md:pb-0 md:pl-[7vw]">
        <div className="max-w-xl">
          <p className="text-[11px] font-medium tracking-[0.3em] text-white/60 uppercase">{SITE.author.location}</p>
          <h1 className="mt-3 font-semibold tracking-tight text-white">
            <span className="block text-2xl leading-tight font-medium text-white/80 sm:text-4xl">Namuyimba</span>
            <span className="block text-[4.25rem] leading-[0.95] sm:text-8xl md:text-[7rem]">Clous</span>
          </h1>
          <p className="mt-4 text-xl leading-snug font-medium text-white sm:text-2xl">{SITE.author.role}</p>

          {/* Where he teaches */}
          <p className="mt-4 text-[11px] font-medium tracking-[0.22em] text-white/50 uppercase">Educator with</p>
          <ul className="mt-2 flex flex-wrap gap-2" aria-label="Organisations">
            {SITE.author.orgs.map((org) => (
              <li
                key={org}
                className="rounded-full border border-[#5eead4]/35 bg-[#5eead4]/10 px-3 py-1.5 text-xs font-semibold text-[#99f6e4] backdrop-blur sm:text-[13px]"
              >
                {org}
              </li>
            ))}
          </ul>

          {/* Short profile with a link to the full About page */}
          <p className="mt-3 max-w-lg text-[0.95rem] leading-relaxed text-white/65 sm:text-base [@media(max-height:760px)]:line-clamp-2">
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
            <p className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border border-white/12 bg-black/30 px-3 py-1.5 text-xs text-white/70 backdrop-blur [@media(max-height:760px)]:hidden">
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
              className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-[#050508] transition hover:brightness-110"
              style={{ background: "linear-gradient(120deg, #22d3ee, #a78bfa 55%, #34d399)" }}
            >
              Contact me <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              onClick={() => go("blog")}
              className="glass rounded-full px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Explore the blog
            </button>
          </div>

          <button
            type="button"
            onClick={() => openPost(0)}
            className="glass group mt-6 flex w-full max-w-md [@media(max-height:820px)]:hidden items-center gap-4 rounded-2xl p-3 pr-4 text-left transition hover:-translate-y-0.5"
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
    </section>
  );
}
