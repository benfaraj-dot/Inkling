/* Decks, question building, answer checking and saved progress. No page code in here. */
import {IM, PARTS, ASK, T, LAYERS, PAIRS, STAINS, SQ, ORDER} from './data.js';

/* ---------- small helpers ---------- */
const rnd = n => Math.floor(Math.random() * n);
export const any = a => a[rnd(a.length)];
export const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const low = s => s[0].toLowerCase() + s.slice(1);
export const abc = 'abcdefgh';

const TT = Object.fromEntries(T.map(t => [t.id, t]));
const SS = Object.fromEntries(STAINS.map(s => [s.id, s]));
export const thing = id => TT[id] || SS[id];
export const quizPics = id => thing(id).img.filter(i => i !== 's40'); // s40 prints the answers
export const rowsOf = t => t.rows || [['Key features', t.f], ['Where found', t.w], ['Functions', t.m]];

/* hide words that give the name away */
export const blank = (t, s) => (t.blank || []).reduce((a, w) => a.replace(new RegExp(w + '\\w*', 'gi'), '\u2009______\u2009'), s);

/* ---------- decks: every question has a key and a set ---------- */
export const DECKS = {
  atlas: {n: 'Tissue atlas', d: 'Name the tissue, gland or cell from its picture.', pic: 'h05',
    keys: T.filter(t => !t.skip).map(t => ['a:' + t.id, PARTS[t.p]])},
  alike: {n: 'Look alikes', d: 'Two slides that are easy to mix up, side by side.', pic: 'h34',
    keys: PAIRS.map(p => ['l:' + p[0] + '-' + p[1], TT[p[0]] ? PARTS[TT[p[0]].p] : 'Staining'])},
  labels: {n: 'Slide labels', d: 'The printed labels are covered. Say what each one marks.', pic: 'h20',
    keys: Object.entries(IM).flatMap(([i, m]) => (m.lab || []).map((_, j) => ['b:' + i + ':' + j, m.set]))},
  facts: {n: 'Sites and functions', d: 'Read a feature, a location or a job, then name what it belongs to.', pic: 'h32',
    keys: [...T.flatMap(t => [...t.q].map(c => ['f:' + t.id + ':' + c, PARTS[t.p]])), ...LAYERS.map((_, i) => ['y:' + i, 'Epithelium'])]},
  stains: {n: 'Stain atlas', d: 'Dyes, targets and colors, from Gram to immunofluorescence.', pic: 's32',
    keys: [...STAINS.filter(s => s.img.length).map(s => ['p:' + s.id, s.set]), ...SQ.map(q => ['s:' + q[0], SS[q[1]].set])]},
  order: {n: 'Put in order', d: 'Staining protocols, epidermis layers and the cell cycle.', pic: 's47',
    keys: ORDER.map(o => ['o:' + o.id, o.set])}
};
export const ALL = Object.values(DECKS).flatMap(d => d.keys);
DECKS.mixed = {n: 'Mixed round', d: 'Everything together, weakest first.', keys: ALL, mixed: true};
export const setsOf = d => {
  const order = ['Tissues', ...Object.values(PARTS), 'Principles', 'Differential', 'Tissue', 'Structures', 'Fluorescence', 'Staining'];
  return [...new Set(DECKS[d].keys.map(k => k[1]))].sort((a, b) => order.indexOf(a) - order.indexOf(b));
};

/* ---------- saved progress and preferences ---------- */
const KEY = 'histology-tools-v1', ROUND = 'histology-tools-round';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: keep going without saving */ } };
const saved = read(KEY) || {};
export const P = {cards: saved.cards || {}, sets: saved.sets || {}, size: 10, by: 'pick', ask: 'name', theme: null, ...(saved.opts || {})};
export const save = () => write(KEY, {cards: P.cards, sets: P.sets, opts: {size: P.size, by: P.by, ask: P.ask, theme: P.theme}});
export const wipe = () => { P.cards = {}; save(); };
export const loadRound = () => { const r = read(ROUND); return r && r.cur && DECKS[r.deck] ? r : null; };
export const saveRound = r => write(ROUND, r);

/* Spaced repetition. A card is [box, due, last seen, times seen, times right]. */
const DAY = 864e5, WAIT = [0, 1, 3, 7, 14, 30];
export const mark = (k, ok, hinted) => {
  const c = P.cards[k] || [0, 0, 0, 0, 0], now = Date.now();
  if (ok) { if (!hinted) c[0] = Math.min(5, c[0] + 1); c[4]++; } else c[0] = 0;
  c[1] = now + WAIT[c[0]] * DAY; c[2] = now; c[3]++;
  P.cards[k] = c; save();
};
export const known = keys => keys.filter(([k]) => P.cards[k]?.[0] > 0).length;
export const due = keys => keys.filter(([k]) => P.cards[k] && P.cards[k][1] <= Date.now()).length;

