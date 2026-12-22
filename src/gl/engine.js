import { Renderer, Program, Mesh, Triangle, Geometry, Transform } from "ogl";
import { backdropVertex, backdropFragment, particleVertex, particleFragment } from "./shaders.js";

const QUALITY = {
  high: { dpr: 1, particles: 1400 },
  medium: { dpr: 0.6, particles: 500 },
};

const damp = (current, target, lambda, dt) => current + (target - current) * (1 - Math.exp(-lambda * dt));

/**
 * The GPU backdrop: a liquid orb shader plus a particle field, drawn with OGL.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {{ quality: "high" | "medium", onDowngrade?: (to: "medium" | "low") => void, watchdog?: boolean }} options
 */
export function createEngine(canvas, { quality = "high", onDowngrade, watchdog: watch = true } = {}) {
  let q = QUALITY[quality] || QUALITY.high;
  const deviceDpr = Math.min(window.devicePixelRatio || 1, 2);

  const renderer = new Renderer({
    canvas,
    dpr: deviceDpr * q.dpr,
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  });
  const gl = renderer.gl;
  gl.clearColor(0.0196, 0.0196, 0.0314, 1);

  const scene = new Transform();

  /* Backdrop */
  const backdrop = new Program(gl, {
    vertex: backdropVertex,
    fragment: backdropFragment,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uRes: { value: [1, 1] },
      uMouse: { value: [0, 0] },
      uVelDir: { value: [1, 0] },
      uVel: { value: 0 },
      uScroll: { value: 0 },
      uWarp: { value: 0 },
      uDim: { value: 0 },
      uAccent: { value: [0.08, 0.86, 1.0] },
    },
  });
  new Mesh(gl, { geometry: new Triangle(gl), program: backdrop }).setParent(scene);

  /* Particles */
  const particleProgram = new Program(gl, {
    vertex: particleVertex,
    fragment: particleFragment,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uTime: backdrop.uniforms.uTime,
      uMouse: backdrop.uniforms.uMouse,
      uScroll: backdrop.uniforms.uScroll,
      uDim: backdrop.uniforms.uDim,
      uWarp: backdrop.uniforms.uWarp,
      uAspect: { value: 1 },
      uDpr: { value: 1 },
    },
  });
  particleProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE); // additive glow

  let particles = null;
  function buildParticles(count) {
    if (particles) particles.setParent(null);
    const data = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      data[i * 3] = Math.random() * 2 - 1;
      data[i * 3 + 1] = Math.random() * 2 - 1;
      data[i * 3 + 2] = Math.random();
    }
    particles = new Mesh(gl, {
      mode: gl.POINTS,
      geometry: new Geometry(gl, { position: { size: 3, data } }),
      program: particleProgram,
    });
    particles.setParent(scene);
  }
  buildParticles(q.particles);

  /* Pointer tracking (mouse, pen and touch) */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, vel: 0, dirX: 1, dirY: 0, lastX: null, lastY: null, lastT: 0 };
  function toAspect(clientX, clientY) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    return [((clientX / w) * 2 - 1) * (w / h), -((clientY / h) * 2 - 1)];
  }
  function onPointerMove(e) {
    const [x, y] = toAspect(e.clientX, e.clientY);
    const now = performance.now();
    if (pointer.lastX !== null) {
      const dx = x - pointer.lastX;
      const dy = y - pointer.lastY;
      const dt = Math.max(now - pointer.lastT, 1) / 1000;
      const len = Math.hypot(dx, dy);
      if (len > 1e-5) {
        pointer.dirX = dx / len;
        pointer.dirY = dy / len;
      }
      pointer.vel = Math.max(pointer.vel, Math.min(len / dt / 6, 1));
    }
    pointer.tx = x;
    pointer.ty = y;
    pointer.lastX = x;
    pointer.lastY = y;
    pointer.lastT = now;
  }
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  /* Size */
  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight);
    backdrop.uniforms.uRes.value = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    particleProgram.uniforms.uAspect.value = window.innerWidth / window.innerHeight;
    particleProgram.uniforms.uDpr.value = renderer.dpr;
  }
  window.addEventListener("resize", resize);
  resize();

  /* Targets set by the UI, eased every frame */
  const target = { scroll: 0, dim: 0, accent: [0.08, 0.86, 1.0] };
  let warp = 0;

  /* FPS watchdog: if the device can't keep up, step down a level */
  let frames = 0;
  let windowStart = performance.now();
  let slowWindows = 0;
  function watchdog(now) {
    frames++;
    const elapsed = now - windowStart;
    if (elapsed < 1500) return;
    const fps = (frames * 1000) / elapsed;
    frames = 0;
    windowStart = now;
    if (document.hidden) return;
    slowWindows = fps < (quality === "high" ? 45 : 32) ? slowWindows + 1 : 0;
    if (slowWindows >= 2) {
      slowWindows = 0;
      if (quality === "high") {
        setQuality("medium");
        onDowngrade?.("medium");
      } else {
        onDowngrade?.("low");
      }
    }
  }

  /* Render loop */
  let raf = 0;
  let last = performance.now();
  let running = true;
  const start = last;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    pointer.x = damp(pointer.x, pointer.tx, 6, dt);
    pointer.y = damp(pointer.y, pointer.ty, 6, dt);
    pointer.vel = damp(pointer.vel, 0, 2.2, dt);
    warp = damp(warp, 0, 2.4, dt);

    const u = backdrop.uniforms;
    u.uTime.value = (now - start) / 1000;
    u.uMouse.value = [pointer.x, pointer.y];
    u.uVelDir.value = [pointer.dirX, pointer.dirY];
    u.uVel.value = pointer.vel;
    u.uWarp.value = warp;
    u.uScroll.value = damp(u.uScroll.value, target.scroll, 3, dt);
    u.uDim.value = damp(u.uDim.value, target.dim, 5, dt);
    u.uAccent.value = u.uAccent.value.map((v, i) => damp(v, target.accent[i], 3, dt));

    renderer.render({ scene });
    if (watch) watchdog(now);
  }
  raf = requestAnimationFrame(frame);

  function onVisibility() {
    if (document.hidden && running) {
      cancelAnimationFrame(raf);
      running = false;
    } else if (!document.hidden && !running) {
      running = true;
      last = performance.now();
      windowStart = last;
      frames = 0;
      raf = requestAnimationFrame(frame);
    }
  }
  document.addEventListener("visibilitychange", onVisibility);

  function onContextLost(e) {
    e.preventDefault();
    onDowngrade?.("low");
  }
  canvas.addEventListener("webglcontextlost", onContextLost);

  function setQuality(level) {
    quality = level;
    q = QUALITY[level] || QUALITY.medium;
    renderer.dpr = deviceDpr * q.dpr;
    buildParticles(q.particles);
    resize();
  }

  return {
    /** 0..1 position through the post list */
    setScroll(v) {
      target.scroll = v;
    },
    /** 0 = full scene, 1 = dimmed for reading */
    setDim(v) {
      target.dim = v;
    },
    /** RGB 0..1 */
    setAccent(rgb) {
      target.accent = rgb;
    },
    /** Trigger the liquid distortion */
    pulse(strength = 1) {
      warp = Math.min(1.2, warp + strength);
    },
    setQuality,
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
