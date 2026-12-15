import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';
import { compile } from 'mdsvex/compile';
import { listPosts } from './src/lib/posts-list.js';
import { HOME, allRoutes, pathOf, titleOf } from './src/lib/route.js';

/** Where the posts are written, a folder each (src/posts/README.md). */
const POSTS_DIR = 'src/posts';

/** A post's frontmatter. @param {string} file */
const metadataOf = async (file) => compile(await readFile(file, 'utf8'), { filename: file }).metadata;

/** The posts the site shows, drafts left out, from their frontmatter: what
    lib/posts.js finds in the browser, found here from the files. */
async function readPosts() {
  /** @type {[string, unknown][]} */
  const found = [];
  for (const entry of await readdir(POSTS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const file = join(POSTS_DIR, entry.name, 'index.svx');
    const metadata = await metadataOf(file).catch(() => null);
    if (metadata !== null) found.push([entry.name, metadata]);
  }
  return listPosts(found, { drafts: false });
}

/**
 * Preloads the three weights the site draws with, so they download with the
 * script rather than after the styles, and the first paint is not in a
 * fallback face that then swaps. 500 is only Home's and a post's heading,
 * but a visit that starts elsewhere usually goes there next. A plugin
 * because the built fonts' names carry content hashes.
 * @returns {import('vite').Plugin}
 */
function preloadFonts() {
  const CRITICAL = /^assets\/martian-mono-latin-(400|500|700)-normal-[\w-]+\.woff2$/;
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (_html, ctx) =>
        Object.keys(ctx.bundle ?? {})
          .filter((name) => CRITICAL.test(name))
          .map((name) => ({
            tag: 'link',
            injectTo: 'head',
            // Fonts are always fetched in CORS mode; a preload without
            // `crossorigin` would not be reused, and the font fetched twice.
            attrs: { rel: 'preload', href: `/${name}`, as: 'font', type: 'font/woff2', crossorigin: '' },
          })),
    },
  };
}

/**
 * Leaves drafts out of the site's scripts: lib/posts.js finds every post,
 * drafts too, so in the build a draft's document is read as empty. Nothing
 * in it, nor what its widgets need, is shipped. Its frontmatter, read apart
 * (an import with a query), still says it is a draft, so it is not listed.
 * @returns {import('vite').Plugin}
 */
function drafts() {
  return {
    name: 'drafts',
    apply: 'build',
    enforce: 'pre',
    async load(id) {
      if (id.includes('?') || !/[\\/]posts[\\/][^\\/]+[\\/]index\.svx$/.test(id)) return;
      const metadata = await metadataOf(id);
      if (metadata?.draft === true) return '';
    },
  };
}

/**
 * Writes the page at every address the site has (`/blog/index.html`, a
 * post's `/blog/<slug>/index.html` and so on), titled for it, so a shared link or a reload is answered by the
 * host as a page, not a 404. `404.html` answers the rest; GitHub Pages
 * serves it for any address it has no file for.
 * @returns {import('vite').Plugin}
 */
function pages() {
  return {
    name: 'pages',
    apply: 'build',
    async writeBundle({ dir = 'dist' }) {
      const html = await readFile(join(dir, 'index.html'), 'utf8');
      /** @param {string} title */
      const titled = (title) =>
        html.replace(/<title>.*?<\/title>/, () => `<title>${title.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</title>`);
      const posts = await readPosts();
      const routes = allRoutes(posts).filter((r) => r.section);
      await Promise.all(
        routes.map(async (route) => {
          const file = join(dir, pathOf(route), 'index.html');
          await mkdir(dirname(file), { recursive: true });
          await writeFile(file, titled(titleOf(route, posts)));
        }),
      );
      // Links to the old site's about page, which is home now (parse() in
      // route.js reads /about as home).
      await mkdir(join(dir, 'about'), { recursive: true });
      await writeFile(join(dir, 'about', 'index.html'), titled(titleOf(HOME, posts)));
      await writeFile(join(dir, '404.html'), titled(titleOf({ ...HOME, missing: true }, posts)));
    },
  };
}

export default defineConfig({
  plugins: [
    // Posts in Markdown, with Svelte in them. Code is left plain, in the
    // site's one face; a math fence is typeset, and a post that has one
    // imports temml's styles itself (src/posts/README.md).
    drafts(),
    mdsvex({ extensions: ['.svx'], highlight: false }),
    svelte({
      extensions: ['.svelte', '.svx'],
      // Every component in runes mode, posts too, which would otherwise be
      // compiled the old way and bring Svelte's compatibility layer to every
      // visit.
      compilerOptions: { runes: true },
    }),
    preloadFonts(),
    pages(),
  ],
  build: {
    // Fonts and pictures as their own files, cached apart from the script.
    assetsInlineLimit: 0,
    // Each post is a script of its own, fetched when it is shown (lib/posts.js).
    // They are fetched by the router, not preloaded by the page, so the
    // polyfill for preloading has nothing to do.
    modulePreload: { polyfill: false },
  },
});
