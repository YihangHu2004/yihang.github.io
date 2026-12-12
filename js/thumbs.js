/* Dot-matrix project thumbnails, drawn in the same style as the cover ocean.
   Each motif maps a point (x in 0..W, y in 0..1, in units of the thumbnail's height)
   to [v, g]: blue-white intensity and gold intensity. Gold marks the part of the
   project that matters, matching the gold "test I built" cards above. */
(() => {
  "use strict";
  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const hash = (i, j, k = 0) => {
    let n = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(k | 0, 1442695041);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const seg = (px, py, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy));
    return [Math.hypot(px - ax - t * dx, py - ay - t * dy), t];
  };
  const line = (d, w) => 1 - ss(w * 0.4, w, d);
  const box = (px, py, cx, cy, hw, hh, r = 0) => {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  };
  // distance from (x, y) to the curve y = f(x), corrected for slope
  const curve = (f, x, y) => {
    const h = 0.004, y0 = f(x), k = (f(x + h) - f(x - h)) / (2 * h);
    return Math.abs(y - y0) / Math.sqrt(1 + k * k);
  };

  // per-frame cache: the curves depend on x only, so compute each once per column
  const memo = new Map();
  const mx = (tag, xx, f) => { const k = tag + xx; let r = memo.get(k); if (r === undefined) { r = f(xx); memo.set(k, r); } return r; };

  const motifs = {
    // Five EEG channels: noisy on the left, filtered on the right; gold is the 100 ms frame.
    eeg(x, y, t, W) {
      const xw = W * 0.56, ww = 0.16;
      let v = 0, g = 0;
      const mix = ss(xw, xw + ww, x);
      for (let i = 0; i < 5; i++) {
        const yi = 0.17 + i * 0.165, ph = i * 1.9;
        const f = (xx) => {
          const uu = xx + t * 0.12;
          const clean = 0.04 * Math.sin(uu * 8 + ph) + 0.025 * Math.sin(uu * 19 + ph * 2.3) + 0.012 * Math.sin(uu * 37 + ph);
          return yi + clean + (1 - ss(xw, xw + ww, xx)) * (0.012 * Math.sin(uu * 70 + ph) + 0.01 * Math.sin(uu * 113 + ph * 3));
        };
        v = Math.max(v, line(curve((xx) => mx("e" + i + ":", xx, f), x, y), 0.022) * (0.45 + 0.5 * mix));
      }
      if (x > xw && x < xw + ww) v = Math.max(v, 0.04);
      g = Math.max(g, line(Math.min(Math.abs(x - xw), Math.abs(x - xw - ww)), 0.02) * 0.85 * (y > 0.04 && y < 0.96 ? 1 : 0));
      if (g > 0.5) v = 0;
      return [v, g];
    },

    // A meteorite lit from the upper left, with a gold burning trail.
    meteorite(x, y, t, W, i, j) {
      const cx = W / 2 - 0.36, cy = 0.62, r = 0.23;
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const rr = r * (1 + 0.07 * Math.sin(5 * a + 0.4) + 0.045 * Math.sin(11 * a + 1.3));
      let v = 0, g = 0;
      if (d < rr) {
        const nx = dx / rr, ny = dy / rr, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let lam = clamp(-0.55 * nx - 0.6 * ny + 0.58 * nz);
        for (const [ox, oy, cr] of [[-0.07, -0.06, 0.06], [0.08, 0.07, 0.045], [0.03, -0.13, 0.03], [-0.11, 0.09, 0.035]]) {
          const cd = Math.hypot(dx - ox, dy - oy);
          if (cd < cr) lam *= 0.12;
          else if (cd < cr + 0.02) lam = Math.min(1, lam + 0.25);
        }
        v = 0.06 + 0.9 * lam * lam;
      }
      v = Math.max(v, line(Math.abs(d - rr), 0.026) * 0.8);
      const ux = 0.86, uy = -0.51, L = 1.05;
      const s = dx * ux + dy * uy, q = Math.abs(-dx * uy + dy * ux);
      if (s > r * 0.3 && s < L) {
        const w = r * 0.95 * (1 - s / L) ** 0.8;
        const flick = 0.75 + 0.25 * hash(i, j, Math.floor(t * 9));
        if (q < w) g = Math.max(g, clamp(1.35 * (1 - s / L) ** 1.1 * (1 - q / w) ** 0.5 * flick) * (d < rr ? 0 : 1));
      }
      if (s > r && s < L * 0.9 && q < 0.2 && hash(i, j, 7 + Math.floor(t * 3)) > 0.965) g = Math.max(g, 0.7 * (1 - s / L));
      return [v, g];
    },

    // Orchestrator, tutor and evaluator agents passing messages; gold is the message in flight.
    tutor(x, y, t, W) {
      const c = W / 2, R = 0.12;
      const nodes = [[c, 0.28], [c - 0.58, 0.72], [c + 0.58, 0.72]];
      let v = 0, g = 0;
      for (const [nx, ny] of nodes) {
        const d = Math.hypot(x - nx, y - ny);
        if (d < R) v = Math.max(v, 0.18);
        v = Math.max(v, line(Math.abs(d - R), 0.03) * 0.9);
        v = Math.max(v, (1 - ss(0.025, 0.04, d)) * 0.8);
      }
      const edges = [[0, 1], [0, 2], [1, 2]];
      edges.forEach(([p, q], k) => {
        const [ax, ay] = nodes[p], [bx, by] = nodes[q];
        const len = Math.hypot(bx - ax, by - ay), f = (R + 0.04) / len;
        const sx = ax + (bx - ax) * f, sy = ay + (by - ay) * f, ex = bx - (bx - ax) * f, ey = by - (by - ay) * f;
        const [d, u] = seg(x, y, sx, sy, ex, ey);
        void u; v = Math.max(v, line(d, 0.022) * 0.38);
        const p0 = (t * 0.32 + k * 0.37) % 1, dir = k === 2 ? 1 - p0 : p0;
        const mx = sx + (ex - sx) * dir, my = sy + (ey - sy) * dir;
        g = Math.max(g, 1 - ss(0.03, 0.055, Math.hypot(x - mx, y - my)));
      });
      return [v, g];
    },

    // A high-frequency price series over MapReduce partitions; gold is the derived factor.
    hadoop(x, y, t, W) {
      let v = 0, g = 0;
      const off = t * 0.08;
      const factor = (xx) => {
        const u = xx + off;
        let s = 0;
        for (let k = 1; k <= 3; k++) s += Math.sin(u * k * 2.3 + k * k * 0.7) / k ** 0.55;
        return 0.5 - s * 0.06 + 0.06 * Math.sin(u * 0.9);
      };
      const price = (xx) => {
        const u = xx + off;
        let s = 0;
        for (let k = 4; k <= 60; k++) s += Math.sin(u * k * 3.1 + k * k * 1.3) / k ** 0.35;
        return factor(xx) + s * 0.04;
      };
      for (let k = 1; k < 4; k++) {
        const lx = (W / 4) * k;
        if (Math.sin(y * 90) > 0.3) v = Math.max(v, line(Math.abs(x - lx), 0.012) * 0.16);
      }
      {
        // draw ticks as a vertical span between neighbouring samples, so steep moves stay connected
        const p0 = mx("p", x - 0.012, price), p1 = mx("p", x + 0.012, price);
        const lo = Math.min(p0, p1) - 0.012, hi = Math.max(p0, p1) + 0.012;
        if (y > lo && y < hi) v = Math.max(v, 0.8);
      }
      g = line(curve((xx) => mx("f", xx, factor), x, y), 0.026);
      const col = Math.floor((x + off) * 40);
      const h = 0.03 + 0.11 * hash(col, 3) ** 2;
      if (y > 0.95 - h && y < 0.95 && ((x + off) * 40) % 1 < 0.6) v = Math.max(v, 0.32);
      return [v, g];
    },
  };

  const CW = 4, CH = 5;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const T0 = { eeg: 0, meteorite: 0, tutor: 0.6, hadoop: 0 };
  const thumbs = [];
  const LV = 8, GOLD = 0, BLUE = LV, BASE = 2 * LV, WHITE = 3 * LV;
  const BUCKETS = [];
  for (let k = 0; k < LV; k++) { const a = k / (LV - 1); BUCKETS.push([`rgba(242,196,107,${(0.4 + 0.6 * a).toFixed(3)})`, 1.2 + 1.1 * a]); }
  for (let k = 0; k < LV; k++) { const a = k / (LV - 1); BUCKETS.push([`rgba(190,212,255,${(0.2 + 0.8 * a).toFixed(3)})`, 1.1 + 1.1 * a]); }
  for (let k = 0; k < LV; k++) { const a = k / (LV - 1); BUCKETS.push([`rgba(150,170,255,${(0.02 + 0.13 * a).toFixed(3)})`, 1]); }
  BUCKETS.push(["rgba(244,238,227,1)", 2.2]);

  function draw(th, t) {
    const { canvas, ctx, motif } = th;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    memo.clear();
    const W = w / h, cols = Math.ceil(w / CW), rows = Math.ceil(h / CH);
    const ox = (w - cols * CW) / 2 + CW / 2, oy = (h - rows * CH) / 2 + CH / 2;
    const fn = motifs[motif];
    // bucket dots by colour and alpha so each style is set once per frame
    const buckets = BUCKETS.map(() => []);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const px = ox + i * CW, py = oy + j * CH;
        const [v, g] = fn(px / h, py / h, t, W, i, j);
        let b;
        if (g > 0.05) b = GOLD + Math.round(clamp(g) * (LV - 1));
        else if (v > 0.9) b = WHITE;
        else if (v > 0.05) b = BLUE + Math.round(clamp(v) * (LV - 1));
        else b = BASE + Math.round(clamp((0.07 * hash(i, j) + 0.03 * Math.sin(t * (1 + hash(j, i) * 2) + hash(i, j, 1) * TAU) + 0.03) / 0.13) * (LV - 1));
        buckets[b].push(px, py);
      }
    }
    for (let b = 0; b < BUCKETS.length; b++) {
      const list = buckets[b];
      if (!list.length) continue;
      const [style, sz] = BUCKETS[b];
      ctx.fillStyle = style;
      for (let k = 0; k < list.length; k += 2) {
        ctx.fillRect(Math.round((list[k] - sz / 2) * dpr) / dpr, Math.round((list[k + 1] - sz / 2) * dpr) / dpr, sz, sz);
      }
    }
  }

  // One shared loop at ~30 fps. A thumbnail animates only while it is on screen and the tab is visible.
  let raf = 0, last = 0;
  const clock = () => performance.now() / 1000;
  const running = () => thumbs.filter((th) => th.visible);
  function tick(now) {
    raf = 0;
    if (document.hidden || reduce.matches) return;
    const list = running();
    if (!list.length) return;
    if (now - last >= 33) {
      last = now;
      const t = clock();
      list.forEach((th) => draw(th, (T0[th.motif] || 0) + t));
    }
    raf = requestAnimationFrame(tick);
  }
  const start = () => { if (!raf && !reduce.matches) raf = requestAnimationFrame(tick); };
  const still = (th) => draw(th, reduce.matches ? T0[th.motif] || 0 : (T0[th.motif] || 0) + clock());

  document.querySelectorAll("canvas[data-thumb]").forEach((canvas) => {
    const th = { canvas, ctx: canvas.getContext("2d"), motif: canvas.dataset.thumb, visible: false };
    if (motifs[th.motif]) thumbs.push(th);
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const th = thumbs.find((x) => x.canvas === e.target);
      if (!th) return;
      th.visible = e.isIntersecting;
      if (th.visible) { still(th); start(); }
    });
  });
  thumbs.forEach((th) => io.observe(th.canvas));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) start(); });
  reduce.addEventListener("change", () => { thumbs.forEach(still); start(); });

  let rt = 0;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => thumbs.forEach((th) => { if (th.visible) still(th); }), 120);
  });
})();
