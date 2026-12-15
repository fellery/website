// The blog's posts, found where they are written: a folder each in
// src/posts, its words in index.svx (src/posts/README.md says how to write
// one). The list reads only their frontmatter; a post's page, words and
// widgets, is its own script, fetched when it is first shown, so the site
// grows no heavier as posts are added.

import { listPosts, slugOf } from './posts-list.js';

/** @typedef {import('./posts-list.js').PostInfo} PostInfo */
/** @typedef {import('svelte').Component} Body */

const frontmatter = import.meta.glob('../posts/*/index.svx', { query: '?metadata', import: 'metadata', eager: true });
const documents = import.meta.glob('../posts/*/index.svx', { import: 'default' });

/** Newest first. Drafts show while writing (`npm run dev`), never on the
    site. */
export const POSTS = listPosts(
  Object.entries(frontmatter).map(([path, metadata]) => [slugOf(path), metadata]),
  { drafts: import.meta.env.DEV },
);

/** @type {Map<string, Body>} */
const loaded = new Map();

/** Fetches a post's page, once. @param {string} slug @returns {Promise<Body>} */
export async function load(slug) {
  const known = loaded.get(slug);
  if (known) return known;
  const doc = documents[`../posts/${slug}/index.svx`];
  if (!doc) throw new Error(`No post "${slug}".`);
  const body = /** @type {Body} */ (await doc());
  loaded.set(slug, body);
  return body;
}

/** A post's page, if it has been fetched. @param {string} slug */
export const loadedBody = (slug) => loaded.get(slug);
