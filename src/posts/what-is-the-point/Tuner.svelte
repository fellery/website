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

  const sentence = $derived(sentences[p]?.[c] ?? '');
  const parts = $derived(sentence.split(/\[([^\]]*)\]/));
</script>

<div class="tuner">
  <div class="controls">
    <div style:--color="var(--precision)"><Steps label="Precision" stops={precision} bind:value={p} /></div>
    <div style:--color="var(--concision)"><Steps label="Concision" stops={concision} bind:value={c} /></div>
  </div>
  <div class="stack">
    {#each sentences.flat() as other, i (i)}
      <p class="ghost" aria-hidden="true">{other.replace(/[[\]]/g, '')}</p>
    {/each}
    <p aria-live="polite">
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
