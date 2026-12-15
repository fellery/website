import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';
import { compile } from 'mdsvex/compile';
import { listPosts } from './src/lib/posts-list.js';
import { HOME, allRoutes, pathOf, titleOf } from './src/lib/route.js';

const POSTS_DIR = 'src/posts';

/** @param {string} file */
const metadataOf = async (file) => compile(await readFile(file, 'utf8'), { filename: file }).metadata;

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

/** @returns {import('vite').Plugin} */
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
            attrs: { rel: 'preload', href: `/${name}`, as: 'font', type: 'font/woff2', crossorigin: '' },
          })),
    },
  };
}

/** @returns {import('vite').Plugin} */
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

/** @returns {import('vite').Plugin} */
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
      await mkdir(join(dir, 'about'), { recursive: true });
      await writeFile(join(dir, 'about', 'index.html'), titled(titleOf(HOME, posts)));
      await writeFile(join(dir, '404.html'), titled(titleOf({ ...HOME, missing: true }, posts)));
    },
  };
}

export default defineConfig({
  plugins: [
    drafts(),
    mdsvex({ extensions: ['.svx'], highlight: false }),
    svelte({
      extensions: ['.svelte', '.svx'],
      compilerOptions: { runes: true },
    }),
    preloadFonts(),
    pages(),
  ],
  build: {
    assetsInlineLimit: 0,
    modulePreload: { polyfill: false },
  },
});
