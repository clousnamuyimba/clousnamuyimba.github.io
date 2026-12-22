import { SITE } from "../config.js";
import { POSTS } from "../data/posts.js";

export default function About({ go, openPost }) {
  const { author, about } = SITE;
  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8">
      {/* Intro */}
      <section className="grid items-center gap-8 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-12">
        <div className="mx-auto w-full max-w-[340px] rounded-[26px] p-[2px]" style={{ background: "linear-gradient(135deg, #22d3ee, #a78bfa 50%, #34d399)" }}>
          <picture>
            <source srcSet="./author.webp" type="image/webp" />
            <img src="./author.jpg" alt={`Portrait of ${author.name}`} width="588" height="876" className="block aspect-[4/5] w-full rounded-[24px] object-cover object-top" />
          </picture>
        </div>
        <div>
          <p className="text-[11px] font-medium tracking-[0.3em] text-white/50 uppercase">About me</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-tight text-white sm:text-6xl">{author.name}</h1>
          <p className="mt-3 text-lg text-white/75">{author.role}</p>
          <p className="mt-1 text-sm text-white/45">📍 {author.location}</p>
          <p className="mt-6 max-w-[60ch] font-serif text-[1.15rem] leading-relaxed text-white/85">{author.bio}</p>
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

      {/* Focus areas */}
      <section className="mt-20" aria-labelledby="focus-title">
        <h2 id="focus-title" className="text-2xl font-semibold text-white sm:text-3xl">What I work on</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {about.focus.map((f) => {
            const i = POSTS.findIndex((p) => p.slug === f.post);
            const post = POSTS[i];
            return (
              <article key={f.title} className="glass-card rounded-3xl p-6">
                <span className="block h-1 w-10 rounded-full" style={{ background: post?.accentHex || "#22d3ee" }} />
                <h3 className="mt-4 text-lg font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-white/65">{f.text}</p>
                {post && (
                  <button type="button" onClick={() => openPost(i)} className="mt-4 text-sm font-medium hover:underline" style={{ color: post.accentHex }}>
                    Read: {post.title} →
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Principles */}
      <section className="mt-20" aria-labelledby="how-title">
        <h2 id="how-title" className="text-2xl font-semibold text-white sm:text-3xl">How I work</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {about.principles.map((p, n) => (
            <li key={p.title} className="glass rounded-3xl p-6">
              <span className="text-sm font-semibold text-white/40">{n + 1}</span>
              <h3 className="mt-2 text-lg font-semibold text-white">{p.title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-white/65">{p.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <p className="mt-12 text-xs text-white/35">Sample text: edit src/config.js to tell your own story.</p>
    </div>
  );
}
