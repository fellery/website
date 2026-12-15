/** @typedef {'theme' | 'forward' | 'back'} Kind */
/** @typedef {{ kind: Kind, update: () => Promise<void>, before?: () => void }} Change */

/** @type {ViewTransition | null} */
let running = null;
/** @type {Change | null} */
let waiting = null;

/**
 * @param {Kind} kind
 * @param {() => Promise<void>} update
 * @param {() => void} [before]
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

export const canShift = () => 'startViewTransition' in document;
