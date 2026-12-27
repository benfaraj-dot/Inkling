/* Movement: short, interruptible, and always tied to something the person did. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const OUT = 'cubic-bezier(.22, 1, .36, 1)', IN = 'cubic-bezier(.5, 0, .9, .4)';
const wait = ms => new Promise(r => setTimeout(r, ms));

/* Animate, then hand back to the stylesheet. Never waits longer than the animation should take,
   so a background tab cannot leave the page stuck half way. */
export const anim = async (el, frames, opt = {}) => {
  if (!el || calm.matches) return;
  const o = {duration: 260, easing: OUT, fill: 'both', ...opt};
  const a = el.animate(frames, o);
  await Promise.race([a.finished.catch(() => {}), wait(o.duration + (o.delay || 0) + 60)]);
  a.cancel();
};

/* Pictures are decoded before they are shown, so a new slide never pops in half drawn. */
const kept = new Map();
export const src = id => `img/${id}.jpg`;
const load = id => {
  if (!kept.has(id)) {
    const i = new Image(); i.src = src(id);
    kept.set(id, i.decode().catch(() => { kept.delete(id); }));
    if (kept.size > 80) kept.delete(kept.keys().next().value);
  }
  return kept.get(id);
};
export const ready = (ids, limit = 600) => ids.length ? Promise.race([Promise.all(ids.map(load)), wait(limit)]) : Promise.resolve();

/* Page changes: a cross fade, with one shared picture that travels between the two views. */
let turning = null;
const shared = (root, id) => {
  const el = id && [...root.querySelectorAll(`[data-fig="${id}"]`)].find(e => { const r = e.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; });
  if (el) el.style.viewTransitionName = 'fig';
  return el;
};
export const turn = async (paint, {root, fig, back} = {}) => {
  if (!document.startViewTransition || calm.matches || document.hidden) { paint(); return; }
  turning?.skipTransition();
  root.querySelectorAll('[data-fig]').forEach(e => e.style.viewTransitionName = '');
  const from = shared(root, fig);
  document.documentElement.dataset.dir = back ? 'back' : 'on';
  let to;
  const t = turning = document.startViewTransition(() => { if (from) from.style.viewTransitionName = ''; paint(); to = from && shared(root, fig); });
  t.ready.catch(() => {});
  await t.updateCallbackDone.catch(() => {});
  t.finished.catch(() => {}).then(() => { if (to) to.style.viewTransitionName = ''; if (turning === t) turning = null; });
};

/* Move elements to their new places after a change in order. */
export const flip = (els, change) => {
  const was = els.map(e => e.getBoundingClientRect());
  change();
  els.forEach((e, i) => { const r = e.getBoundingClientRect(), y = was[i].top - r.top; if (y) anim(e, [{transform: `translateY(${y}px)`}, {transform: 'none'}], {duration: 420}); });
};

/* Sideways swipe on touch screens. The content follows the finger and springs back if let go early. */
export const swipe = (el, {next, prev, on}) => {
  let id = null, x0, y0, t0, dx, live = 0;
  const end = async e => {
    if (e.pointerId !== id) return;
    const was = live; id = null; live = 0;
    if (was !== 2) return;
    const fast = Math.abs(dx) / Math.max(1, e.timeStamp - t0) > .45, go = dx < 0 ? next : prev;
    const at = el.style.transform; el.style.transform = '';
    addEventListener('click', stop, {capture: true, once: true}); setTimeout(() => removeEventListener('click', stop, {capture: true}), 60);
    if (e.type !== 'pointercancel' && go && (Math.abs(dx) > 84 || (fast && Math.abs(dx) > 28))) go({from: at, dx});
    else anim(el, [{transform: at || 'none'}, {transform: 'none'}], {duration: 320});
  };
  const stop = e => { e.stopPropagation(); e.preventDefault(); };
  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || id !== null || e.clientX < 22 || e.target.closest('input,.hs') || (on && !on())) return;
    id = e.pointerId; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; dx = 0; live = 1;
  });
  el.addEventListener('pointermove', e => {
    if (e.pointerId !== id || !live) return;
    const x = e.clientX - x0, y = e.clientY - y0;
    if (live === 1) {
      if (Math.abs(y) > 9 && Math.abs(y) > Math.abs(x)) { live = 0; id = null; return; }
      if (Math.abs(x) < 9) return;
      live = 2; t0 = e.timeStamp; el.setPointerCapture?.(id);
    }
    dx = x;
    el.style.transform = `translateX(${(dx < 0 ? next : prev) ? dx : dx * .22}px)`;
  });
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
};

/* Swap the contents of a box: old content leaves, new content arrives from the other side. */
export const slide = async (el, paint, {way = 1, from = 'none', hold} = {}) => {
  await Promise.all([hold, anim(el, [{transform: from, opacity: 1}, {transform: `translateX(${from === 'none' ? -14 * way : -220 * way}px)`, opacity: 0}], {duration: 120, easing: from === 'none' ? IN : 'ease-out'}).then(() => { if (!calm.matches) el.style.opacity = 0; })]);
  paint();
  el.style.opacity = '';
  anim(el, [{transform: `translateX(${22 * way}px)`, opacity: 0}, {transform: 'none', opacity: 1}], {duration: 300});
};

/* A short tap on phones that support it. */
export const buzz = p => { try { navigator.vibrate?.(p); } catch { /* not allowed yet */ } };
