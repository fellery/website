import { SECTIONS } from './content.js';

/** @typedef {{ section: import('./content.js').Section | null, slug: string | null, missing?: true }} Route */

/** @typedef {{ slug: string, title: string }} Named */

/** @type {Route} */
export const HOME = { section: null, slug: null };

/**
 * @param {string} pathname
 * @param {Named[]} posts
 * @returns {Route}
 */
export function parse(pathname, posts) {
  const parts = pathname.split('/').filter(Boolean).map(decodeURIComponent);
  if (parts.length === 0 || (parts.length === 1 && parts[0] === 'about')) return HOME;
  const [first, slug, ...rest] = parts;
  const section = SECTIONS.find((s) => s === first);
  if (!section || rest.length) return { ...HOME, missing: true };
  if (slug === undefined) return { section, slug: null };
  if (!posts.some((post) => post.slug === slug)) return { ...HOME, missing: true };
  return { section, slug };
}

/** @param {Route} route */
export function pathOf({ section, slug }) {
  if (!section) return '/';
  return slug ? `/${section}/${encodeURIComponent(slug)}` : `/${section}`;
}

/**
 * @param {Route} route
 * @param {Named[]} posts
 */
export function titleOf(route, posts) {
  if (route.missing) return 'marco / not found';
  if (!route.section) return 'marco';
  if (!route.slug) return `marco / ${route.section}`;
  return `marco / ${posts.find((p) => p.slug === route.slug)?.title ?? route.slug}`;
}

/** @param {Named[]} posts */
export function allRoutes(posts) {
  /** @type {Route[]} */
  const routes = [HOME, ...SECTIONS.map((section) => ({ section, slug: null }))];
  for (const p of posts) routes.push({ section: 'log', slug: p.slug });
  return routes;
}

/**
 * @param {Route} route
 * @returns {Route}
 */
export const up = (route) => (route.slug ? { section: route.section, slug: null } : HOME);
