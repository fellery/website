<script>
  import { fade } from 'svelte/transition';
  import Steps from './Steps.svelte';

  /**
   * sentences has one row per precision stop, lowest first; each row holds one
   * sentence per concision stop, lowest first. [Brackets] mark the facts, which
   * precision changes; the words around them are what concision changes.
   * @type {{ precision: string[], concision: string[], sentences: string[][] }}
   */
  let { precision, concision, sentences } = $props();

  let p = $state(0);
  let c = $state(0);
  let idle = $state(true);

  /** A walk around the edge of the grid, moving one slider at a time. */
  const walk = $derived.by(() => {
    const P = sentences.length - 1;
    const C = (sentences[0]?.length ?? 1) - 1;
    /** @type {[number, number][]} */
    const steps = [];
    for (let i = 1; i <= C; i++) steps.push([0, i]);
    for (let i = 1; i <= P; i++) steps.push([i, C]);
    for (let i = C - 1; i >= 0; i--) steps.push([P, i]);
    for (let i = P - 1; i >= 0; i--) steps.push([i, 0]);
    return steps;
  });

  /** @type {import('svelte/attachments').Attachment<HTMLElement>} */
  function wander(node) {
    if (!idle || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let step = 0;
    /** @type {ReturnType<typeof setInterval> | undefined} */
    let timer;
    const seen = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (!entry?.isIntersecting) return;
      timer = setInterval(() => {
        [p, c] = /** @type {[number, number]} */ (walk[step++ % walk.length]);
      }, 4000);
    });
    seen.observe(node);
    return () => {
      clearInterval(timer);
      seen.disconnect();
    };
  }

  const stop = () => (idle = false);

  const sentence = $derived(sentences[p]?.[c] ?? '');
  const parts = $derived(sentence.split(/\[([^\]]*)\]/));
</script>

<div class="tuner" {@attach idle && wander}>
  <div class="controls">
    <div style:--color="var(--precision)"><Steps label="Precision" stops={precision} bind:value={p} ontouch={stop} /></div>
    <div style:--color="var(--concision)"><Steps label="Concision" stops={concision} bind:value={c} ontouch={stop} /></div>
  </div>
  <div class="stack">
    {#each sentences.flat() as other, i (i)}
      <p class="ghost" aria-hidden="true">{other.replace(/[[\]]/g, '')}</p>
    {/each}
    <p aria-live={idle ? 'off' : 'polite'}>
      {#key sentence}<span in:fade={{ duration: 200 }}
          >{#each parts as part, i (i)}<span class={i % 2 ? 'fact' : 'words'}>{part}</span>{/each}</span
        >{/key}
    </p>
  </div>
</div>

<style>
  .tuner {
    --precision: #e3b56b;
    --concision: #8db4ec;
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding-block: 24px;
  }
  :global(:root[data-theme='light']) .tuner {
    --precision: #9a5c0c;
    --concision: #2a5ca0;
  }
  .controls {
    display: grid;
    gap: 8px;
  }
  .stack {
    display: grid;
  }
  .stack > * {
    grid-area: 1 / 1;
  }
  .ghost {
    visibility: hidden;
  }
  .fact {
    color: var(--precision);
  }
  .words {
    color: var(--concision);
  }
</style>
