import { useEffect, useRef } from "react";

/**
 * Renders the GPU backdrop (high/medium tiers) or the CSS glass backdrop (low tier).
 * The WebGL engine and ribbons are loaded on demand, so low-tier visitors never
 * download OGL or the shaders.
 */
export default function Backdrop({ tier, locked, engineRef, dim, onDowngrade }) {
  const glCanvas = useRef(null);
  const ribbonCanvas = useRef(null);
  const useGl = tier !== "low";

  useEffect(() => {
    if (!useGl) return;
    let engine;
    let ribbons;
    let cancelled = false;
    Promise.all([import("../gl/engine.js"), import("../fx/ribbons.js")]).then(([{ createEngine }, { createRibbons }]) => {
      if (cancelled || !glCanvas.current) return;
      try {
        engine = createEngine(glCanvas.current, { quality: tier, onDowngrade, watchdog: !locked });
        ribbons = createRibbons(ribbonCanvas.current);
        engineRef.current = engine;
      } catch (err) {
        console.warn("WebGL backdrop failed, switching to lite mode", err);
        onDowngrade?.("low");
      }
    });
    return () => {
      cancelled = true;
      engine?.destroy();
      ribbons?.destroy();
      engineRef.current = null;
    };
    // Only (re)build when switching between GPU and CSS rendering.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useGl]);

  // high <-> medium is a live quality change, no rebuild
  useEffect(() => {
    if (useGl) engineRef.current?.setQuality?.(tier);
  }, [tier, useGl, engineRef]);

  if (!useGl) {
    return (
      <div className="lite-bg" aria-hidden="true" style={{ opacity: dim ? 0.35 : 1 }}>
        <div className="lite-blob cyan" />
        <div className="lite-blob violet" />
        <div className="lite-blob emerald" />
        <div className="lite-orb" />
      </div>
    );
  }

  return (
    <>
      <canvas ref={glCanvas} className="fixed inset-0 h-full w-full" aria-hidden="true" />
      <canvas
        ref={ribbonCanvas}
        className="pointer-events-none fixed inset-0 z-40 h-full w-full transition-opacity duration-500"
        style={{ opacity: dim ? 0.15 : 1 }}
        aria-hidden="true"
      />
    </>
  );
}
