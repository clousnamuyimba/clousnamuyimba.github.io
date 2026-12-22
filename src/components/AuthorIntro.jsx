import { SITE } from "../config.js";

/** Home-page introduction: the author's photo, name and tagline. */
export default function AuthorIntro({ onOpen }) {
  return (
    <div className="absolute top-[84px] left-1/2 z-10 w-[min(92vw,600px)] -translate-x-1/2 sm:top-24">
      <button
        type="button"
        onClick={onOpen}
        className="group mx-auto flex items-center gap-3.5 rounded-full py-1 pr-4 pl-1 text-left sm:gap-4"
        aria-label={`About ${SITE.author.name}`}
      >
        <span className="relative block h-[52px] w-[52px] shrink-0 sm:h-[72px] sm:w-[72px]">
          {/* iridescent ring */}
          <span
            className="absolute -inset-[3px] rounded-full opacity-90 blur-[1px] transition-opacity group-hover:opacity-100"
            style={{ background: "conic-gradient(from 200deg, #22d3ee, #a78bfa, #34d399, #22d3ee)" }}
          />
          <span className="absolute -inset-[3px] rounded-full opacity-60 blur-[10px]" style={{ background: "conic-gradient(#22d3ee, #a78bfa, #34d399, #22d3ee)" }} />
          <img
            src="./author-avatar.jpg"
            alt={`Portrait of ${SITE.author.name}`}
            width="256"
            height="256"
            fetchPriority="high"
            className="relative h-full w-full rounded-full border-2 border-[#050508] object-cover"
          />
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold text-white sm:text-lg">
            {SITE.author.name}
            <span className="ml-2 align-middle text-[11px] font-normal tracking-wide text-white/45 group-hover:text-white/70">About →</span>
          </span>
          <span className="mt-0.5 block text-[11px] leading-snug tracking-[0.16em] text-white/50 uppercase sm:text-xs">{SITE.tagline}</span>
        </span>
      </button>
    </div>
  );
}
