// One view transition at a time, of a named kind that app.css animates: the
// theme spreading over the page, or the page sliding forward or back.
//
// They never overlap: a browser cuts one short when the next starts, and
// what it shows in between differs from one to another. So a change asked
// for while one is showing (by a key; the pointer is off then, app.css)
// waits for it to end, and only the last one asked for is run. One of
// another kind that it overtakes is not lost: it happens at once, unseen
// under the one showing.

/** @typedef {'theme' | 'forward' | 'back'} Kind */
/** @typedef {{ kind: Kind, update: () => Promise<void>, before?: () => void }} Change */

/** @type {ViewTransition | null} */
let running = null;
/** @type {Change | null} */
let waiting = null;

/**
 * Runs `update` as a view transition of `kind`, or after the one showing.
 * `before` runs just before it starts, to set what app.css needs for it.
 * @param {Kind} kind @param {() => Promise<void>} update @param {() => void} [before]
 */
export function shift(kind, update, before) {
  if (!running) start({ kind, update, before });
  else {
    if (waiting && (waiting.kind === 'theme') !== (kind === 'theme')) void waiting.update();
    waiting = { kind, update, before };
  }
}

/** @param {Change} change */
function start({ kind, update, before }) {
  const root = document.documentElement;
  before?.();
  // The pointer is off while it shows, which would end the hover on what
  // was just clicked and play it back; what is hovered stays held instead,
  // and styles treat [data-held] as :hover.
  const held = [...document.querySelectorAll(':hover')];
  for (const el of held) el.setAttribute('data-held', '');
  root.dataset.shift = kind;
  running = document.startViewTransition(update);
  running.finished.finally(() => {
    for (const el of held) el.removeAttribute('data-held');
    running = null;
    delete root.dataset.shift;
    const next = waiting;
    waiting = null;
    if (next) start(next);
  });
}

/** Whether the browser can show view transitions at all. */
export const canShift = () => 'startViewTransition' in document;
