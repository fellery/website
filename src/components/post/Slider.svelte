<script>
  // A number to drag, for a post's widgets: its name, a hairline track with
  // a square handle, and the value as it stands.
  //
  //   <Slider label="Cell" min={4} max={16} unit="px" bind:value={cell} />

  /** @type {{ label: string, value: number, min: number, max: number, step?: number, unit?: string }} */
  let { label, value = $bindable(), min, max, step = 1, unit = '' } = $props();
</script>

<label>
  <span class="label muted">{label}</span>
  <input type="range" {min} {max} {step} bind:value />
  <output>{value}{unit}</output>
</label>

<style>
  label {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) 5ch;
    align-items: center;
    gap: 14px;
  }
  output {
    color: var(--ink-strong);
    font-size: 12px;
    text-align: right;
  }
  input {
    width: 100%;
    height: 20px;
    margin: 0;
    background: none;
    cursor: pointer;
    appearance: none;
  }
  input::-webkit-slider-runnable-track {
    height: var(--stroke);
    background: var(--line-strong);
  }
  input::-moz-range-track {
    height: var(--stroke);
    background: var(--line-strong);
  }
  input::-webkit-slider-thumb {
    width: 10px;
    height: 10px;
    margin-top: -4.5px;
    border: 0;
    background: var(--ink-strong);
    appearance: none;
  }
  input::-moz-range-thumb {
    width: 10px;
    height: 10px;
    border: 0;
    border-radius: 0;
    background: var(--ink-strong);
  }
  input:focus-visible {
    outline-offset: 4px;
  }
</style>
