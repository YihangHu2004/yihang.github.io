/* Interactive Halftone dot-matrix portrait for the sidebar avatar.
   Privacy-first: embeds only the precomputed 96x96 dot-radius intensity field
   (no raw photograph is stored or requested over the network). */
(() => {
  "use strict";

  const FIELD_96_Q5_B64 =
    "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";

  const root = document.getElementById("avatar");
  if (!root || typeof DecompressionStream === "undefined") return;
  const canvas = root.querySelector("canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const GRID = 96;
  const BG = "#121552";
  const FG = "#BED4FF";
  const FG_RGB = [190, 212, 255];
  const AC_RGB = [234, 243, 255];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  let field = null;
  let rafId = 0;
  const pointer = { x: 0.5, y: 0.5, active: false, strength: 0 };
  let ripples = [];

  const lerp = (a, b, t) => a + (b - a) * t;

  async function decodeField() {
    const bin = atob(FIELD_96_Q5_B64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const ds = new DecompressionStream("deflate-raw");
    const stream = new Blob([bytes]).stream().pipeThrough(ds);
    const raw = new Uint8Array(await new Response(stream).arrayBuffer());
    const out = new Float32Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw[i] / 31.0;
    return out;
  }

  function resize() {
    const size = Math.round(canvas.clientWidth);
    if (size < 1) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(size * dpr);
    if (canvas.width !== px || canvas.height !== px) {
      canvas.width = px;
      canvas.height = px;
    }
    if (field) draw(performance.now());
  }

  function draw(now) {
    if (!field) return;
    const W = canvas.width;
    if (!W) return;
    const cell = W / GRID;
    const half = W / 2;

    const target = pointer.active && !reduce.matches ? 1 : 0;
    pointer.strength += (target - pointer.strength) * 0.14;
    if (pointer.strength < 0.004 && !pointer.active) pointer.strength = 0;

    ripples = ripples.filter((r) => now - r.t0 < 1050);

    ctx.clearRect(0, 0, W, W);
    ctx.save();
    ctx.beginPath();
    ctx.arc(half, half, half, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, W);

    const px = pointer.x * W;
    const py = pointer.y * W;
    const str = pointer.strength;
    const radius = W * 0.25;
    const maxR2 = (half + cell) * (half + cell);

    for (let y = 0; y < GRID; y++) {
      const cy0 = (y + 0.5) * cell;
      for (let x = 0; x < GRID; x++) {
        const cx0 = (x + 0.5) * cell;
        const dxc = cx0 - half;
        const dyc = cy0 - half;
        if (dxc * dxc + dyc * dyc > maxR2) continue;

        const intensity = field[y * GRID + x];
        if (intensity < 0.06) continue;

        let cx = cx0;
        let cy = cy0;
        let rScale = 1.0;
        let glow = 0.0;

        if (str > 0.004) {
          const dx = cx0 - px;
          const dy = cy0 - py;
          const d = Math.hypot(dx, dy);
          if (d < radius) {
            const k = (1 - d / radius) ** 2 * str;
            const push = k * cell * 1.4;
            const inv = d > 0.001 ? 1 / d : 0;
            cx += dx * inv * push;
            cy += dy * inv * push;
            rScale += k * 0.24;
            glow = Math.max(glow, k * 0.95);
          }
        }

        for (let i = 0; i < ripples.length; i++) {
          const rp = ripples[i];
          const age = (now - rp.t0) / 1050;
          const rpx = rp.x * W;
          const rpy = rp.y * W;
          const d = Math.hypot(cx0 - rpx, cy0 - rpy);
          const waveR = age * W * 1.15;
          const band = Math.exp(-(((d - waveR) / (W * 0.075)) ** 2)) * (1 - age);
          if (band > 0.02) {
            const inv = d > 0.001 ? 1 / d : 0;
            cx += (cx0 - rpx) * inv * band * cell * 1.25;
            cy += (cy0 - rpy) * inv * band * cell * 1.25;
            rScale += band * 0.28;
            glow = Math.max(glow, band);
          }
        }

        const r = intensity ** 0.72 * (cell * 0.47) * rScale;
        if (glow > 0.03) {
          const g = Math.min(1, glow);
          ctx.fillStyle = `rgb(${Math.round(lerp(FG_RGB[0], AC_RGB[0], g))},${Math.round(
            lerp(FG_RGB[1], AC_RGB[1], g)
          )},${Math.round(lerp(FG_RGB[2], AC_RGB[2], g))})`;
        } else {
          ctx.fillStyle = FG;
        }
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(0.35, r), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function tick(now) {
    rafId = 0;
    draw(now);
    if (!reduce.matches && (pointer.active || pointer.strength > 0 || ripples.length > 0)) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function kick() {
    if (!rafId && field && !reduce.matches) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function setPointer(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    pointer.y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
  }

  root.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "touch") return;
    setPointer(e);
    pointer.active = true;
    kick();
  });

  root.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    setPointer(e);
    pointer.active = true;
    kick();
  });

  root.addEventListener("pointerleave", () => {
    pointer.active = false;
    kick();
  });

  root.addEventListener("click", (e) => {
    if (reduce.matches) return;
    setPointer(e);
    ripples.push({ x: pointer.x, y: pointer.y, t0: performance.now() });
    kick();
  });

  new ResizeObserver(resize).observe(root);
  reduce.addEventListener("change", () => {
    if (reduce.matches) {
      pointer.active = false;
      pointer.strength = 0;
      ripples = [];
    }
    if (field) draw(performance.now());
  });

  decodeField()
    .then((f) => {
      field = f;
      resize();
      root.classList.add("ready");
    })
    .catch(() => {
      /* Fallback: keep the static img/avatar.png visible */
    });
})();
