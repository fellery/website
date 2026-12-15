// Addresses, both ways: the path to what it shows, and back. No DOM, and the
// posts are given, not imported, so the build uses it as well, with the posts
// it finds itself (vite.config.js).

import { SECTIONS } from './content.js';

/**
 * What an address shows. `section` null is home; `slug` names one post
 * within its section; `missing` is an address that names nothing.
 * @typedef {{ section: import('./content.js').Section | null, slug: string | null, missing?: true }} Route
 */

/** What routing needs to know of a post. @typedef {{ slug: string, title: string }} Named */

/** @type {Route} */
export const HOME = { section: null, slug: null };

/** @param {string} pathname @param {Named[]} posts @returns {Route} */
export function parse(pathname, posts) {
  const parts = pathname.split('/').filter(Boolean).map(decodeURIComponent);
  // Home is the about page; /about is kept for links to the old site.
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

/** The tab's title: `marco`, `marco / blog`, `marco / <post title>`.
    @param {Route} route @param {Named[]} posts */
export function titleOf(route, posts) {
  if (route.missing) return 'marco / not found';
  if (!route.section) return 'marco';
  if (!route.slug) return `marco / ${route.section}`;
  return `marco / ${posts.find((p) => p.slug === route.slug)?.title ?? route.slug}`;
}

/** Every address there is, for the build to write a page at each.
    @param {Named[]} posts */
export function allRoutes(posts) {
  /** @type {Route[]} */
  const routes = [HOME, ...SECTIONS.map((section) => ({ section, slug: null }))];
  for (const p of posts) routes.push({ section: 'blog', slug: p.slug });
  return routes;
}

/** Where Escape goes: from an item to its list, from a section home.
    @param {Route} route @returns {Route} */
export const up = (route) => (route.slug ? { section: route.section, slug: null } : HOME);
