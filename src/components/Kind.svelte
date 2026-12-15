<script>
  /** @type {{ kind: import('../lib/posts-list.js').Kind }} */
  let { kind } = $props();

  const MARKS = { thought: '?', build: '!' };
</script>

<span class="mark" role="img" aria-label={kind}>
  {MARKS[kind]}
  <span class="tip label" aria-hidden="true">{kind}</span>
</span>

<style>
  .mark {
    position: relative;
    display: inline-flex;
    padding: 6px;
    margin: -6px;
    font-size: 10px;
    font-weight: 700;
    line-height: 1;
    cursor: default;
  }
  .tip {
    position: absolute;
    bottom: calc(100% + 2px);
    left: 50%;
    z-index: 2;
    padding: 4px 7px 4px 8px;
    background: var(--ink-strong);
    color: var(--bg);
    font-size: 10px;
    line-height: 1;
    white-space: nowrap;
    pointer-events: none;
    transform: translateX(-50%);
    visibility: hidden;
  }
  .mark:hover .tip,
  :global(a:focus-visible) .tip {
    visibility: visible;
  }
</style>
