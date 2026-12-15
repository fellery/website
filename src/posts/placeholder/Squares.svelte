<script>
  // The placeholder post's widget: a slider and as many squares as it says.
  import Slider from '../../components/post/Slider.svelte';

  let count = $state(6);
</script>

<div class="squares" aria-hidden="true">
  {#each { length: count } as _, i (i)}
    <span></span>
  {/each}
</div>
<Slider label="Count" min={1} max={12} bind:value={count} />

<style>
  .squares {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    min-height: 16px;
    margin-bottom: 20px;
  }
  span {
    width: 16px;
    height: 16px;
    background: var(--ink-strong);
  }
</style>
