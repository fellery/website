<script>
  // Home: the bio and the name, side by side in one small block at the
  // middle of the window, and nothing else.

  import { CONTACTS } from '../lib/content.js';
  import { trace } from '../lib/trace.js';
  import Arrow from './Arrow.svelte';
</script>

<div class="center">
  <div class="intro">
    <section class="bio">
      <p class="lede" use:trace={{ gap: 1, prose: true }}>
        I'm a full stack engineer at <a
          class="inline"
          href="https://www.guidewire.com/"
          target="_blank"
          rel="noopener">Guidewire</a
        >, working on agentic document ingestion. I studied Computer Science at UMass Amherst, class of 2026.
      </p>
      <p use:trace={{ gap: 1, prose: true }}>
        On the side I run <a class="inline" href="https://finalsboard.com" target="_blank" rel="noopener"
          >finalsboard.com</a
        >, a leaderboard for <a
          class="inline"
          href="https://www.reachthefinals.com/"
          target="_blank"
          rel="noopener">THE FINALS</a
        >, and I'm tinkering with building a YouTube channel.
      </p>
      <p>Otherwise I'm outside hiking, trail running or climbing, pushing each as hard as I can.
      </p>
      <ul class="contacts" use:trace>
        {#each CONTACTS as c (c.href)}
          <li><a class="label quiet" href={c.href} target="_blank" rel="noopener">{c.label} <Arrow to="out" /></a></li>
        {/each}
      </ul>
    </section>
    <h1>Marco<br />Todorov</h1>
  </div>
</div>

<style>
  /* All the room the page leaves, with the block centered in it. */
  .center {
    display: grid;
    flex: 1;
    place-items: center;
  }

  .intro {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
    gap: 48px;
    width: min(560px, 100%);
  }

  .bio {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .lede {
    color: var(--ink-strong);
  }
  p {
    line-height: 1.7;
    /* No word left alone on a last line. */
    text-wrap: pretty;
  }
  /* A link inside the text: as bright as the lede, and on one line so its
     underline has one place to sit. */
  .inline {
    color: var(--ink-strong);
    white-space: nowrap;
  }
  .contacts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 24px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
  }

  h1 {
    color: var(--ink-strong);
    font-size: 32px;
    font-weight: 500;
    letter-spacing: -0.03em;
    line-height: 1.05;
    text-align: right;
  }

  @media (max-width: 560px) {
    .intro {
      grid-template-columns: minmax(0, 1fr);
      gap: 24px;
    }
    h1 {
      order: -1;
      text-align: left;
    }
  }
</style>
