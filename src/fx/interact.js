/**
 * Pointer-reactive layer that runs in every render tier (it needs no WebGL):
 *   • a glowing custom cursor (dot + trailing ring) on mouse/pen devices
 *   • [data-magnetic] elements lean toward the pointer
 *   • [data-tilt] elements tilt in 3D under the pointer
 * Skipped entirely for touch-only devices and reduced-motion users.
 */
export function createInteractions() {
  const fine = matchMedia("(pointer: fine)").matches;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduced) return { destroy() {} };

  document.documentElement.classList.add("has-cursor");
  const dot = document.createElement("div");
  const ring = document.createElement("div");
  dot.className = "cursor-dot";
  ring.className = "cursor-ring";
  dot.setAttribute("aria-hidden", "true");
  ring.setAttribute("aria-hidden", "true");
  document.body.append(dot, ring);

  const p = { x: innerWidth / 2, y: innerHeight / 2 };
  const r = { x: p.x, y: p.y };
  let visible = false;
  let magnet = null;
  let tilt = null;

  function onMove(e) {
    p.x = e.clientX;
    p.y = e.clientY;
    if (!visible) {
      visible = true;
      r.x = p.x;
      r.y = p.y;
      document.documentElement.classList.add("cursor-on");
    }
    const t = e.target instanceof Element ? e.target : null;
    const hover = t?.closest("a, button, [role=button], input, textarea, select, label");
    ring.classList.toggle("is-hover", Boolean(hover));
    ring.classList.toggle("is-text", Boolean(t?.closest("input, textarea")));

    // Magnetic pull
    const m = t?.closest("[data-magnetic]");
    if (magnet && magnet !== m) magnet.style.transform = "";
    magnet = m || null;
    if (magnet) {
      const b = magnet.getBoundingClientRect();
      const dx = p.x - (b.left + b.width / 2);
      const dy = p.y - (b.top + b.height / 2);
      magnet.style.transform = `translate(${dx * 0.22}px, ${dy * 0.32}px)`;
    }

    // 3D tilt
    const tl = t?.closest("[data-tilt]");
    if (tilt && tilt !== tl) tilt.style.transform = "";
    tilt = tl || null;
    if (tilt) {
      const b = tilt.getBoundingClientRect();
      const nx = (p.x - b.left) / b.width - 0.5;
      const ny = (p.y - b.top) / b.height - 0.5;
      tilt.style.transform = `perspective(900px) rotateX(${(-ny * 8).toFixed(2)}deg) rotateY(${(nx * 10).toFixed(2)}deg) translateZ(0)`;
      tilt.style.setProperty("--gx", `${((nx + 0.5) * 100).toFixed(1)}%`);
      tilt.style.setProperty("--gy", `${((ny + 0.5) * 100).toFixed(1)}%`);
    }
  }
  function onLeave() {
    visible = false;
    document.documentElement.classList.remove("cursor-on");
    if (magnet) magnet.style.transform = "";
    if (tilt) tilt.style.transform = "";
    magnet = tilt = null;
  }
  function onDown() {
    ring.classList.add("is-down");
  }
  function onUp() {
    ring.classList.remove("is-down");
  }

  let raf = 0;
  function frame() {
    raf = requestAnimationFrame(frame);
    r.x += (p.x - r.x) * 0.18;
    r.y += (p.y - r.y) * 0.18;
    dot.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
    ring.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
  }
  raf = requestAnimationFrame(frame);

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", onUp, { passive: true });
  document.addEventListener("mouseleave", onLeave);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      dot.remove();
      ring.remove();
      document.documentElement.classList.remove("has-cursor", "cursor-on");
    },
  };
}

/**
 * Scroll reveals: any [data-reveal] element inside `root` fades and glides in
 * the first time it scrolls into view. Checked on scroll and resize (no observer
 * edge cases), with a safety net that reveals everything after a few seconds.
 */
export function revealOnScroll(root) {
  if (!root) return () => {};
  const pending = new Set(root.querySelectorAll("[data-reveal]"));
  const showAll = () => {
    pending.forEach((el) => el.classList.add("is-in"));
    pending.clear();
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    showAll();
    return () => {};
  }
  let raf = 0;
  function check() {
    raf = 0;
    const limit = innerHeight * 0.94;
    let n = 0;
    for (const el of pending) {
      const r = el.getBoundingClientRect();
      if (r.top < limit && r.bottom > 0) {
        el.style.transitionDelay = `${Math.min(n++ * 70, 420)}ms`;
        el.classList.add("is-in");
        pending.delete(el);
      } else if (r.bottom <= 0) {
        // Scrolled past without being seen (e.g. a jump): show it with no delay
        el.style.transitionDelay = "0ms";
        el.classList.add("is-in");
        pending.delete(el);
      }
    }
  }
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(check);
  };
  const scroller = root.closest(".overflow-y-auto") || window;
  scroller.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  schedule();
  const safety = setTimeout(showAll, 6000);
  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(safety);
    scroller.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
}
