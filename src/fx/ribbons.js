/**
 * Cursor ribbon trails.
 *
 * Three springy "heads" chase the pointer with different stiffness, so fast
 * movements fan out into cyan, violet and emerald ribbons that taper and fade.
 * Drawn on a 2D canvas with additive blending: cheap, and it shares no GPU
 * state with the WebGL backdrop. Works with mouse, pen and touch-drag.
 */
const STRANDS = [
  { color: "34, 220, 255", stiffness: 0.34, width: 2.4 },
  { color: "150, 90, 255", stiffness: 0.22, width: 2.0 },
  { color: "28, 240, 160", stiffness: 0.14, width: 1.6 },
];
const LIFE = 650; // ms a ribbon point stays visible
const MAX_POINTS = 48;

export function createRibbons(canvas) {
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pointer = { x: -9999, y: -9999, active: false, lastMove: 0 };
  const heads = STRANDS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, points: [], primed: false }));

  function resize() {
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function onMove(e) {
    // Touch only draws while the finger is down (a drag), mouse draws on hover.
    if (e.pointerType === "touch" && e.buttons === 0 && e.type === "pointermove") return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    pointer.lastMove = performance.now();
    for (const h of heads) {
      if (!h.primed) {
        h.x = pointer.x;
        h.y = pointer.y;
        h.primed = true;
      }
    }
  }
  function onLeave() {
    pointer.active = false;
  }

  let raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const moving = pointer.active && now - pointer.lastMove < 120;

    heads.forEach((h, i) => {
      const s = STRANDS[i];
      if (h.primed) {
        // Spring toward the pointer: momentum makes the ribbon overshoot and curl.
        h.vx = (h.vx + (pointer.x - h.x) * s.stiffness) * 0.62;
        h.vy = (h.vy + (pointer.y - h.y) * s.stiffness) * 0.62;
        h.x += h.vx;
        h.y += h.vy;
        if (moving || Math.hypot(h.vx, h.vy) > 0.4) {
          h.points.push({ x: h.x, y: h.y, t: now });
          if (h.points.length > MAX_POINTS) h.points.shift();
        }
      }
      while (h.points.length && now - h.points[0].t > LIFE) h.points.shift();
      const pts = h.points;
      if (pts.length < 3) return;

      // Draw as smooth quadratic segments; width and alpha taper with age.
      for (let k = 1; k < pts.length - 1; k++) {
        const a = pts[k - 1];
        const b = pts[k];
        const c = pts[k + 1];
        const life = 1 - (now - b.t) / LIFE;
        if (life <= 0) continue;
        const mx1 = (a.x + b.x) / 2;
        const my1 = (a.y + b.y) / 2;
        const mx2 = (b.x + c.x) / 2;
        const my2 = (b.y + c.y) / 2;
        const taper = (k / pts.length) * life;

        // Soft outer glow
        ctx.strokeStyle = `rgba(${s.color}, ${0.10 * taper})`;
        ctx.lineWidth = s.width * 5 * taper + 1;
        ctx.beginPath();
        ctx.moveTo(mx1, my1);
        ctx.quadraticCurveTo(b.x, b.y, mx2, my2);
        ctx.stroke();

        // Bright core
        ctx.strokeStyle = `rgba(${s.color}, ${0.75 * taper})`;
        ctx.lineWidth = s.width * taper + 0.3;
        ctx.stroke();
      }
    });
  }

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onMove, { passive: true });
  document.addEventListener("pointerleave", onLeave);
  window.addEventListener("blur", onLeave);
  raf = requestAnimationFrame(frame);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
  };
}