/* Missed and due questions first, then new ones, then the rest from weakest to strongest. */
export const pickKeys = (deck, mode) => {
  const set = P.sets[deck] || 'All', now = Date.now();
  let ks = DECKS[deck].keys.filter(k => set === 'All' || k[1] === set).map(k => k[0]);
  const n = P.size === 'All' ? ks.length : P.size;
  if (mode === 'test') return mix(ks).slice(0, n);
  const rank = k => { const c = P.cards[k]; return !c ? 1 : c[1] <= now ? 0 : 1 + c[0]; };
  return mix(mix(ks).sort((a, b) => rank(a) - rank(b)).slice(0, n));
};

/* ---------- questions ---------- */
const partners = id => PAIRS.filter(p => p.includes(id)).map(p => p[0] === id ? p[1] : p[0]);
const wrongs = (t, text) => {
  const no = new Set([t.id, ...(t.p === 'A' ? ['goblet'] : []), ...(text ? [...(t.no || []), ...(t.noText || [])] : [])]);
  const pool = (t.pool || T.filter(x => x.p === t.p && !x.skip).map(x => x.id)).filter(i => !no.has(i));
  const near = mix(partners(t.id).filter(i => pool.includes(i))).slice(0, 2);
  return [...near, ...mix(pool.filter(i => !near.includes(i)))].slice(0, 3);
};
const article = t => 'BD'.includes(t.p) ? /^[aeiou]/i.test(t.n) ? 'an ' : 'a ' : '';

export const make = (key, opt = P) => {
  const [c, id, x] = key.split(':'), q = {k: key}, typing = opt.by === 'type';
  const pick = (right, bad) => { q.type = 'pick'; q.opts = mix([right, ...bad]); q.a = q.opts.indexOf(right); };
  if (c === 'a' || c === 'f' || c === 'p') { // name a tissue or a stain
    const t = thing(id), stain = c === 'p';
    const bad = stain ? mix(STAINS.filter(s => s.img.length && s.id !== id).map(s => s.id)).slice(0, 3) : wrongs(t, c === 'f');
    q.id = id; q.name = t.n; q.type = 'pick';
    if (c === 'f') {
      const noun = t.noun || ASK[t.p][1];
      q.quote = blank(t, t[x]);
      q.ask = {f: `Which ${noun} has these features?`, w: `Which ${noun} is found here?`, m: `Which ${noun} does this?`}[x];
      q.hint = x === 'f' ? 'Found in: ' + low(t.w) : blank(t, t.f);
    } else {
      q.img = any(quizPics(id)); q.cover = 1; q.ask = stain ? 'Which stain is this?' : t.ask || ASK[t.p][0];
      if (!stain) q.hint = blank(t, t.f);
    }
    q.ids = mix([id, ...bad]); q.a = q.ids.indexOf(id); q.opts = q.ids.map(i => thing(i).n);
    if (c === 'a' && opt.ask === 'find') {
      q.type = 'find'; q.ask = `Tap the slide that shows ${article(t)}${low(t.n)}.`;
      q.pics = q.ids.map(i => any(quizPics(i))); delete q.img;
    } else if (typing) q.type = 'type';
  } else if (c === 'l') { // look alikes
    const p = PAIRS.find(r => r[0] + '-' + r[1] === id), w = thing(p[rnd(2)]);
    q.type = 'find'; q.ids = mix(p.slice(0, 2)); q.a = q.ids.indexOf(w.id); q.pics = q.ids.map(j => any(quizPics(j)));
    q.opts = q.ids.map(j => thing(j).n); q.name = w.n; q.rule = p[2];
    q.ask = `Which one is ${w.rows || 'BD'.includes(w.p) ? 'the ' : ''}${low(w.n)}?`;
  } else if (c === 'b') { // covered labels
    const m = IM[id], l = m.lab[x];
    q.img = id; q.cover = 2; q.hit = +x; q.name = l.t; q.on = m.n;
    q.ask = l.ch ? `What does ${l.ch} mark?` : 'What does the pink label mark?';
    pick(l.t, mix([...m.lab.map(o => o.t), ...m.extra].filter(o => o !== l.t)).slice(0, 3));
    if (typing) q.type = 'type';
  } else if (c === 'y') { // epidermis layers
    q.quote = LAYERS[id][0]; q.ask = 'Which layer of the epidermis is this?'; q.name = LAYERS[id][1];
    pick(q.name, mix(LAYERS.map(l => l[1]).filter(l => l !== q.name)).slice(0, 3));
    if (typing) q.type = 'type';
  } else if (c === 's') { // staining facts
    const s = SQ.find(r => r[0] === id);
    q.ask = s[2]; q.name = s[3]; q.id = s[1]; pick(s[3], s[4]);
  } else { // put in order
    const o = ORDER.find(r => r.id === id);
    q.type = 'order'; q.ask = 'Tap the steps in order.'; q.name = o.n; q.right = o.s; q.put = []; q.rule = o.x;
    do q.opts = mix(o.s); while (q.opts.join() === o.s.join());
  }
  return q;
};
export const picsOf = q => q ? q.pics || (q.img ? [q.img] : []) : [];

