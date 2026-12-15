<script>
  import { onMount } from 'svelte';
  import { trace } from '../lib/trace.js';

  const CELL = 5;
  const DOT = 2.2;
  const PUSH = 11;
  const REACH = 40;
  const FOLLOW = 0.05;
  const FADE = 0.18;

  const path = decodeURIComponent(location.pathname).replace(/^\//, '');

  /** @type {HTMLCanvasElement} */
  let canvas;

  onMount(() => {
    const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ground = document.createElement('canvas');
    const g = /** @type {CanvasRenderingContext2D} */ (ground.getContext('2d'));
    let xs = new Float32Array(0);
    let ys = new Float32Array(0);
    let sizes = new Float32Array(0);
    let phases = new Float32Array(0);
    let width = 0;
    let height = 0;
    let dpr = 1;
    let ink = '';
    let frame = 0;
    let last = 0;
    let ready = false;
    const aim = { x: 0, y: 0, on: 0 };
    const at = { x: 0, y: 0, on: 0 };

    function measure() {
      const box = canvas.getBoundingClientRect();
      width = box.width;
      height = box.height;
      dpr = devicePixelRatio || 1;
      canvas.width = ground.width = Math.round(width * dpr);
      canvas.height = ground.height = Math.round(height * dpr);
      const cols = Math.floor(width / CELL);
      const rows = Math.floor(height / CELL);
      const scale = 4;
      const mask = document.createElement('canvas');
      mask.width = cols * scale;
      mask.height = rows * scale;
      const m = /** @type {CanvasRenderingContext2D} */ (mask.getContext('2d', { willReadFrequently: true }));
      m.font = `700 ${rows * scale * 0.92}px 'Martian Mono', monospace`;
      m.textAlign = 'center';
      m.textBaseline = 'middle';
      m.fillText('404', mask.width / 2, mask.height / 2 + rows * scale * 0.04);
      const data = m.getImageData(0, 0, mask.width, mask.height).data;

      const ox = (width - cols * CELL) / 2 + CELL / 2;
      const oy = (height - rows * CELL) / 2 + CELL / 2;
      /** @type {number[][]} */
      const on = [];
      /** @type {number[][]} */
      const off = [];
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          let sum = 0;
          for (let j = 0; j < scale; j++)
            for (let i = 0; i < scale; i++) sum += data[((y * scale + j) * mask.width + x * scale + i) * 4 + 3];
          const cover = sum / (255 * scale * scale);
          if (cover > 0.02) on.push([ox + x * CELL, oy + y * CELL, DOT * Math.sqrt(cover), x * 0.09 + y * 0.13]);
          else {
            const ex = (2 * x) / (cols - 1) - 1;
            const ey = (2 * y) / (rows - 1) - 1;
            const fade = Math.max(0, 1 - ex * ex - ey * ey);
            if (fade > 0) off.push([ox + x * CELL, oy + y * CELL, 0.22 * fade * fade]);
          }
        }
      xs = Float32Array.from(on, (d) => d[0]);
      ys = Float32Array.from(on, (d) => d[1]);
      sizes = Float32Array.from(on, (d) => d[2]);
      phases = Float32Array.from(on, (d) => d[3]);
      paint(off);
    }

    /** @type {number[][]} */
    let faint = [];
    /** @param {number[][]} [off] */
    function paint(off = faint) {
      faint = off;
      ink = getComputedStyle(canvas).color;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, width, height);
      g.fillStyle = ink;
      for (const [x, y, alpha] of faint) {
        g.globalAlpha = alpha;
        g.beginPath();
        g.arc(x, y, 0.55, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    }

    /** @param {number} t */
    function draw(t) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(ground, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = ink;
      const pushing = at.on > 0.01;
      const far = REACH * 3;
      ctx.beginPath();
      for (let i = 0; i < xs.length; i++) {
        let x = xs[i];
        let y = ys[i];
        const r = still ? sizes[i] : sizes[i] * (0.82 + 0.18 * Math.sin(t * 1.6 - phases[i]));
        if (pushing) {
          const dx = x - at.x;
          const dy = y - at.y;
          if (dx < far && dx > -far && dy < far && dy > -far) {
            const d = Math.hypot(dx, dy) || 1;
            const k = (at.on * PUSH * Math.exp(-(d * d) / (REACH * REACH))) / d;
            x += dx * k;
            y += dy * k;
          }
        }
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    /** @param {number} now */
    function step(now) {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const follow = 1 - Math.exp(-dt / FOLLOW);
      const fade = 1 - Math.exp(-dt / FADE);
      at.x += (aim.x - at.x) * follow;
      at.y += (aim.y - at.y) * follow;
      at.on += (aim.on - at.on) * fade;
      draw(now / 1000);
      frame = document.hidden ? 0 : requestAnimationFrame(step);
    }
    const run = () => {
      if (!frame && !still) {
        last = 0;
        frame = requestAnimationFrame(step);
      }
    };

    /** @param {PointerEvent} e */
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      aim.x = e.clientX - r.left;
      aim.y = e.clientY - r.top;
      if (at.on < 0.01) Object.assign(at, { x: aim.x, y: aim.y });
      aim.on = 1;
    };
    const onLeave = () => (aim.on = 0);
    const onVisible = () => (document.hidden ? undefined : run());
    const resize = new ResizeObserver(() => {
      if (!ready) return;
      measure();
      draw(performance.now() / 1000);
    });
    const themed = new MutationObserver(() => {
      if (!ready) return;
      paint();
      draw(performance.now() / 1000);
    });

    document.fonts.load("700 32px 'Martian Mono'").then(() => {
      ready = true;
      measure();
      draw(0);
      run();
    });
    resize.observe(canvas);
    themed.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelAnimationFrame(frame);
      frame = 0;
      resize.disconnect();
      themed.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisible);
    };
  });
</script>

<section class="lost">
  <canvas bind:this={canvas} aria-hidden="true"></canvas>
  <h1 class="path"><span class="slash">/</span>{path}</h1>
  <p use:trace={{ gap: 1, prose: true }}>
    nothin here, go <a class="inline" href="/">somewhere else</a>?
  </p>
</section>

<style>
  .lost {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    width: min(440px, 100%);
    margin: auto;
    text-align: center;
  }
  canvas {
    width: min(300px, 100%);
    aspect-ratio: 300 / 112;
    margin-bottom: 16px;
    color: var(--ink-strong);
    touch-action: pan-y;
  }
  .path {
    position: relative;
    max-width: 100%;
    color: var(--ink-strong);
    font-size: 22px;
    font-weight: 500;
    letter-spacing: -0.02em;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
  p {
    font-size: 14px;
    line-height: 1.7;
  }
  .slash {
    position: absolute;
    right: 100%;
  }
  .inline {
    color: var(--ink-strong);
    white-space: nowrap;
  }
</style>
