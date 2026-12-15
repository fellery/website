<script>
  // One button for the theme: a moon in dark, a sun in light. Changing it
  // morphs one into the other: the moon's shadow slides off as it shrinks to
  // the sun's disc, and the rays turn and fade in around it; the way back,
  // they fold away and the shadow slides back on.

  import { choose, theme } from '../lib/theme.svelte.js';

  const dark = $derived(theme.current === 'dark');
  /** The sun's rays, every 45°. */
  const RAYS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
</script>

<button
  class="toggle"
  class:dark
  onclick={(e) => {
    // The new theme spreads out from the button's middle.
    const r = e.currentTarget.getBoundingClientRect();
    choose(dark ? 'light' : 'dark', { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  }}
  aria-label={dark ? 'Switch to the light theme' : 'Switch to the dark theme'}
  title={dark ? 'Light theme' : 'Dark theme'}
>
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <mask id="theme-shadow">
      <rect width="24" height="24" fill="white" />
      <circle class="shadow" cx="30" cy="-6" r="8.8" fill="black" />
    </mask>
    <circle class="disc" cx="12" cy="12" r="5" fill="currentColor" mask="url(#theme-shadow)" />
    <g class="rays">
      {#each RAYS as a (a)}
        <line
          x1={12 + Math.cos(a) * 8}
          y1={12 + Math.sin(a) * 8}
          x2={12 + Math.cos(a) * 10}
          y2={12 + Math.sin(a) * 10}
        />
      {/each}
    </g>
  </svg>
</button>

<style>
  .toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    margin-left: -6px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--muted);
    cursor: pointer;
    transition: color 0.2s;
  }
  .toggle:global([data-held]),
  .toggle:hover,
  .toggle:focus-visible {
    color: var(--ink-strong);
  }
  svg {
    width: 20px;
    height: 20px;
    overflow: visible;
  }

  /* One smooth ease for every part, and no overshoot: a bounce past the
     end made the icon pop, and redraw unevenly at that size. */
  .disc,
  .shadow,
  .rays {
    --ease: cubic-bezier(0.45, 0, 0.2, 1);
  }
  /* The disc and its shadow change their own size and place rather than
     being scaled, so they are drawn sharp at every step. */
  .disc {
    r: 5px;
    transition: r 0.5s var(--ease);
  }
  .shadow {
    cx: 30px;
    cy: -6px;
    r: 8.8px;
    transition:
      cx 0.5s var(--ease),
      cy 0.5s var(--ease);
  }
  .rays {
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    transform-box: view-box;
    transform-origin: 12px 12px;
    /* To the sun: in only once the disc has shrunk clear of them. */
    transition:
      transform 0.5s var(--ease),
      opacity 0.3s var(--ease) 0.15s;
  }

  /* Moon: the disc full size, its shadow over the upper right, the rays
     turned away and gone. Sun: the shadow off, the disc small, the rays out. */
  .dark .disc {
    r: 8px;
  }
  .dark .shadow {
    cx: 20px;
    cy: 5.6px;
  }
  /* To the moon: gone at once, before the disc grows into them. */
  .dark .rays {
    opacity: 0;
    transform: rotate(-90deg);
    transition:
      transform 0.5s var(--ease),
      opacity 0.15s var(--ease);
  }

  @media (prefers-reduced-motion: reduce) {
    .disc,
    .shadow,
    .rays {
      transition: none;
    }
  }
</style>
