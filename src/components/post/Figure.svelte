<script>
  // A figure in a post: a widget, a picture or a diagram in a hairline
  // frame, with a caption under it.
  //
  //   <Figure caption="What the slider changes.">
  //     <Squares />
  //   </Figure>

  /** @type {{ caption?: string, children: import('svelte').Snippet }} */
  let { caption, children } = $props();
</script>

<figure>
  <div class="frame">{@render children()}</div>
  {#if caption}<figcaption>{caption}</figcaption>{/if}
</figure>

<style>
  figure {
    margin: 32px 0;
  }
  .frame {
    padding: 20px;
    border: var(--stroke) solid var(--line);
  }
  figcaption {
    margin-top: 10px;
    color: var(--muted);
    font-size: 12px;
    line-height: 1.6;
  }
</style>
