import { useState } from "react";

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers / insecure contexts
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

/** A copy-ready prompt or code block. */
export default function CopyBlock({ kind, label, text, accent }) {
  const [state, setState] = useState("idle");
  const isPrompt = kind === "prompt";

  async function onCopy() {
    const ok = await copyText(text);
    setState(ok ? "done" : "error");
    setTimeout(() => setState("idle"), 1800);
  }

  return (
    <figure
      className="not-prose overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b12] font-sans"
      style={{ boxShadow: `0 0 0 1px ${accent}14, 0 18px 50px -24px ${accent}55` }}
    >
      <figcaption className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-white/60 uppercase">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
          {isPrompt ? label || "Prompt" : label || "Code"}
        </span>
        <button
          type="button"
          onClick={onCopy}
          className="rounded-lg border border-white/10 px-2.5 py-1 text-xs font-medium text-white/80 transition hover:border-white/25 hover:text-white"
          aria-live="polite"
        >
          {state === "done" ? "Copied ✓" : state === "error" ? "Copy failed" : isPrompt ? "Copy prompt" : "Copy code"}
        </button>
      </figcaption>
      <pre
        className={`overflow-x-auto p-4 text-[0.86rem] leading-relaxed sm:p-5 ${
          isPrompt ? "font-sans whitespace-pre-wrap text-white/85" : "font-mono text-[#d6e2ff]"
        }`}
      >
        <code>{text}</code>
      </pre>
    </figure>
  );
}
