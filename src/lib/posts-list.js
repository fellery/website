// The blog's posts as a list, from what each post's frontmatter says. Plain
// code with no imports, so the site (lib/posts.js) and the build
// (vite.config.js), which find the posts each their own way, make the same
// list from them.

/**
 * @typedef {object} PostInfo
 * @property {string} slug Its folder's name, and its address: `/blog/<slug>`.
 * @property {string} title
 * @property {string} date `YYYY-MM-DD`.
 * @property {string} [summary] A line for the list, if it wants one.
 */

/**
 * Checks each post's frontmatter, leaves out drafts unless asked to keep
 * them, and puts the newest first. A post missing its title or date, or with
 * a date not written as `YYYY-MM-DD`, stops the build with its name.
 * @param {[slug: string, metadata: unknown][]} found
 * @param {{ drafts: boolean }} options
 * @returns {PostInfo[]}
 */
export function listPosts(found, { drafts }) {
  /** @type {PostInfo[]} */
  const posts = [];
  for (const [slug, metadata] of found) {
    const m = /** @type {Record<string, unknown>} */ (metadata ?? {});
    if (typeof m.title !== 'string' || !m.title) throw new Error(`Post "${slug}" needs a title in its frontmatter.`);
    if (typeof m.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(m.date))
      throw new Error(`Post "${slug}" needs a date in its frontmatter, as YYYY-MM-DD.`);
    if (m.draft === true && !drafts) continue;
    posts.push({
      slug,
      title: m.title,
      date: m.date,
      ...(typeof m.summary === 'string' ? { summary: m.summary } : {}),
    });
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

/** A post's slug from the path of its document: `../posts/<slug>/index.svx`.
    @param {string} path */
export const slugOf = (path) => /** @type {string} */ (path.split('/').at(-2));
