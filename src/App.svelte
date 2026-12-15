<script>
  import { HOME, up } from './lib/route.js';
  import { go, onLinkClick, router } from './lib/router.svelte.js';
  import { trace } from './lib/trace.js';
  import Home from './components/Home.svelte';
  import NotFound from './components/NotFound.svelte';
  import Post from './components/Post.svelte';
  import Posts from './components/Posts.svelte';
  import ThemeToggle from './components/ThemeToggle.svelte';

  const route = $derived(router.route);

  const PAGES = [
    { section: null, name: 'Me' },
    { section: /** @type {const} */ ('log'), name: 'Log' },
  ];

  /** @param {{ section: string | null }} page */
  const here = (page) => !route.missing && route.section === page.section;

  /** @param {KeyboardEvent} e */
  function onKey(e) {
    if (e.key !== 'Escape' || e.repeat || e.defaultPrevented) return;
    go(route.missing ? HOME : up(route));
  }

  /** @type {HTMLElement} */
  let main;
  let first = true;
  $effect(() => {
    void route;
    scrollTo({ top: 0 });
    if (first) first = false;
    else if (document.activeElement === document.body || main.contains(document.activeElement))
      main.focus({ preventScroll: true });
  });
</script>

<svelte:window onkeydown={onKey} />
<svelte:document onclick={onLinkClick} />

<div class="page">
  <header class="bar">
    <ThemeToggle />
    <nav aria-label="Pages" use:trace>
      {#each PAGES as page (page.name)}
        <a
          class="label quiet"
          href="/{page.section ?? ''}"
          class:on={here(page)}
          aria-current={here(page) && !route.slug ? 'page' : undefined}>{page.name}</a
        >
      {/each}
    </nav>
  </header>

  <main bind:this={main} tabindex="-1" class:home={!route.section || route.missing}>
    {#if route.missing}
      <NotFound />
    {:else if !route.section}
      <Home />
    {:else if route.slug}
      <Post slug={route.slug} />
    {:else}
      <Posts />
    {/if}
  </main>
</div>

<style>
  .page {
    display: flex;
    flex-direction: column;
    width: min(var(--page), 100% - 96px);
    min-height: 100dvh;
    margin: 0 auto;
  }
  main {
    display: flex;
    flex: 1;
    flex-direction: column;
    padding-bottom: 120px;
    outline: none;
  }
  main.home {
    padding-bottom: 96px;
  }

  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 96px;
  }
  .bar a.on {
    color: var(--ink-strong);
  }
  nav {
    display: flex;
    gap: 32px;
  }
  @media (max-width: 720px) {
    .page {
      width: calc(100% - 40px);
    }
    main.home {
      padding-bottom: 72px;
    }
    .bar {
      height: 72px;
    }
  }
</style>
