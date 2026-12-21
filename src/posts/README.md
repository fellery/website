# Writing a post

Each post is a folder here. The folder's name is the post's address:
`src/posts/start-here/` is `/log/start-here`. Nothing else needs
changing: the log list, the post's page and the build all find posts here.

```
src/posts/start-here/
  index.svx         the post
  Chart.svelte      a widget only this post uses
  diagram.png       a picture it shows
```

## The post

`index.svx` is Markdown with Svelte in it ([mdsvex](https://mdsvex.com)). It
starts with its frontmatter:

```md
---
title: start here
date: 2026-12-14
kind: thought
hook: what's the point of this
draft: true
---
```

`title`, `date` (as `YYYY-MM-DD`) and `kind` are needed; the build stops and
names the post if one is missing. `kind` is `thought` for an entry that thinks
something through, or `build` for one about making something; the log marks
each with `?` or `!` after its title. Hovering the mark shows the `hook`, a
line in your own voice for what the post is about. It's optional; without it
the mark says "thinking out loud" or "something I made". A post with `draft: true` shows while writing
(`npm run dev`) and is left out of the site entirely, words and widgets.
Delete the line, or set it to `false`, to publish.

## Markdown, as mdsvex reads it

Mostly as usual, with two differences worth knowing:

- `*this*` is **bold** and `_this_` is _italic_.
- Inline math is `` $`x^2`$ ``, with backticks inside the dollars.

```md
## A heading

A paragraph with a [link](https://example.com), some `code`, and $`r = \sqrt{c}`$.

> A quote.

- A list
- of things

![A picture, imported and hashed by the build](./diagram.png)
```

A block of math is a fence:

````md
```math
r = \frac{s}{2}\sqrt{c}
```
````

A post with math imports its styles once, in its script (below):
`import 'temml/dist/Temml-Local.css';`. Posts without math don't pay for them.

## Widgets

Anything interactive is a Svelte component. One only this post uses goes in its
folder; one several posts use goes in `src/components/post/`. Import them in a
script at the top of the post and use them like HTML:

```svelte
<script>
  import Figure from '../../components/post/Figure.svelte';
  import Chart from './Chart.svelte';
</script>

<Figure caption="What the slider changes.">
  <Chart />
</Figure>
```

Ready to use, from `src/components/post/`:

- `Figure`: a hairline frame with a caption under it.
- `Slider`: a labelled number to drag, `<Slider label="Cell" min={4} max={24} unit="px" bind:value={cell} />`.

Widgets are Svelte 5 with runes, like the rest of the site. Draw in the theme's
colors (`var(--ink-strong)`, `var(--muted)`, `var(--line)`; `app.css` has the
rest). A canvas doesn't follow those by itself: read them when drawing, and draw
again when the theme changes (`data-theme` on `<html>`).

Each post is its own script, fetched when it is opened, so a heavy widget
costs only the visit to its post.

## Checking

`npm run dev` shows drafts. `npm run check`, `npm test` and `npm run build`
should all pass before pushing; the deploy runs the same three.
