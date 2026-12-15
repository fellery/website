import { listPosts, slugOf } from './posts-list.js';

/** @typedef {import('./posts-list.js').PostInfo} PostInfo */
/** @typedef {import('svelte').Component} Body */

const frontmatter = import.meta.glob('../posts/*/index.svx', { query: '?metadata', import: 'metadata', eager: true });
const documents = import.meta.glob('../posts/*/index.svx', { import: 'default' });

export const POSTS = listPosts(
  Object.entries(frontmatter).map(([path, metadata]) => [slugOf(path), metadata]),
  { drafts: import.meta.env.DEV },
);

/** @type {Map<string, Body>} */
const loaded = new Map();

/**
 * @param {string} slug
 * @returns {Promise<Body>}
 */
export async function load(slug) {
  const known = loaded.get(slug);
  if (known) return known;
  const doc = documents[`../posts/${slug}/index.svx`];
  if (!doc) throw new Error(`No post "${slug}".`);
  const body = /** @type {Body} */ (await doc());
  loaded.set(slug, body);
  return body;
}

/** @param {string} slug */
export const loadedBody = (slug) => loaded.get(slug);