/* What to say after an answer: the fact, and how the wrong choice differs. */
export const explain = (q, ok) => {
  const chose = !ok && q.ids && q.pick != null ? thing(q.ids[q.pick]) : null;
  const rule = chose && q.id && PAIRS.find(p => p.includes(q.id) && p.includes(chose.id));
  let body = '';
  if (q.rule) body = q.rule;
  else if (q.k[0] === 's') body = thing(q.id).rows.slice(0, 3).map(r => `<i>${r[0]}.</i> ${r[1]}`).join(' ');
  else if (q.id) { const t = thing(q.id); body = t.rows ? t.rows.slice(0, 2).map(r => `<i>${r[0]}.</i> ${r[1]}`).join(' ') : `${t.f} <i>Found in:</i> ${low(t.w)}`; }
  else if (q.on) body = `On the slide: ${low(q.on)}.`;
  const against = rule ? `<i>Against ${low(chose.n)}:</i> ${rule[2]}` : chose && !q.rule && !chose.rows ? `<i>You chose ${low(chose.n)}:</i> ${chose.f}` : '';
  return {body, against};
};

/* ---------- typed answers: spelling slips pass, unless another name is just as close ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/z/g, 's').replace(/ae/g, 'e')
  .replace(/\bnon ?(?=cil|ker)/g, 'non ').replace(/[^a-z0-9]+/g, ' ')
  .replace(/\b(the|a|an|of|epithelium|epithelia|epithelial|tissue|gland|glands|stain|staining|blood|layer|stratum)\b/g, ' ').replace(/\s+/g, ' ').trim();
const lev = (a, b) => {
  const r = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let p = r[0]; r[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = r[j]; r[j] = Math.min(r[j] + 1, r[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = t; }
  }
  return r[b.length];
};
const sorted = s => s.split(' ').sort().join(' ');
const gap = (a, b) => Math.min(lev(a, b), lev(sorted(a), sorted(b)));
const NAMES = [...T, ...STAINS].filter(t => t.al?.length).map(t => [t.n, [t.n, ...t.al].map(norm)]);
export const typedOk = (q, s) => {
  const v = norm(s); if (!v) return false;
  const mine = (q.id ? [q.name, ...(thing(q.id).al || [])] : [q.name, q.name.replace(/\(.*?\)/, ''), (q.name.match(/\((.*?)\)/) || [])[1] || q.name]).map(norm);
  const rest = q.id ? NAMES.filter(n => n[0] !== q.name).flatMap(n => n[1]) : q.opts.filter(o => o !== q.name).map(norm);
  const near = mine.reduce((a, m) => gap(v, m) < gap(v, a) ? m : a), d = gap(v, near);
  return d <= Math.max(1, Math.floor(near.length * .14)) && d < Math.min(...rest.map(m => gap(v, m)));
};

/* ---------- search across both atlases ---------- */
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const INDEX = [...T.map(t => ['atlas', t]), ...STAINS.map(t => ['stains', t])]
  .map(([deck, t]) => ({deck, t, name: plain([t.n, ...(t.al || [])].join(' ')), rows: rowsOf(t).map(r => [r[0], r[1], plain(r[1])])}));
export const search = text => {
  const words = plain(text).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return INDEX.map(e => {
    let score = 0;
    const row = e.rows.find(r => words.some(w => r[2].includes(w)));
    for (const w of words) {
      const s = e.name.split(' ').some(n => n.startsWith(w)) ? 3 : e.name.includes(w) ? 2 : e.rows.some(r => r[2].includes(w)) ? 1 : 0;
      if (!s) return null;
      score += s;
    }
    return {deck: e.deck, t: e.t, row, score, words};
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
};
