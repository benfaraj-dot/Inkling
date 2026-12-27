/* Full screen slide viewer: pinch, wheel or double tap to zoom, drag to pan, pull down to close. */
import {anim, calm, OUT} from './motion.js';

const dlg = document.querySelector('#viewer'), stage = dlg.querySelector('.v-stage'), tip = dlg.querySelector('.v-tip');
const MAX = 6;
let pic = null, origin = null, s = 1, x = 0, y = 0, w = 0, h = 0, moving = 0;
const pts = new Map();
let start = null, last = 0, lastAt = null, vel = [0, 0], moved = false;

const put = () => { pic.style.transform = `translate(${x}px, ${y}px) scale(${s})`; };
const edge = () => { const W = stage.clientWidth, H = stage.clientHeight; return [Math.max(0, (w * s - W) / 2), Math.max(0, (h * s - H) / 2)]; };
const clamp = (v, m) => Math.max(-m, Math.min(m, v));
const soft = (v, m) => Math.abs(v) <= m ? v : Math.sign(v) * (m + (Math.abs(v) - m) * .35);
const mid = e => { const r = stage.getBoundingClientRect(); return [e[0] - r.left - r.width / 2, e[1] - r.top - r.height / 2]; };
const settle = (ms = 320) => { // glide to the nearest allowed position
  const from = pic.style.transform; s = Math.max(1, Math.min(MAX, s));
  const [mx, my] = edge(); x = clamp(x, mx); y = clamp(y, my); put();
  anim(pic, [{transform: from}, {transform: pic.style.transform}], {duration: ms, fill: 'none'});
  stage.classList.toggle('zoomed', s > 1.01);
};
const zoomAt = (to, px, py) => { const k = to / s; x = px - (px - x) * k; y = py - (py - y) * k; s = to; };
const glide = () => { // keep some momentum after a pan
  cancelAnimationFrame(moving);
  const step = () => {
    vel = vel.map(v => v * .94); x += vel[0] * 16; y += vel[1] * 16;
    const [mx, my] = edge();
    if (Math.abs(x) > mx || Math.abs(y) > my || Math.hypot(...vel) < .02) { settle(260); return; }
    put(); moving = requestAnimationFrame(step);
  };
  calm.matches ? settle(0) : step();
};

export const openViewer = (html, ratio, from) => {
  origin = from; stage.innerHTML = html; pic = stage.firstElementChild;
  dlg.style.setProperty('--dim', 1); dlg.showModal();
  tip.textContent = matchMedia('(pointer: coarse)').matches ? 'Pinch or double tap to zoom. Pull down to close.' : 'Scroll or double click to zoom. Drag to move.';
  tip.classList.remove('gone'); void tip.offsetWidth; tip.classList.add('gone');
  const W = stage.clientWidth, H = stage.clientHeight;
  w = Math.min(W, H * ratio, 1400); h = w / ratio;
  pic.style.width = w + 'px'; s = 1; x = y = 0; put(); stage.classList.remove('zoomed');
  const a = from?.getBoundingClientRect();
  if (a) anim(pic, [{transform: `translate(${a.left + a.width / 2 - W / 2}px, ${a.top + a.height / 2 - H / 2}px) scale(${a.width / w})`}, {transform: 'none'}], {duration: 380, fill: 'none'});
};
const close = async () => {
  if (!dlg.open || dlg.dataset.out) return;
  dlg.dataset.out = 1; cancelAnimationFrame(moving);
  const a = origin?.isConnected && origin.getBoundingClientRect();
  const W = stage.clientWidth, H = stage.clientHeight;
  dlg.style.setProperty('--dim', 0);
  await anim(pic, [{transform: pic.style.transform, opacity: 1}, a && a.bottom > 0 && a.top < innerHeight
    ? {transform: `translate(${a.left + a.width / 2 - W / 2}px, ${a.top + a.height / 2 - H / 2}px) scale(${a.width / w})`, opacity: 1}
    : {transform: 'scale(.94)', opacity: 0}], {duration: 280});
  delete dlg.dataset.out; dlg.close(); stage.innerHTML = '';
};

