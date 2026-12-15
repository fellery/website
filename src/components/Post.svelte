<script>
  // One post: its date and title, then its page, written in Markdown with
  // whatever widgets it brings (src/posts/<slug>/index.svx). The router has
  // fetched the page before this shows (lib/router.svelte.js), so it is here.
  // Below, how the Markdown looks: the elements it writes are styled here,
  // in the post's column, and nowhere else.

  import { POSTS, loadedBody } from '../lib/posts.js';
  import { day } from '../lib/date.js';

  /** @type {{ slug: string }} */
  let { slug } = $props();

  const post = $derived(/** @type {import('../lib/posts.js').PostInfo} */ (POSTS.find((p) => p.slug === slug)));
  const Body = $derived(loadedBody(slug));
</script>

<article>
  <header>
    <time class="label muted" datetime={post.date}>{day(post.date)}</time>
    <h1>{post.title}</h1>
  </header>
  <div class="body">
    {#if Body}<Body />{/if}
  </div>
</article>

<style>
  /* Starts as far down as the blog list does, so going between them
     doesn't jump. */
  article {
    display: flex;
    flex-direction: column;
    padding-top: 14vh;
  }
  header {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-bottom: 56px;
  }
  h1 {
    color: var(--ink-strong);
    font-size: clamp(28px, 3.6vw, 44px);
    font-weight: 500;
    letter-spacing: -0.03em;
    line-height: 1.1;
  }

  /* The text set in from the left, under the title's end, as a column. */
  .body {
    max-width: 64ch;
    margin-left: 33%;
    font-size: 14px;
    line-height: 1.85;
  }
  .body > :global(* + *) {
    margin-top: 18px;
  }
  .body :global(h2) {
    margin-top: 48px;
    color: var(--ink-strong);
    font-size: 18px;
    font-weight: 500;
    letter-spacing: -0.01em;
    line-height: 1.3;
  }
  .body :global(h3) {
    margin-top: 32px;
    color: var(--ink-strong);
    font-size: 14px;
    font-weight: 700;
  }
  .body :global(strong) {
    color: var(--ink-strong);
    font-weight: 700;
  }
  /* Links in running text: underlined, so they read as links anywhere. */
  .body :global(a) {
    color: var(--ink-strong);
    text-decoration: underline;
    text-decoration-color: var(--line-strong);
    text-decoration-thickness: var(--stroke);
    text-underline-offset: 4px;
    transition: text-decoration-color 0.3s;
  }
  .body :global(a:hover),
  .body :global(a:focus-visible) {
    text-decoration-color: var(--ink-strong);
  }
  /* Code in the site's mono, here and in pre: not the browser's default. */
  .body :global(code) {
    padding: 1px 5px;
    font-family: inherit;
    background: var(--row-hover);
    color: var(--ink-strong);
    font-size: 0.92em;
  }
  .body :global(pre) {
    overflow-x: auto;
    font-family: inherit;
    padding: 16px 18px;
    border: var(--stroke) solid var(--line);
    font-size: 12.5px;
    line-height: 1.7;
  }
  .body :global(pre code) {
    padding: 0;
    background: none;
    font-size: inherit;
  }
  .body :global(blockquote) {
    margin-inline: 0;
    margin-bottom: 0;
    padding-left: 18px;
    border-left: var(--stroke) solid var(--line-strong);
    color: var(--muted);
  }
  .body :global(ul),
  .body :global(ol) {
    padding-left: 20px;
  }
  .body :global(li + li) {
    margin-top: 6px;
  }
  .body :global(hr) {
    margin: 40px 0;
    border: 0;
    border-top: var(--stroke) solid var(--line);
  }
  .body :global(img) {
    display: block;
    max-width: 100%;
    height: auto;
  }
  /* Math a little larger than the text: its face runs small beside the
     mono. A formula on its own line, centered, and scrolled if too wide. */
  .body :global(math) {
    font-size: 1.15em;
  }
  .body :global(math[display='block']) {
    overflow-x: auto;
    font-size: 1.5em;
  }
  /* Firefox paints a selected operator in its own system color and
     ignores ::selection there, so the = would turn teal. Leave operators
     out of the selection in Firefox alone. */
  @supports (-moz-appearance: none) {
    .body :global(math mo) {
      user-select: none;
    }
  }
  @media (max-width: 720px) {
    .body {
      margin-left: 0;
    }
  }
</style>
