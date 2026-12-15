// The address as state: the page reads `router.route`, and moving to another
// address changes it without a reload. The build writes a page at every
// address (vite.config.js), so a reload or a shared link lands on the same view.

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

/** What a view needs before it can show: a post, its page fetched.
    @param {Route} route */
export const ready = (route) => (route.slug ? load(route.slug).then(() => {}) : Promise.resolve());

export const router = $state({ route: parse(location.pathname) });

/** The view last asked for. Changes wait their turn (lib/shift.js), so it
    can be ahead of the one shown; the next to land shows this, never one
    that was overtaken. */
let target = router.route;

/** Where a view sits, left to right as the bar has them, an item just past
    its section. A move to a higher place goes forward. @param {Route} r */
const place = (r) => (r.missing ? SECTIONS.length + 1 : r.section ? SECTIONS.indexOf(r.section) + 1 : 0) + (r.slug ? 0.5 : 0);

/** Shows a view, once it is ready. The page slides across to it (app.css)
    where the browser can, and changes at once with reduced motion or on
    first load. One asked for while another is being fetched wins.
    @param {Route} route @param {boolean} [still] */
function show(route, still = false) {
  const from = target;
  target = route;
  ready(route).then(
    () => {
      if (target === route) present(from, still);
    },
    // Its page could not be fetched, as after a new version of the site
    // renamed it: the address is already right, so load it afresh.
    () => location.reload(),
  );
}

/** @param {Route} from @param {boolean} still */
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
    // The new view, scrolled to its top, before the browser's picture of it.
    await tick();
  });
}

/** Moves to an address, as a new history entry. @param {import('./route.js').Route} route */
export function go(route) {
  const path = pathOf(route);
  if (path !== location.pathname) history.pushState(null, '', path);
  show(route);
}

addEventListener('popstate', () => show(parse(location.pathname)));

/** Same-site links move without a reload. A click with a modifier, one on a
    link out, or one to an address the site has no view for (a file, say) is
    left to the browser. @param {MouseEvent} e */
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

// An old address that now means another, such as /about for home, shown as
// the one it means.
if (!router.route.missing && pathOf(router.route) !== location.pathname.replace(/(.)\/$/, '$1'))
  history.replaceState(null, '', pathOf(router.route));
show(router.route, true);
