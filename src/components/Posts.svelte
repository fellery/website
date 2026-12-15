<script>
  // The posts as a table, newest first: a row each, the whole row a link.
  // Until there are any, a note saying so.

  import { POSTS } from '../lib/posts.js';
  import { day } from '../lib/date.js';
  import Arrow from './Arrow.svelte';
</script>

{#if !POSTS.length}
  <section class="note">
    <p class="label muted">Blog</p>
    <p>nothing here... yet</p>
  </section>
{:else}
  <section class="list">
    <h2 class="head label">
      <span>Blog</span>
      <span class="faint">{String(POSTS.length).padStart(2, '0')}</span>
    </h2>
    <ol class="rows">
      {#each POSTS as p (p.slug)}
        <li>
          <a href="/blog/{p.slug}">
            <time datetime={p.date}>{day(p.date)}</time>
            <span class="name">{p.title}</span>
            <span class="go"><Arrow to="on" /></span>
          </a>
        </li>
      {/each}
    </ol>
  </section>
{/if}

<style>
  .list {
    padding-top: 14vh;
  }
  .head {
    display: flex;
    justify-content: space-between;
    padding: 0 8px 16px;
    color: var(--muted);
  }
  .faint {
    color: var(--faint);
  }
  .rows {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    border-top: var(--stroke) solid var(--line);
  }
  li:last-child {
    border-bottom: var(--stroke) solid var(--line);
  }
  a {
    display: grid;
    grid-template-columns: 120px minmax(0, 1fr) 16px;
    align-items: center;
    gap: 16px;
    height: 56px;
    padding: 0 8px;
  }
  a:global([data-held]),
  a:hover,
  a:focus-visible {
    background: var(--row-hover);
  }
  /* The focus ring inside the row's edges. */
  a:focus-visible {
    outline-offset: -1px;
  }
  time,
  .go {
    color: var(--muted);
  }
  .go {
    display: flex;
  }
  .name {
    overflow: hidden;
    color: var(--ink-strong);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  a:global([data-held]) .go,
  a:hover .go,
  a:focus-visible .go {
    color: var(--ink-strong);
  }
  @media (max-width: 720px) {
    a {
      grid-template-columns: 96px minmax(0, 1fr) 16px;
    }
  }
</style>
