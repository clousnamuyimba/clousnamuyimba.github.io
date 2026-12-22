import { SITE } from "../config.js";
import { POSTS } from "../data/posts.js";

const LINK_LABEL = { linkedin: "LinkedIn", instagram: "Instagram", x: "X", github: "GitHub", youtube: "YouTube" };
const handle = (url) =>
  url
    .replace(/^https?:\/\/([a-z]{2}\.)?(www\.)?/, "")
    .replace(/\/$/, "")
    .replace(/^instagram\.com\//, "@");

export default function About({ go, openPost }) {
  const { author, about } = SITE;
  const socials = Object.entries(SITE.socials).filter(([, url]) => url);

  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8">
      {/* Intro */}
      <section className="grid items-center gap-8 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-12">
        <div data-tilt className="mx-auto w-full max-w-[340px] rounded-[26px] p-[2px]" style={{ background: "linear-gradient(135deg, #22d3ee, #a78bfa 50%, #34d399)" }}>
          <picture>
            <source srcSet="./portrait.webp" type="image/webp" />
            <img src="./portrait.jpg" alt={`Portrait of ${author.name}`} width="681" height="979" className="block aspect-[4/5] w-full rounded-[24px] object-cover object-top" />
          </picture>
        </div>
        <div>
          <p className="text-[11px] font-medium tracking-[0.3em] text-white/50 uppercase">About me</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-tight text-white sm:text-6xl">{author.name}</h1>
          <p className="mt-3 text-xl font-medium text-white">{author.role}</p>
          <p className="mt-4 text-[11px] font-medium tracking-[0.22em] text-white/50 uppercase">Educator with</p>
          <ul className="mt-2 flex flex-wrap gap-2" aria-label="Organisations">
            {author.orgs.map((org) => (
              <li key={org} className="rounded-full border border-[#5eead4]/35 bg-[#5eead4]/10 px-3 py-1.5 text-[13px] font-semibold text-[#99f6e4]">
                {org}
              </li>
            ))}
          </ul>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm text-white/70">
            <li className="glass rounded-full px-3 py-1.5">📍 {author.location}</li>
            <li className="glass rounded-full px-3 py-1.5">🎓 {author.education}</li>
            <li className="glass rounded-full px-3 py-1.5">{author.scholarship}</li>
          </ul>
          <div className="mt-6 max-w-[62ch] space-y-4 font-serif text-[1.12rem] leading-relaxed text-white/85">
            {author.bio.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" onClick={() => go("contact")} className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#050508] hover:bg-white/90">
              Get in touch
            </button>
            <button type="button" onClick={() => go("blog")} className="glass rounded-full px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">
              Read my writing
            </button>
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="mt-20" aria-labelledby="roles-title">
        <h2 id="roles-title" data-reveal className="text-2xl font-semibold text-white sm:text-3xl">What I do</h2>
        <div className="mt-6 grid items-start gap-4 md:grid-cols-3">
          {author.roles.map((r) => (
            <article key={r.title + r.org} data-reveal className="glass-card rounded-3xl p-6">
              <h3 className="text-lg font-semibold text-white">{r.title}</h3>
              <p className="mt-1 text-sm font-medium text-[#5eead4]">{r.org}</p>
              {r.text && <p className="mt-3 text-[0.95rem] leading-relaxed text-white/70">{r.text}</p>}
              {r.extra && <p className="mt-2 text-sm text-white/50">{r.extra}</p>}
            </article>
          ))}
        </div>
      </section>

      {/* Education + media */}
      <section className="mt-16 grid gap-4 md:grid-cols-2">
        <div data-reveal className="glass rounded-3xl p-6">
          <h2 className="text-xs font-medium tracking-[0.2em] text-white/50 uppercase">Education</h2>
          <p className="mt-3 text-xl font-semibold text-white">{author.education}</p>
          <p className="mt-1 text-white/70">{author.scholarship}</p>
        </div>
        {author.media.map((m) => (
          <div key={m.outlet + m.show} data-reveal className="glass rounded-3xl p-6">
            <h2 className="text-xs font-medium tracking-[0.2em] text-white/50 uppercase">In the media</h2>
            <p className="mt-3 text-xl font-semibold text-white">
              {m.outlet} <span className="text-[#5eead4]">{m.show}</span>
            </p>
            <p className="mt-1 text-sm text-white/50">{m.date}</p>
            <p className="mt-3 text-white/75">{m.text}</p>
          </div>
        ))}
      </section>

      {/* Topics I write about */}
      <section className="mt-20" aria-labelledby="focus-title">
        <h2 id="focus-title" data-reveal className="text-2xl font-semibold text-white sm:text-3xl">What I write about</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {about.focus.map((f) => {
            const i = POSTS.findIndex((p) => p.slug === f.post);
            const post = POSTS[i];
            return (
              <article key={f.title} data-reveal className="glass-card rounded-3xl p-6">
                <span className="block h-1 w-10 rounded-full" style={{ background: post?.accentHex || "#22d3ee" }} />
                <h3 className="mt-4 text-lg font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-white/65">{f.text}</p>
                {post && (
                  <button type="button" onClick={() => openPost(i)} className="mt-4 text-left text-sm font-medium hover:underline" style={{ color: post.accentHex }}>
                    Read: {post.title} →
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Links */}
      {socials.length > 0 && (
        <section className="mt-20" aria-labelledby="links-title">
          <h2 id="links-title" data-reveal className="text-2xl font-semibold text-white sm:text-3xl">Find me online</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {socials.map(([name, url]) => (
              <a key={name} href={url} target="_blank" rel="me noopener noreferrer" data-reveal className="glass group flex items-center justify-between gap-4 rounded-2xl p-5 transition hover:bg-white/10">
                <span className="min-w-0">
                  <span className="block text-xs tracking-[0.2em] text-white/45 uppercase">{LINK_LABEL[name] || name}</span>
                  <span className="mt-1 block truncate text-white">{handle(url)}</span>
                </span>
                <span aria-hidden="true" className="text-white/50 transition group-hover:translate-x-1 group-hover:text-white">
                  ↗
                </span>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