stage.addEventListener('pointerdown', e => {
  if (e.button) return;
  cancelAnimationFrame(moving); stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
  const p = [...pts.values()]; moved = pts.size > 1 || (pts.size === 1 && false);
  start = {s, x, y, p: p.map(q => [...q])}; vel = [0, 0]; lastAt = e.timeStamp;
});
stage.addEventListener('pointermove', e => {
  if (!pts.has(e.pointerId) || !start) return;
  const old = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
  const p = [...pts.values()];
  if (p.length === 2 && start.p.length === 2) {
    const d = q => Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]), c = q => mid([(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2]);
    const a = c(start.p), b = c(p); let to = start.s * d(p) / d(start.p);
    if (to < 1) to = 1 - (1 - to) * .4; if (to > MAX) to = MAX + (to - MAX) * .2;
    const k = to / start.s; s = to; x = b[0] - (a[0] - start.x) * k; y = b[1] - (a[1] - start.y) * k; moved = true;
  } else if (p.length === 1) {
    const dx = e.clientX - start.p[0][0], dy = e.clientY - start.p[0][1];
    if (Math.hypot(dx, dy) > 6) moved = true;
    if (!moved) return;
    if (s <= 1.01) { x = dx * .35; y = dy; dlg.style.setProperty('--dim', Math.max(.25, 1 - Math.abs(dy) / 420)); }
    else {
      const [mx, my] = edge(), dt = Math.max(1, e.timeStamp - lastAt);
      vel = [(e.clientX - old[0]) / dt, (e.clientY - old[1]) / dt]; x = soft(start.x + dx, mx); y = soft(start.y + dy, my);
    }
  }
  lastAt = e.timeStamp; put();
});
const up = e => {
  if (!pts.delete(e.pointerId)) return;
  if (pts.size) { start = {s, x, y, p: [...pts.values()].map(q => [...q])}; vel = [0, 0]; return; }
  if (!moved) { // a tap: second tap within 300 ms zooms, a tap on the dark area closes
    const now = e.timeStamp, inside = document.elementsFromPoint(e.clientX, e.clientY).includes(pic);
    if (now - last < 300) { last = 0; const [px, py] = mid([e.clientX, e.clientY]), was = pic.style.transform; if (s > 1.01) { s = 1; x = y = 0; } else zoomAt(2.6, px, py); const [mx, my] = edge(); x = clamp(x, mx); y = clamp(y, my); put(); anim(pic, [{transform: was}, {transform: pic.style.transform}], {duration: 340, fill: 'none', easing: OUT}); stage.classList.toggle('zoomed', s > 1.01); return; }
    last = now; if (!inside) close(); return;
  }
  if (s <= 1.01 && Math.abs(y) > 90) return close();
  dlg.style.setProperty('--dim', 1);
  if (s > 1.01 && Math.hypot(...vel) > .15 && e.timeStamp - lastAt < 60) glide(); else settle();
};
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
stage.addEventListener('wheel', e => {
  e.preventDefault(); cancelAnimationFrame(moving);
  const [px, py] = mid([e.clientX, e.clientY]);
  zoomAt(Math.max(1, Math.min(MAX, s * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0022)))), px, py);
  const [mx, my] = edge(); x = clamp(x, mx); y = clamp(y, my); put(); stage.classList.toggle('zoomed', s > 1.01);
}, {passive: false});
dlg.querySelector('.v-close').addEventListener('click', close);
dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
dlg.addEventListener('keydown', e => {
  if (e.key === '+' || e.key === '=') { s = Math.min(MAX, s * 1.5); settle(); } else if (e.key === '-') { s = Math.max(1, s / 1.5); settle(); }
});
