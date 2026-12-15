<script>
  /** @type {{ to: 'out' | 'on' }} */
  let { to } = $props();

  const PATHS = {
    out: 'M3 9 9 3M4.5 3H9v4.5',
    on: 'M2 6h8M7 3l3 3-3 3',
  };
</script>

<svg viewBox="0 0 12 12" aria-hidden="true"><path d={PATHS[to]} /></svg>

<style>
  svg {
    width: 0.9em;
    height: 0.9em;
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.4;
    stroke-linecap: square;
    vertical-align: -0.1em;
  }
</style>
