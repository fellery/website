export const KINDS = /** @type {const} */ (['thought', 'build']);

/** @typedef {(typeof KINDS)[number]} Kind */

/**
 * @typedef {object} PostInfo
 * @property {string} slug
 * @property {string} title
 * @property {string} date
 * @property {Kind} kind
 * @property {string} [summary]
 */

/**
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
    const kind = KINDS.find((k) => k === m.kind);
    if (!kind) throw new Error(`Post "${slug}" needs a kind in its frontmatter: ${KINDS.join(' or ')}.`);
    if (m.draft === true && !drafts) continue;
    posts.push({
      slug,
      title: m.title,
      date: m.date,
      kind,
      ...(typeof m.summary === 'string' ? { summary: m.summary } : {}),
    });
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

/** @param {string} path */
export const slugOf = (path) => /** @type {string} */ (path.split('/').at(-2));
