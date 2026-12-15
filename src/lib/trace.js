// One underline for a group of links, that moves to whichever is pointed
// at. Coming on, it draws in from the side of the link nearer its row's end,
// as if from there; moving to another link it slides there, the end on the
// side it is going a little ahead of the other, so it stretches and settles;
// leaving the links, it draws away the way it came. Keyboard focus moves it
// the same way.
//
// Each end has a spring that starts from rest and settles without going
// past, so nothing jumps to speed or snaps into place.

/** How far below a link's box the line sits, by default. A link in running
    text asks for less, so the line stays clear of the next line. */
const GAP = 3;
/** How long the pointer can be between links before the line goes, so
    crossing the space from one to the next keeps it. */
const LINGER = 90;
/** How quickly the ends move, in radians a second: the leading end a
    little quicker than the trailing one. */
const LEAD = 22;
const TRAIL = 15;

/** A spring on one number: critically damped, so it starts from rest and
    settles without going past. */
class Spring {
  value = 0;
  velocity = 0;
  goal = 0;
  rate = TRAIL;
  /** @param {number} v */
  set(v) {
    this.value = this.goal = v;
    this.velocity = 0;
  }
  /** @param {number} dt seconds */
  step(dt) {
    const w = this.rate;
    this.velocity += (w * w * (this.goal - this.value) - 2 * w * this.velocity) * dt;
    this.value += this.velocity * dt;
  }
  get settled() {
    return Math.abs(this.goal - this.value) < 0.05 && Math.abs(this.velocity) < 0.5;
  }
}

/** Whether a link is nearer the right end of its row than the left.
    @param {DOMRect} link @param {{ left: number, right: number }} row */
const nearRight = (link, row) => link.left + link.width / 2 > (row.left + row.right) / 2;

/**
 * @param {HTMLElement} group
 * @param {{ items?: string, gap?: number, prose?: boolean }} [options] what
 *   in the group gets the line; how far below each it sits; and whether the
 *   links sit in running text. There the line does not slide over the words
 *   between them: it is drawn afresh under each, left to right as one reads,
 *   and leaves the same way.
 * @returns {{ destroy(): void }}
 */
export function trace(group, { items = 'a, button', gap = GAP, prose = false } = {}) {
  const line = document.createElement('div');
  line.className = 'trace';
  line.setAttribute('aria-hidden', 'true');
  group.append(line);
  // The line is placed from the group's corner, so the group must be what
  // it is placed in.
  if (getComputedStyle(group).position === 'static') group.style.position = 'relative';

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const left = new Spring();
  const right = new Spring();
  const y = new Spring();
  const springs = [left, right, y];

  /** @type {Element | null} */
  let on = null;
  let frame = 0;
  let last = 0;
  let leaving = 0;

  const shown = () => right.value - left.value > 0.5;

  /** The row's ends: from its first link's left to its last link's right
      (the group itself may be wider than what is in it). */
  function row() {
    const rects = [...group.querySelectorAll(items)].map((el) => el.getBoundingClientRect());
    return { left: Math.min(...rects.map((r) => r.left)), right: Math.max(...rects.map((r) => r.right)) };
  }

  function draw() {
    const width = right.value - left.value;
    line.style.opacity = width > 0.5 ? '' : '0';
    line.style.width = `${Math.max(0, width)}px`;
    line.style.transform = `translate(${left.value}px, ${Math.round(y.value)}px)`;
  }

  /** @param {number} t */
  function step(t) {
    const dt = Math.min(0.032, (t - (last || t)) / 1000);
    last = t;
    for (const s of springs) {
      if (still.matches) s.set(s.goal);
      else s.step(dt);
    }
    draw();
    frame = springs.every((s) => s.settled) ? 0 : requestAnimationFrame(step);
  }

  function run() {
    if (!frame) {
      last = 0;
      frame = requestAnimationFrame(step);
    }
  }

  /** @param {Element} el */
  function show(el) {
    clearTimeout(leaving);
    if (el === on) return;
    const g = group.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    // The text's own width: a label's letter spacing leaves room after its
    // last letter that the line should not run into.
    const spacing = parseFloat(getComputedStyle(el).letterSpacing) || 0;
    const from = r.left - g.left;
    const to = r.right - g.left - spacing;
    const under = Math.round(r.bottom - g.top + gap);
    if (prose || !shown()) {
      // From nothing: drawn in from the side of the link nearer its row's
      // end, as if it came in from there.
      const start = !prose && nearRight(r, row()) ? to : from;
      left.set(start);
      right.set(start);
      y.set(under);
    }
    const ahead = from >= left.value;
    right.rate = ahead ? LEAD : TRAIL;
    left.rate = ahead ? TRAIL : LEAD;
    left.goal = from;
    right.goal = to;
    y.goal = under;
    on = el;
    run();
  }

  function hide() {
    clearTimeout(leaving);
    if (!on) return;
    // Drawn away the way it came: towards the nearer end of the row.
    if (prose || nearRight(on.getBoundingClientRect(), row())) {
      left.rate = TRAIL;
      left.goal = right.goal;
    } else {
      right.rate = TRAIL;
      right.goal = left.goal;
    }
    on = null;
    run();
  }

  /** @param {Event} e */
  const target = (e) => {
    const el = /** @type {Element} */ (e.target).closest?.(items);
    return el && group.contains(el) ? el : null;
  };
  /** @param {PointerEvent} e */
  const onOver = (e) => {
    const el = target(e);
    if (el) show(el);
  };
  // Off a link and not onto another: the line goes, after a moment.
  /** @param {PointerEvent} e */
  const onOut = (e) => {
    const into = /** @type {Element | null} */ (e.relatedTarget);
    const next = into?.closest?.(items);
    if (next && group.contains(next)) return;
    clearTimeout(leaving);
    leaving = setTimeout(hide, LINGER);
  };
  /** @param {FocusEvent} e */
  const onFocus = (e) => {
    const el = target(e);
    if (el?.matches(':focus-visible')) show(el);
  };
  /** @param {FocusEvent} e */
  const onBlur = (e) => {
    if (!group.contains(/** @type {Node | null} */ (e.relatedTarget)) && !group.querySelector(`:is(${items}):hover`)) hide();
  };
  // A resized window moves the links out from under the line: it goes, and
  // comes back on the next move.
  const onResize = () => {
    const was = on;
    on = null;
    cancelAnimationFrame(frame);
    frame = 0;
    left.set(right.value);
    draw();
    if (was?.matches(':hover, :focus-visible')) show(was);
  };

  draw();
  group.addEventListener('pointerover', onOver);
  group.addEventListener('pointerout', onOut);
  group.addEventListener('focusin', onFocus);
  group.addEventListener('focusout', onBlur);
  addEventListener('resize', onResize);
  return {
    destroy() {
      cancelAnimationFrame(frame);
      clearTimeout(leaving);
      group.removeEventListener('pointerover', onOver);
      group.removeEventListener('pointerout', onOut);
      group.removeEventListener('focusin', onFocus);
      group.removeEventListener('focusout', onBlur);
      removeEventListener('resize', onResize);
      line.remove();
    },
  };
}
