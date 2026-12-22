<script>
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';

  /** @type {{ label: string, stops: string[], value: number, ontouch?: () => void }} */
  let { label, stops, value = $bindable(), ontouch } = $props();

  const last = $derived(stops.length - 1);
  const shown = new Tween(value, { duration: 180, easing: cubicOut });

  let mine = value;
  $effect(() => {
    if (value === mine) return;
    mine = value;
    shown.set(value, { duration: 600 });
  });

  const at = (/** @type {number} */ i) => `calc(7px + (100% - 14px) * ${i / (stops.length - 1)})`;

  /** @param {number} i */
  function go(i) {
    value = mine = Math.max(0, Math.min(last, i));
    shown.target = value;
  }

  /** @param {Event & { currentTarget: HTMLInputElement }} e */
  function slide(e) {
    const raw = Number(e.currentTarget.value);
    value = mine = Math.round(raw);
    shown.set(raw, { duration: 0 });
  }

  /** @param {KeyboardEvent} e */
  function key(e) {
    const to = { ArrowLeft: value - 1, ArrowDown: value - 1, ArrowRight: value + 1, ArrowUp: value + 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    ontouch?.();
    go(to);
  }
</script>

<div class="steps">
  <span class="label name">{label}</span>
  <div class="track">
    <span class="rail"></span>
    <span class="fill" style:width="calc((100% - 14px) * {shown.current / last})"></span>
    {#each stops as _, i (i)}
      <span class="tick" class:passed={i <= shown.current + 0.01} style:left={at(i)}></span>
    {/each}
    <input
      type="range"
      min={0}
      max={last}
      step="any"
      value={shown.current}
      oninput={slide}
      onchange={() => go(value)}
      onkeydown={key}
      onpointerdown={ontouch}
      aria-label={label}
      aria-valuetext={stops[value]}
    />
    {#each stops as stop, i (i)}
      <button
        type="button"
        class="stop"
        class:on={i === value}
        style:left={at(i)}
        tabindex="-1"
        onpointerdown={ontouch}
        onclick={() => go(i)}>{stop}</button
      >
    {/each}
  </div>
</div>

<style>
  .steps {
    display: grid;
    grid-template-columns: 10ch minmax(0, 1fr);
    align-items: start;
    gap: 16px;
  }
  .name {
    padding-top: 6px;
    color: var(--color);
  }
  .track {
    --rail: color-mix(in srgb, var(--ink-strong) 24%, var(--bg));
    position: relative;
    height: 48px;
    margin-inline: 3ch;
  }
  .rail,
  .fill {
    position: absolute;
    top: 13px;
    left: 7px;
    height: 2px;
  }
  .rail {
    right: 7px;
    background: var(--rail);
  }
  .fill {
    background: var(--color);
  }
  .tick {
    position: absolute;
    top: 14px;
    width: 6px;
    height: 6px;
    background: var(--rail);
    transform: translate(-50%, -50%);
  }
  .tick.passed {
    background: var(--color);
  }
  input {
    position: absolute;
    inset: 0 0 auto;
    width: 100%;
    height: 28px;
    margin: 0;
    background: none;
    cursor: pointer;
    appearance: none;
  }
  input::-webkit-slider-runnable-track {
    height: 28px;
    background: none;
  }
  input::-moz-range-track {
    background: none;
  }
  input::-webkit-slider-thumb {
    width: 14px;
    height: 14px;
    margin-top: 7px;
    border: 0;
    background: var(--color);
    appearance: none;
  }
  input::-moz-range-thumb {
    width: 14px;
    height: 14px;
    border: 0;
    border-radius: 0;
    background: var(--color);
  }
  input:focus-visible {
    outline: none;
  }
  input:focus-visible::-webkit-slider-thumb {
    outline: var(--stroke) solid var(--ink-strong);
    outline-offset: 3px;
  }
  input:focus-visible::-moz-range-thumb {
    outline: var(--stroke) solid var(--ink-strong);
    outline-offset: 3px;
  }
  .stop {
    position: absolute;
    top: 30px;
    padding: 2px 4px;
    border: 0;
    background: none;
    color: var(--muted);
    font: inherit;
    font-size: 12px;
    white-space: nowrap;
    cursor: pointer;
    transform: translateX(-50%);
    transition: color 0.2s;
  }
  .stop:hover {
    color: var(--ink-strong);
  }
  .stop.on {
    color: var(--color);
  }
</style>
