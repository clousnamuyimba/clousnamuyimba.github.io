/**
 * Adaptive Performance Engine
 *
 * Picks one of three render tiers before anything heavy loads:
 *   high   → full-resolution GLSL backdrop, 1,400 particles, cursor ribbons
 *   medium → same shaders at reduced resolution, 500 particles (capable phones)
 *   low    → no WebGL at all: CSS glass gradients that the compositor animates
 *
 * Signals used: WebGL support and GPU renderer string, CPU cores, device memory,
 * Network Information API (effectiveType, saveData), reduced-motion preference,
 * and touch vs. mouse. The WebGL engine also watches real FPS and steps down at runtime.
 *
 * Override for testing: add ?mode=full or ?mode=lite to the address.
 */

const SOFTWARE_GPU = /swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i;
const WEAK_GPU =
  /mali-4\d\d|mali-t[6-7]\d\d|adreno \(tm\) [1-4]\d\d|adreno [1-4]\d\d|powervr sgx|powervr rogue g[e6]|intel.*hd graphics (2|3|4)\d{3}|vivante|videocore/i;
const SLOW_NETWORKS = new Set(["slow-2g", "2g", "3g"]);
const STORAGE_KEY = "clous:render-tier";

function probeGpu() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return null;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    const maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { renderer: String(renderer || "unknown"), maxTexture };
  } catch {
    return null;
  }
}

function readSaved() {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "high" || v === "medium" || v === "low" ? v : null;
  } catch {
    return null;
  }
}

/** Remember a manual choice made with the HUD toggle. */
export function saveTier(tier) {
  try {
    if (tier) localStorage.setItem(STORAGE_KEY, tier);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable: choice lasts for this visit only */
  }
}

/**
 * @returns {{ tier: "high" | "medium" | "low", reasons: string[], gpu: string, network: string, locked?: boolean }}
 * `locked` means the visitor chose the mode, so the FPS watchdog must not override it.
 */
export function detectTier() {
  const reasons = [];
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const network = conn?.effectiveType || "unknown";

  const forced = new URLSearchParams(location.search).get("mode");
  if (forced === "full" || forced === "lite") {
    return { tier: forced === "full" ? "high" : "low", reasons: [`?mode=${forced}`], gpu: "forced", network, locked: true };
  }

  const saved = readSaved();
  if (saved) return { tier: saved, reasons: ["your saved choice"], gpu: "saved", network, locked: true };

  const gpu = probeGpu();
  if (!gpu) return { tier: "low", reasons: ["WebGL unavailable"], gpu: "none", network };

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) reasons.push("reduced motion requested");
  if (conn?.saveData) reasons.push("data saver on");
  if (SLOW_NETWORKS.has(conn?.effectiveType)) reasons.push(`${conn.effectiveType} connection`);
  if (SOFTWARE_GPU.test(gpu.renderer)) reasons.push("software GPU");
  if (WEAK_GPU.test(gpu.renderer)) reasons.push("entry-level GPU");
  if (gpu.maxTexture < 4096) reasons.push("small GPU limits");

  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4; // GB, Chromium only
  if (cores <= 2 || memory <= 2) reasons.push("low CPU/memory");

  if (reasons.length) return { tier: "low", reasons, gpu: gpu.renderer, network };

  const touch = matchMedia("(pointer: coarse)").matches;
  const small = Math.min(screen.width, screen.height) < 600;
  if (touch || small || cores <= 4 || memory <= 4) {
    return { tier: "medium", reasons: ["mobile-class device"], gpu: gpu.renderer, network };
  }
  return { tier: "high", reasons: ["capable GPU on a fast connection"], gpu: gpu.renderer, network };
}
