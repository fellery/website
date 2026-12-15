// The theme, dark or light. The visitor's choice is kept; until they make
// one it follows their system. index.html sets it before the first paint, so
// this only reads what it set and changes it on request.

import { tick } from 'svelte';
import { canShift, shift } from './shift.js';

const KEY = 'theme';
/** The browser's bar, in each theme's ground: --bg in app.css. index.html
    has the same two, to be right before this loads. */
const BAR = { dark: '#08090b', light: '#f4f4f2' };

/** @typedef {'dark' | 'light'} Theme */

export const theme = $state({
  current: /** @type {Theme} */ (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'),
});

/** @param {Theme} next */
function apply(next) {
  theme.current = next;
  document.documentElement.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[next]);
}

/** How long the fallback's colors take to fade across (.theming, app.css). */
const FADE_MS = 500;
let fading = 0;

/**
 * Picks a theme, and keeps it for next time. The new one spreads over the
 * page as a circle growing from `from` (the button, in window pixels) where
 * the browser can show that; elsewhere the colors fade across; and with
 * reduced motion it changes at once.
 * @param {Theme} next @param {{ x: number, y: number }} [from]
 */
export function choose(next, from) {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) apply(next);
  else if (canShift() && from) {
    shift(
      'theme',
      async () => {
        apply(next);
        // The button's icon too, before the browser takes its picture of the
        // new page.
        await tick();
      },
      // The circle (app.css) grows from the button out to the window's
      // farthest corner, so it covers it all. Set as it starts, not before,
      // so one still growing is left where it is.
      () => {
        const reach = Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y));
        root.style.setProperty('--spread-x', `${from.x}px`);
        root.style.setProperty('--spread-y', `${from.y}px`);
        root.style.setProperty('--spread-r', `${Math.ceil(reach)}px`);
      },
    );
  } else {
    root.classList.add('theming');
    apply(next);
    clearTimeout(fading);
    fading = setTimeout(() => root.classList.remove('theming'), FADE_MS);
  }
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // No storage: the choice holds for this visit only.
  }
}

// Until a choice is made, a change of the system's setting is followed.
matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
  let chosen = null;
  try {
    chosen = localStorage.getItem(KEY);
  } catch {
    // No storage: there is no kept choice.
  }
  if (!chosen) apply(e.matches ? 'light' : 'dark');
});
