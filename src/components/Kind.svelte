<script>
  /** @type {{ kind: import('../lib/posts-list.js').Kind, hook?: string }} */
  let { kind, hook } = $props();

  const MARKS = { thought: '?', build: '!' };
  const HOOKS = { thought: 'thinking out loud', build: 'something I made' };
  const tip = $derived(hook ?? HOOKS[kind]);
</script>

<span class="mark" role="img" aria-label="{kind}: {tip}">
  {MARKS[kind]}
  <span class="tip" aria-hidden="true">{tip}</span>
</span>

<style>
  .mark {
    position: relative;
    display: inline-flex;
    padding: 6px;
    margin: -6px;
    cursor: default;
  }
  .tip {
    position: absolute;
    bottom: calc(100% + 2px);
    right: 0;
    z-index: 2;
    padding: 5px 8px;
    background: var(--ink-strong);
    color: var(--bg);
    font-size: 11px;
    line-height: 1;
    white-space: nowrap;
    pointer-events: none;
    visibility: hidden;
  }
  .mark:hover .tip,
  :global(a:focus-visible) .tip {
    visibility: visible;
  }
</style>
