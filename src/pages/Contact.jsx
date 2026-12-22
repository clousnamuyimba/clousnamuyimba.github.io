import { useState } from "react";
import { SITE } from "../config.js";

const WA_ICON =
  "M17.5 14.4c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.4.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.2-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.46 9.48-9.46a9.4 9.4 0 0 1 6.7 2.78 9.4 9.4 0 0 1 2.77 6.7c0 5.22-4.25 9.45-9.47 9.45Zm8.06-17.52A11.33 11.33 0 0 0 12.04.66C5.76.66.65 5.76.65 12.04c0 2 .52 3.96 1.52 5.69L.55 23.6l6.01-1.58a11.36 11.36 0 0 0 5.47 1.4h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.19-5.9-3.33-8.05Z";

/**
 * Contact page. A static site can't send email by itself, so the form writes
 * the visitor's message straight into a WhatsApp chat: no server, nothing stored.
 */
export default function Contact() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const text = [name && `Hi ${SITE.author.shortName}, I'm ${name}.`, message].filter(Boolean).join(" ");
  const href = text ? `${SITE.whatsapp}?text=${encodeURIComponent(text)}` : SITE.whatsapp;
  const socials = Object.entries(SITE.socials).filter(([, url]) => url);

  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-8">
      <p className="text-[11px] font-medium tracking-[0.3em] text-white/50 uppercase">Contact</p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight text-white sm:text-6xl">Work with me</h1>
      <p className="mt-4 max-w-[58ch] text-lg text-white/75">
        I’m {SITE.author.name}, an educator, innovator and coach with {SITE.author.orgs.slice(0, -1).join(", ")} and the{" "}
        {SITE.author.orgs.at(-1)}, and I help companies, institutions and businesses in Uganda and beyond bring technology and AI into their workflows. Get in touch to train your team, bring AI into your organisation, or invite me to speak.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" data-magnetic className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-5 py-3 text-sm font-semibold text-[#052e16] hover:brightness-105">
          WhatsApp {SITE.phoneDisplay}
        </a>
        <a href={`mailto:${SITE.email}`} className="glass inline-flex items-center rounded-full px-5 py-3 text-sm font-semibold break-all text-white hover:bg-white/10">
          {SITE.email}
        </a>
      </div>

      <h2 className="mt-12 text-2xl font-semibold text-white">How I can help</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2" aria-label="What I can help with">
        {SITE.author.services.map((sv) => (
          <li key={sv.title} data-reveal className="glass rounded-2xl p-5 first:sm:col-span-2 first:border-[#a78bfa]/40">
            <h3 className="font-semibold text-white">{sv.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-white/65">{sv.text}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl font-semibold text-white">Send me a message</h2>
      <form
        data-reveal className="glass-card mt-4 rounded-3xl p-6 sm:p-8"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Write a WhatsApp message"
      >
        <div className="grid gap-5">
          <label className="grid gap-2 text-sm font-medium text-white/75">
            Your name
            <input
              id="contact-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              className="rounded-xl border border-white/12 bg-white/5 px-4 py-3 text-[16px] text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none"
              placeholder="e.g. Sarah"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-white/75">
            Message
            <textarea
              id="contact-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              className="resize-y rounded-xl border border-white/12 bg-white/5 px-4 py-3 text-[16px] leading-relaxed text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none"
              placeholder="e.g. We’d like help bringing AI into our customer service, or a digital-tools training for our teachers."
            />
          </label>
        </div>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#25d366] px-6 py-4 text-base font-semibold text-[#052e16] transition hover:brightness-105 sm:w-auto"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={WA_ICON} />
          </svg>
          Send on WhatsApp
        </a>
        <p className="mt-3 text-xs text-white/40">Opens WhatsApp with your message ready to send. Nothing is stored on this site.</p>
      </form>

      <section className="mt-10 grid gap-4 sm:grid-cols-2" aria-label="Other ways to reach me">
        <a href={`tel:${SITE.phone}`} className="glass rounded-2xl p-5 transition hover:bg-white/10">
          <span className="text-xs tracking-[0.2em] text-white/45 uppercase">Phone & WhatsApp</span>
          <span className="mt-1 block text-lg font-semibold text-white">{SITE.phoneDisplay}</span>
        </a>
        {SITE.email && (
          <a href={`mailto:${SITE.email}`} className="glass rounded-2xl p-5 transition hover:bg-white/10">
            <span className="text-xs tracking-[0.2em] text-white/45 uppercase">Email</span>
            <span className="mt-1 block text-lg font-semibold break-all text-white">{SITE.email}</span>
          </a>
        )}
        <div className="glass rounded-2xl p-5">
          <span className="text-xs tracking-[0.2em] text-white/45 uppercase">Based in</span>
          <span className="mt-1 block text-white">{SITE.author.location}</span>
        </div>
        {socials.map(([name, url]) => (
          <a key={name} href={url} target="_blank" rel="me noopener noreferrer" className="glass rounded-2xl p-5 transition hover:bg-white/10">
            <span className="text-xs tracking-[0.2em] text-white/45 uppercase">{name}</span>
            <span className="mt-1 block truncate text-white">{url.replace(/^https?:\/\/(www\.)?/, "")}</span>
          </a>
        ))}
      </section>
    </div>
  );
}
