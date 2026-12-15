import { tick } from 'svelte';
import { canShift, shift } from './shift.js';

const KEY = 'theme';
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

const FADE_MS = 500;
let fading = 0;

/**
 * @param {Theme} next
 * @param {{ x: number, y: number }} [from]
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
        await tick();
      },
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
  }
}

matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
  let chosen = null;
  try {
    chosen = localStorage.getItem(KEY);
  } catch {
  }
  if (!chosen) apply(e.matches ? 'light' : 'dark');
});
