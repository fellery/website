import { tick } from 'svelte';
import { SECTIONS } from './content.js';
import { POSTS, load } from './posts.js';
import { parse as parseWith, pathOf, titleOf as titleWith } from './route.js';
import { canShift, shift } from './shift.js';

/** @typedef {import('./route.js').Route} Route */

/** @param {string} pathname */
const parse = (pathname) => parseWith(pathname, POSTS);
/** @param {Route} route */
const titleOf = (route) => titleWith(route, POSTS);

/** @param {Route} route */
export const ready = (route) => (route.slug ? load(route.slug).then(() => {}) : Promise.resolve());

export const router = $state({ route: parse(location.pathname) });

let target = router.route;

/** @param {Route} r */
const place = (r) => (r.missing ? SECTIONS.length + 1 : r.section ? SECTIONS.indexOf(r.section) + 1 : 0) + (r.slug ? 0.5 : 0);

/**
 * @param {Route} route
 * @param {boolean} [still]
 */
function show(route, still = false) {
  const from = target;
  target = route;
  ready(route).then(
    () => {
      if (target === route) present(from, still);
    },
    () => location.reload(),
  );
}

/**
 * @param {Route} from
 * @param {boolean} still
 */
function present(from, still) {
  const route = target;
  const change = () => {
    router.route = target;
    document.title = titleOf(target);
  };
  const same = pathOf(from) === pathOf(route) && !from.missing === !route.missing;
  if (still || same || !canShift() || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    change();
    return;
  }
  shift(place(route) >= place(from) ? 'forward' : 'back', async () => {
    change();
    await tick();
  });
}

/** @param {import('./route.js').Route} route */
export function go(route) {
  const path = pathOf(route);
  if (path !== location.pathname) history.pushState(null, '', path);
  show(route);
}

addEventListener('popstate', () => show(parse(location.pathname)));

/** @param {MouseEvent} e */
export function onLinkClick(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = /** @type {Element} */ (e.target).closest('a');
  if (!a || a.target || a.hasAttribute('download')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  const route = parse(url.pathname);
  if (route.missing) return;
  e.preventDefault();
  go(route);
}

if (!router.route.missing && pathOf(router.route) !== location.pathname.replace(/(.)\/$/, '$1'))
  history.replaceState(null, '', pathOf(router.route));
show(router.route, true);
