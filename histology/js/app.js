/* Pages, rounds and controls. Routes live in the hash: #/, #/atlas, #/atlas/cub, #/atlas/learn, #/mixed/learn */
import {IM, PARTS, T, PAIRS, DYE, STAINS, ORDER} from './data.js';
import {DECKS, ALL, P, save, wipe, known, due, setsOf, pickKeys, make, mark, picsOf, explain, typedOk, thing, quizPics, rowsOf, blank, search, loadRound, saveRound, any, low, abc} from './quiz.js';
import {anim, ready, src, turn, flip, swipe, slide, buzz, calm, OUT} from './motion.js';
import {openViewer} from './viewer.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const view = $('#view'), bar = $('#bar'), root = document.documentElement;
const phone = matchMedia('(max-width: 819px)'), night = matchMedia('(prefers-color-scheme: dark)');
const ic = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const iconBtn = (act, n, label) => `<button class="icon" data-act="${act}" aria-label="${label}">${ic(n)}</button>`;

/* ================= pictures ================= */
const box = (b, c, t, tag = 'span', x = '') => `<${tag} class="cv ${c}" ${x} style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%">${t}</${tag}>`;
/* cover: 0 shows the printed labels, 1 hides them, 2 hides them behind numbers (hit = the one being asked) */
const ph = (id, {cover = 0, hit = -1, open = [], tap, lazy, style = ''} = {}) => {
  const m = IM[id]; let c = '';
  if (cover) (m.hide || []).forEach(b => c += box(b, 'blank', ''));
  if (cover) (m.lab || []).forEach((l, j) => {
    if (l.ch) { if (cover === 2) c += box(l.b[0], j === hit ? 'hit' : '', l.ch); return; }
    if (open.includes(j)) return;
    [...l.b, ...(l.b2 || [])].forEach(b => c += box(b, cover === 1 ? 'blank' : j === hit ? 'hit' : '', cover === 1 ? '' : j === hit ? '?' : j + 1, tap ? 'button' : 'span', `data-j="${j}"${tap ? ` data-peel="${id}" aria-label="Uncover label ${j + 1}"` : ''}`));
  });
  return `<span class="ph" style="background:${m.c};${style}"><img src="${src(id)}" width="${m.s[0]}" height="${m.s[1]}" alt="Micrograph" draggable="false" ${lazy ? 'loading="lazy" decoding="async"' : 'decoding="sync"'}>${c}</span>`;
};
/* the same picture cropped to a 4 by 3 frame, covers still in place */
const frame = (id, o = {}) => {
  const [w, h] = IM[id].s, k = (w / h) / (4 / 3);
  const style = k >= 1 ? `height:100%;width:${k * 100}%;left:${(1 - k) * 50}%` : `width:100%;height:${100 / k}%;top:${(1 - 1 / k) * 50}%`;
  return `<span class="frame" data-fig="${id}">${ph(id, {...o, style})}</span>`;
};
const shot = (id, o = {}) => `<button class="shot" data-fig="${id}" data-zoom="${id}:${o.cover || 0}:${o.hit ?? -1}" aria-label="Enlarge this slide">${ph(id, o)}</button>`;
const zoom = (id, cover, hit, from) => openViewer(ph(id, {cover, hit}), IM[id].s[0] / IM[id].s[1], from);

/* ================= routing ================= */
const parse = () => {
  const [a = '', b = ''] = location.hash.replace(/^#\/?/, '').split('/');
  if (!DECKS[a]) return {page: 'home'};
  if (b === 'learn' || b === 'test') return {page: 'round', deck: a, mode: b};
  if (a === 'mixed') return {page: 'round', deck: a, mode: 'learn'};
  if (b && (a === 'atlas' ? T : a === 'stains' ? STAINS : []).some(t => t.id === b)) return {page: 'plate', deck: a, id: b};
  return {page: 'deck', deck: a};
};
let R = {page: ''}, trail = [location.hash], spots = {}, hero = null, coverNotes = false;
const go = h => { if (location.hash === h) show(); else location.hash = h; };
const up = h => { if (trail.length > 1 && (trail.at(-2) || '#/') === h) history.back(); else go(h); };

const figFor = (a, b) => { // the picture that both views share, if any
  const plate = a.page === 'plate' ? a : b.page === 'plate' ? b : null;
  if (plate) return thing(plate.id).img[0];
  if (a.page === 'home' && b.page === 'round') return hero?.q.img;
};
const show = async (back = false) => {
  const was = R, to = parse();
  if (was.page === 'round') pause();
  if (to.page === 'round') enterRound(to);
  const need = to.page === 'plate' ? thing(to.id).img : to.page === 'round' ? picsOf(S.cur) : [];
  await ready(need, 220);
  R = to;
  await turn(() => {
    ({home, deck, plate, round})[to.page]();
    const key = location.hash || '#/';
    scrollTo(0, back ? spots[key] || 0 : 0); stuck();
  }, {root: view, fig: figFor(was, to), back});
  if (was.page) view.focus({preventScroll: true});
  if (to.page === 'home') meters();
};
addEventListener('hashchange', e => {
  const old = new URL(e.oldURL).hash || '#/', now = location.hash;
  spots[old] = scrollY;
  const back = trail.length > 1 && (trail.at(-2) || '#/') === (now || '#/');
  if (back) trail.pop(); else trail.push(now);
  $$('dialog[open]').forEach(d => d.close());
  show(back);
});
history.scrollRestoration = 'manual';
const stuck = () => bar.classList.toggle('stuck', scrollY > 6);
addEventListener('scroll', stuck, {passive: true});
const setBar = (left, right, title) => {
  bar.innerHTML = `<div>${left}<span class="grow"></span>${right}</div>`;
  document.title = title ? `${title} | Histology Tools` : 'Histology Tools';
};
const backTo = (h, t) => `<a class="home" href="${h}" data-back>${ic('back')}${t}</a>`;
const tools = (gear = true) => iconBtn('find', 'search', 'Search') + iconBtn('theme', 'theme', 'Switch light and dark') + (gear ? iconBtn('opts', 'gear', 'Options') : '');

/* ================= home ================= */
const meters = () => requestAnimationFrame(() => $$('.meter i', view).forEach(i => i.style.setProperty('--v', i.dataset.v)));
const meter = v => `<div class="meter"><i data-v="${v}"></i></div>`;
const home = () => {
  if (!hero) { const k = pickKeys('atlas', 'learn'); hero = {q: make(any(k), {by: 'pick', ask: 'name'})}; }
  const seen = known(ALL), again = due(ALL), old = resumable();
  setBar('', tools(), '');
  view.className = '';
  view.innerHTML = `<div class="title"><h1>Histology Tools</h1><p>Tissues, glands, blood cells and stains, taught from your own slides</p></div>
    ${old ? `<a class="resume" href="#/${old.deck}/${old.mode}"><span>${DECKS[old.deck].n}, ${old.done} of ${old.n} done</span><span class="btn go">Resume</span></a>` : ''}
    <section class="hero q duo" aria-label="First question">${picture(hero.q)}<div class="side-q"><p class="ask">${hero.q.ask}</p><div class="opts">${choices(hero.q, 'data-hero')}</div></div></section>
    <div class="tally">${meter(seen / ALL.length)}<p class="sm">${seen ? `${seen} of ${ALL.length} questions known${again ? `, ${again} due again` : ''}` : `Answer to start a mixed round. ${ALL.length} questions in all.`}</p></div>
    <nav class="list" aria-label="Trainers">${Object.entries(DECKS).filter(d => !d[1].mixed).map(([id, d], i) => {
      const k = known(d.keys), u = due(d.keys);
      return `<a class="row-link" href="#/${id}">${frame(d.pic, {cover: 1, lazy: 1})}<span><h2>${i + 1}&ensp;${d.n}</h2><p>${d.d}</p>${meter(k / d.keys.length)}<span class="sm">${k} of ${d.keys.length} known${u ? `, ${u} due again` : ''}</span></span>${ic('next')}</a>`;
    }).join('')}</nav>
    <details class="how"><summary>How it works</summary><p>Each trainer opens on its notes. Learn corrects you at once and brings every miss back a few cards later. Test is timed and keeps the corrections for the end.</p><p>A question counts as known when your last first try was right. It returns after 1, 3, 7, 14 and 30 days, and a miss sends it back to the start.</p><p>On a phone, swipe sideways between plates or to the next question, and pinch any slide to zoom. On a keyboard, 1 to 6 or a to f answer, Enter goes on, the arrows turn plates and / opens search. Progress stays on this device.</p></details>`;
};

/* ================= trainer pages ================= */
const inSet = (d, s) => { const p = P.sets[d] || 'All'; return p === 'All' || p === s; };
const tile = (deck, t) => `<a class="tile" href="#/${deck}/${t.id}">${frame(t.img[0], {lazy: 1})}<span class="nm">${t.n}</span></a>`;
const hid = (html, on = true) => on ? `<span class="hid" data-un role="button" tabindex="0" aria-label="Uncover">${html}</span>` : html;
const opened = {};
const labBlock = i => {
  const m = IM[i], o = opened[i] || [], letters = m.lab[0].ch;
  return `${ph(i, {cover: 2, open: o, tap: 1})}${letters ? `<p class="cap">${m.lab.map(l => `<b>${l.ch}:</b> ${hid(l.t)}`).join('&emsp;')}</p>` : ''}
    <p class="center" style="margin-top:10px">${letters ? '' : `<button class="btn" data-lab="${i}">${o.length ? 'Cover again' : 'Uncover all'}</button> `}<button class="btn" data-zoom="${i}:0:-1">Enlarge</button></p>`;
};
const listFor = d => {
  if (d === 'atlas') return Object.entries(PARTS).filter(([, s]) => inSet(d, s)).map(([p, s]) => `<h2 class="sec">${s}</h2><div class="wall">${T.filter(t => t.p === p).map(t => tile(d, t)).join('')}</div>`).join('');
  if (d === 'stains') return [...new Set(STAINS.map(s => s.set))].filter(s => inSet(d, s)).map(s => {
    const l = STAINS.filter(x => x.set === s);
    return `<h2 class="sec">${s}</h2>${l[0].img.length ? `<div class="wall">${l.map(t => tile(d, t)).join('')}</div>` : `<div class="toc">${l.map(t => `<a href="#/${d}/${t.id}"><b>${t.n}</b><i></i>${t.pg}</a>`).join('')}</div>`}`;
  }).join('');
  if (d === 'alike') return `<div class="pairs">${PAIRS.filter(p => inSet(d, thing(p[0]).p ? PARTS[thing(p[0]).p] : 'Staining')).map(([a, b, r]) => `<section class="pair"><h3>${thing(a).n} or ${low(thing(b).n)}</h3><div class="two">${[a, b].map((x, j) => { const i = quizPics(x)[0]; return `<figure><button class="shot" data-zoom="${i}:0:-1" aria-label="Enlarge ${thing(x).n}">${frame(i, {cover: 1, lazy: 1})}</button><p class="cap">(${abc[j]}) ${thing(x).n}</p></figure>`; }).join('')}</div><p>${r}</p></section>`).join('')}</div>`;
  if (d === 'labels') return `<div class="pairs">${Object.entries(IM).filter(([, m]) => m.lab && inSet(d, m.set)).map(([i, m]) => `<section class="pair"><h3>${m.n}</h3><div class="lab" id="lab-${i}">${labBlock(i)}</div></section>`).join('')}</div>`;
  if (d === 'facts') return Object.entries(PARTS).filter(([, s]) => inSet(d, s)).map(([p, s]) => `<h2 class="sec">${s}</h2><div class="pairs">${T.filter(t => t.p === p && !t.skip).map(t => `<div style="margin-bottom:22px"><table><tbody><tr><td>Name</td><td>${hid(t.n)}</td></tr><tr><td>Where found</td><td>${t.w}</td></tr><tr><td>Functions</td><td>${blank(t, t.m)}</td></tr></tbody></table></div>`).join('')}</div>`).join('');
  return `<div class="pairs">${ORDER.filter(o => inSet(d, o.set)).map(o => `<section class="pair"><h3>${o.n}</h3><ol class="steps">${o.s.map(s => `<li>${s}</li>`).join('')}</ol><p>${o.x}</p></section>`).join('')}</div>`;
};
const TIPS = {labels: ' Tap a number to look under it.', facts: ' Tap a grey bar to see the name.'};
const deck = () => {
  const d = R.deck, D = DECKS[d], set = P.sets[d] || 'All', old = resumable();
  setBar(backTo('#/', 'Contents'), tools(), D.n);
  view.className = 'has-dock';
  view.innerHTML = `<header class="head"><div><h1>${D.n}</h1><p>${D.d}${TIPS[d] || ''}</p></div>
    <div class="dock"><a class="btn go" href="#/${d}/learn">${old && old.deck === d && old.mode === 'learn' ? `Resume, ${old.done} of ${old.n}` : 'Learn'}</a><a class="btn" href="#/${d}/test">Test</a></div>
    <div class="hs" role="group" aria-label="Choose a set">${['All', ...setsOf(d)].map(s => `<button class="chip" data-pick="${s}" aria-pressed="${s === set}">${s}</button>`).join('')}</div></header>
    <div id="list">${listFor(d)}</div>`;
};

/* ================= plates ================= */
const plateHTML = () => {
  const L = R.deck === 'stains' ? STAINS : T, at = L.findIndex(t => t.id === R.id), t = L[at], n = t.img.length;
  const cov = coverNotes, mates = PAIRS.filter(p => p.includes(t.id));
  const fig = L.slice(0, at + 1).filter(x => x.img.length).length;
  return `<header><h1><b style="font-family:LM,serif">Definition ${at + 1}</b> ${hid(`(${t.n})`, cov)}</h1></header>
  ${n ? `<div class="side"><div class="figs ${n > 1 ? 'many' : t.id === 'flag' ? 'small' : ''}">${t.img.map((i, j) => `<figure>${shot(i, {cover: cov ? 1 : 0})}${n > 1 || t.cap ? `<p class="cap">${n > 1 ? `(${abc[j]}) ` : ''}${t.cap?.[j] ? hid(t.cap[j], cov) : ''}</p>` : ''}</figure>`).join('')}</div>
  <p class="cap"><b>Figure ${fig}:</b> ${hid(t.n, cov)}. Slide page ${t.pg}.</p></div>` : ''}
  <div class="notes"><table><tbody>${rowsOf(t).map(r => `<tr><td>${r[0]}</td><td>${hid(`${r[2] ? `<i class="sw" style="background:${DYE[r[2]]}"></i>` : ''}${r[1]}`, cov)}</td></tr>`).join('')}</tbody></table>
  ${t.note ? `<p class="sm">\u2020 ${t.note}</p>` : ''}
  ${mates.map(p => { const o = thing(p[0] === t.id ? p[1] : p[0]); return `<p><b>Easy to confuse with <a class="link" href="#/${o.rows ? 'stains' : 'atlas'}/${o.id}">${low(o.n)}</a>.</b> ${p[2]}</p>`; }).join('')}</div>`;
};
const neighbour = step => { const L = R.deck === 'stains' ? STAINS : T; return L[(L.findIndex(t => t.id === R.id) + step + L.length) % L.length]; };
const plate = () => {
  setBar(backTo('#/' + R.deck, DECKS[R.deck].n), tools(false), thing(R.id).n);
  view.className = 'has-dock';
  view.innerHTML = `<div class="dock"><button class="btn" data-step="-1">Previous</button><button class="btn" data-act="cover" aria-pressed="${coverNotes}">${coverNotes ? 'Show notes' : 'Cover notes'}</button><button class="btn" data-step="1">Next</button></div><article class="plate ${thing(R.id).img.length ? '' : 'text'}">${plateHTML()}</article>`;
  swipe($('.plate'), {next: o => step(1, o), prev: o => step(-1, o)});
  peek();
};
const peek = () => [1, -1].forEach(s => ready(neighbour(s).img)); // have both neighbours ready
let stepping = false;
const step = async (s, o = {}) => {
  if (stepping) return; stepping = true;
  const t = neighbour(s), h = `#/${R.deck}/${t.id}`, el = $('.plate');
  R = {...R, id: t.id}; history.replaceState(null, '', h); trail[trail.length - 1] = h;
  document.title = `${t.n} | Histology Tools`;
  await slide(el, () => { el.className = 'plate' + (t.img.length ? '' : ' text'); el.innerHTML = plateHTML(); scrollTo(0, 0); }, {way: s, from: o.from || 'none', hold: ready(t.img, 400)});
  stepping = false; peek();
};

/* ================= rounds ================= */
let S = null, sheet = null, stage = null, locked = false;
const secs = () => S.end || S.t + (S.at ? (Date.now() - S.at) / 1000 : 0);
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const keep = () => { if (S && S.cur && S.tries) saveRound({...S, t: secs(), at: 0}); };
const pause = () => { if (S && !S.end) { S.t = secs(); S.at = 0; keep(); } };
const resumable = () => { const o = S && !S.end && S.cur && S.tries ? S : loadRound(); return o && o.tries && o.mode === 'learn' ? o : null; };
const drop = () => { S = null; saveRound(null); };
const newRound = (deckId, mode, only, first) => {
  let ks = only || pickKeys(deckId, mode);
  if (first) ks = [first.k, ...ks.filter(k => k !== first.k)].slice(0, Math.max(ks.length, 1));
  S = {deck: deckId, mode, queue: ks, n: ks.length, done: 0, tries: 0, right: 0, streak: 0, log: [], first: {}, t: 0, at: Date.now(), end: 0, cur: first || make(ks[0]), fb: null, hint: false};
  saveRound(null);
};
const enterRound = to => {
  const fits = r => r && r.cur && !r.end && r.deck === to.deck && r.mode === to.mode;
  if (!fits(S)) { const r = loadRound(); if (fits(r)) S = r; else newRound(to.deck, to.mode); }
  S.at = Date.now();
};

const choices = (q, attr = 'data-ans') => q.opts.map((o, i) => `<button class="opt" ${attr}="${i}"><em>(${abc[i]})</em><span>${o}</span></button>`).join('');
const picture = q => { const [w, h] = IM[q.img].s; return `<div class="pic" style="max-width:min(660px,calc(${phone.matches ? R.page === 'home' ? 30 : 35 : 68}svh * ${(w / h).toFixed(3)}))">${shot(q.img, {cover: q.cover, hit: q.hit})}</div>`; };
const questionHTML = q => {
  let a = '';
  if (q.type === 'pick') a = `<div class="opts">${choices(q)}</div>`;
  else if (q.type === 'find') a = `<div class="grid">${q.pics.map((p, i) => `<button class="find-opt" data-ans="${i}" aria-label="Slide ${abc[i]}">${frame(p, {cover: 1})}<span class="nm">(${abc[i]})</span></button>`).join('')}</div>`;
  else if (q.type === 'type') a = `<form class="typed"><input id="typed" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Type the name" aria-label="Your answer"><button class="btn go">Check</button><button type="button" class="btn" data-act="idk">I don't know</button></form>`;
  else a = `<h2>${q.name}</h2><div class="opts">${q.opts.map((o, i) => `<button class="opt step" data-put="${i}"><span class="num"></span><span>${o}</span></button>`).join('')}</div>`;
  const hint = S.mode === 'learn' && q.hint ? '<div class="hint"><button class="link" data-act="hint">Show a hint</button></div>' : '';
  return `<div class="q ${q.img ? 'duo' : 'solo'}">${q.img ? picture(q) : ''}<div class="side-q"><p class="ask">${q.ask}</p>${q.quote ? `<p class="quote">${q.quote}</p>` : ''}${a}${hint}</div></div>`;
};
const paintStage = () => {
  stage.innerHTML = questionHTML(S.cur); view.classList.remove('answered');
  if (S.cur.type === 'order') numbers();
  if (!phone.matches) $('#typed')?.focus({preventScroll: true});
};
const roundBar = () => {
  bar.innerHTML = `<div>${iconBtn('leave', 'x', 'Leave this round')}<div class="prog" role="progressbar" aria-label="Round progress" aria-valuemin="0" aria-valuemax="${S.n}"><i style="--v:${S.done / S.n}"></i></div>
    <span class="stat" id="st-done"></span><span class="stat wide" id="st-acc"></span><span class="stat wide" id="st-run"></span><span class="stat ${S.mode === 'test' ? '' : 'wide'}" id="st-time"></span>${iconBtn('opts', 'gear', 'Options')}</div>`;
  document.title = `${DECKS[S.deck].n} | Histology Tools`;
  stats();
};
const stats = () => {
  if (!$('#st-done')) return;
  const p = $('.prog'); p.firstElementChild.style.setProperty('--v', S.done / S.n); p.setAttribute('aria-valuenow', S.done);
  $('#st-done').innerHTML = `<b>${S.done}</b> of ${S.n}`;
  $('#st-time').innerHTML = `<b>${clock(secs())}</b>`;
  $('#st-acc').innerHTML = S.mode === 'test' || !S.tries ? '' : `<b>${Math.round(100 * S.right / S.tries)}%</b> right`;
  $('#st-run').innerHTML = S.mode === 'test' || S.streak < 2 ? '' : `<b>${S.streak}</b> in a row`;
};
setInterval(() => { const t = $('#st-time b'); if (t && S && !S.end) t.textContent = clock(secs()); }, 1000);

const round = () => {
  if (!S.cur) return result();
  view.className = 'round'; view.innerHTML = '<div id="stage"></div>'; stage = $('#stage'); sheet = null; locked = false;
  roundBar(); paintStage();
  if (S.fb) settleAnswer(false);
  swipe(stage, {next: o => { if (S.fb) next(o); }, on: () => S?.fb && !locked});
};

/* ---------- answering ---------- */
const answer = async v => {
  if (!S?.cur || S.fb || locked) return;
  const q = S.cur; let ok, said;
  if (q.type === 'order') { ok = q.put.join() === q.right.join(); said = q.put.join(', '); }
  else if (q.type === 'type') { ok = v !== null && typedOk(q, v); said = v || 'no answer'; }
  else { ok = v === q.a; said = q.opts[v]; q.pick = v; }
  if (!(q.k in S.first)) {
    S.first[q.k] = ok; S.tries++; if (ok) S.right++;
    S.log.push({q: {...q, put: undefined}, ok, said}); mark(q.k, ok, S.hint);
  }
  S.streak = ok ? S.streak + 1 : 0;
  S.queue.shift();
  if (ok || S.mode === 'test') S.done++; else S.queue.splice(Math.min(3, S.queue.length), 0, q.k);
  S.up = S.queue.length ? make(S.queue[0]) : null; ready(picsOf(S.up)); // next question is built and its picture decoded early
  if (S.mode === 'test') {
    locked = true; stats(); if (typeof v === 'number') $(`[data-ans="${v}"]`, stage)?.classList.add('sel'); buzz(8);
    await new Promise(r => setTimeout(r, calm.matches ? 0 : 170)); locked = false;
    return next();
  }
  S.fb = {ok, said}; keep(); buzz(ok ? 10 : [18, 50, 18]); stats(); settleAnswer(true);
};
const settleAnswer = live => {
  const q = S.cur, {ok, said} = S.fb;
  view.classList.add('answered'); $('.hint', stage)?.remove();
  /* mark the choices */
  $$('[data-ans]', stage).forEach((b, i) => {
    const k = i === q.a ? 'y' : i === q.pick ? 'n' : '';
    if (q.type === 'pick') {
      b.disabled = true;
      if (k) { b.classList.add(k); b.insertAdjacentHTML('beforeend', ic(k === 'y' ? 'ok' : 'no', live ? 'draw' : '')); }
      else if (phone.matches) { // on a phone, fold the other options away to make room for the explanation
        const h = b.offsetHeight;
        live ? anim(b, [{height: h + 'px', opacity: .6, marginBottom: '9px'}, {height: 0, minHeight: 0, opacity: 0, marginBottom: 0, paddingBlock: 0, borderWidth: 0}], {duration: 300}).then(() => b.hidden = true) : b.hidden = true;
      }
    } else {
      if (k) b.classList.add(k);
      b.setAttribute('aria-label', q.opts[i]); $('.nm', b).innerHTML = `${q.opts[i]}${k ? ic(k === 'y' ? 'ok' : 'no', live ? 'draw' : '') : ''}`;
    }
    if (live && k === 'n') anim(b, [0, -5, 5, -3, 2, 0].map(x => ({transform: `translateX(${x}px)`})), {duration: 320, easing: 'ease-out'});
  });
  if (q.type === 'order') sortSteps(live);
  if (q.type === 'type') $('.typed', stage).outerHTML = `<p>You typed: ${esc(said)}</p>`;
  /* lift the covers off the slide */
  const pic = $('.pic .shot', stage);
  if (pic && !IM[q.img].lab?.[0]?.ch) {
    pic.dataset.zoom = `${q.img}:0:-1`;
    $$('.cv', pic).forEach(c => live ? anim(c, [{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateY(-7px) scale(.94)'}], {duration: 300, delay: c.classList.contains('hit') ? 0 : 60}).then(() => c.remove()) : c.remove());
  }
  /* the explanation */
  const {body, against} = explain(q, ok), verdict = ok ? 'Correct' : q.type === 'pick' || q.type === 'find' ? 'Not this one' : 'Not quite';
  const name = q.type === 'order' ? ok ? '' : 'This is the right order' : q.name;
  sheet = document.createElement('section');
  sheet.className = 'sheet' + (ok ? '' : ' bad'); sheet.setAttribute('role', 'status');
  sheet.innerHTML = `<p class="verdict">${verdict}${name ? `. ${name}` : ''}</p><div class="clip">${against ? `<p>${against}</p><p style="margin-top:.5em">${body}</p>` : `<p>${body}<span class="qed">\u25a1</span></p>`}</div><button class="link more" data-act="more" hidden>Read more</button><button class="btn go" data-act="next">${S.queue.length ? 'Next' : 'See the result'}</button>`;
  (phone.matches ? view : $('.side-q', stage)).append(sheet);
  const clip = $('.clip', sheet); $('.more', sheet).hidden = !phone.matches || clip.scrollHeight <= clip.clientHeight + 2;
  view.style.setProperty('--sheet', sheet.offsetHeight + 'px');
  if (phone.matches) setTimeout(clearSheet, live ? 330 : 0);
  if (live) anim(sheet, phone.matches ? [{transform: 'translateY(100%)'}, {transform: 'none'}] : [{transform: 'translateY(10px)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 400});
  $('.btn', sheet).focus({preventScroll: true});
};
/* keep the marked answers visible above the sheet */
const clearSheet = () => {
  if (!sheet?.isConnected) return;
  const last = $$('.y,.n', stage).pop(); if (!last) return;
  const over = last.getBoundingClientRect().bottom + 12 - (innerHeight - sheet.offsetHeight);
  if (over > 0) scrollBy({top: over, behavior: calm.matches ? 'auto' : 'smooth'});
};
const next = async (o = {}) => {
  if (locked || !S) return; locked = true;
  const old = sheet; sheet = null;
  if (old) { if (phone.matches) anim(old, [{transform: 'none'}, {transform: 'translateY(105%)'}], {duration: 190, easing: 'cubic-bezier(.5,0,.8,.5)'}).then(() => old.remove()); else if (!S.up) old.remove(); }
  if (!S.queue.length) {
    S.end = secs(); S.at = 0; S.cur = null; S.fb = null; saveRound(null); locked = false;
    turn(() => { result(); scrollTo(0, 0); }, {root: view}); return;
  }
  const q = S.up || make(S.queue[0]);
  await slide(stage, () => { S.cur = q; S.up = null; S.fb = null; S.hint = false; paintStage(); scrollTo(0, 0); }, {way: 1, from: o.from || 'none', hold: ready(picsOf(q), 500)});
  locked = false; keep(); stats();
  if (phone.matches) $('#typed')?.focus({preventScroll: true});
};

/* ---------- put in order: number the steps in place, then sort them ---------- */
const numbers = () => $$('[data-put]', stage).forEach(b => { const at = S.cur.put.indexOf(S.cur.opts[b.dataset.put]); b.classList.toggle('sel', at >= 0); $('.num', b).textContent = at >= 0 ? at + 1 : ''; });
const place = i => {
  if (S.fb || locked) return;
  const q = S.cur, o = q.opts[i], at = q.put.indexOf(o);
  if (at >= 0) q.put.splice(at, 1); else q.put.push(o);
  numbers(); buzz(6);
  if (q.put.length === q.right.length) { locked = true; setTimeout(() => { locked = false; answer(); }, calm.matches ? 0 : 280); }
};
const sortSteps = live => {
  const q = S.cur, rows = $$('[data-put]', stage), wrap = rows[0].parentElement;
  const run = () => q.right.forEach((s, i) => {
    const b = rows.find(r => q.opts[r.dataset.put] === s), ok = q.put[i] === s;
    b.disabled = true; b.classList.remove('sel'); b.classList.add(ok ? 'y' : 'n'); $('.num', b).textContent = i + 1;
    b.insertAdjacentHTML('beforeend', ok ? ic('ok', live ? 'draw' : '') : `<span class="you">you said ${q.put.indexOf(s) + 1}</span>`); wrap.append(b);
  });
  live ? flip(rows, run) : run();
};

/* ---------- result ---------- */
const result = () => {
  const miss = S.log.filter(l => !l.ok), pc = Math.round(100 * S.right / S.n);
  setBar(backTo(S.deck === 'mixed' ? '#/' : '#/' + S.deck, S.deck === 'mixed' ? 'Contents' : DECKS[S.deck].n), '', 'Result');
  hero = null; view.className = 'has-dock';
  view.innerHTML = `<div class="result"><div class="score"><b id="big">${S.right}</b><p>of ${S.n} right on the first try, ${pc}% in ${clock(S.end)}</p></div>
    <div class="marks" aria-hidden="true">${S.log.map(l => `<i class="${l.ok ? '' : 'x'}"></i>`).join('')}</div>
    <div class="dock" style="justify-content:center">${miss.length ? '<button class="btn go" data-act="misses">Practise the misses</button>' : ''}<button class="btn ${miss.length ? '' : 'go'}" data-act="again">Go again</button></div>
    ${miss.length ? `<div><h2 style="margin-bottom:12px">What to fix</h2>${miss.map(({q, said}) => {
      const p = q.img || q.pics?.[q.a];
      return `<div class="miss ${p ? '' : 't'}">${p ? `<button class="shot" data-zoom="${p}:0:-1" aria-label="Enlarge">${frame(p, {cover: q.cover === 2 ? 2 : 0, hit: q.hit})}</button>` : ''}<div><p><b>${q.name}</b>${q.quote ? `: ${q.quote}` : q.k[0] === 's' ? `. ${q.ask}` : ''}</p>${q.type === 'order' ? `<p>${q.right.join(', then ')}.</p>` : ''}<p class="sm">You said: ${esc(said)}</p></div></div>`;
    }).join('')}</div>` : '<p class="center">Nothing to fix. These come back when they are due.</p>'}</div>`;
  if (!calm.matches) {
    const t0 = performance.now(), big = $('#big'), end = S.right, tick = t => { const k = Math.min(1, (t - t0) / 700); big.textContent = Math.round(end * (1 - (1 - k) ** 3)); if (k < 1 && big.isConnected) requestAnimationFrame(tick); };
    big.textContent = 0; requestAnimationFrame(tick);
    $$('.marks i').forEach((m, i) => anim(m, [{transform: 'scale(0)'}, {transform: 'none'}], {duration: 300, delay: 120 + Math.min(i * 22, 900)}));
  }
};
const restart = (only, mode) => {
  const m = mode || S.mode; newRound(S.deck, m, only); R = {...R, mode: m};
  const h = `#/${S.deck}/${m}`; if (location.hash !== h) { history.replaceState(null, '', h); trail[trail.length - 1] = h; }
  ready(picsOf(S.cur), 300).then(() => turn(() => { round(); scrollTo(0, 0); }, {root: view}));
};

/* ================= options and search ================= */
const optsBox = $('#opts'), findBox = $('#find');
let changed = false;
const seg = (label, key, items) => { const i = Math.max(0, items.findIndex(o => o[0] === P[key])); return `<div class="set"><h3>${label}</h3><div class="seg" role="group" aria-label="${label}" style="--n:${items.length};--i:${i}">${items.map(([v, t], j) => `<button data-opt="${key}" data-v="${j}" aria-pressed="${i === j}">${t}</button>`).join('')}</div></div>`; };
const CHOICES = {size: [[10, '10'], [20, '20'], ['All', 'All']], ask: [['name', 'Name the slide'], ['find', 'Find the slide']], by: [['pick', 'Picking'], ['type', 'Typing']], theme: [[null, 'Auto'], ['light', 'Light'], ['dark', 'Dark']]};
const openOpts = () => {
  changed = false;
  $('#opts-in').innerHTML = `<div class="find-top" style="position:static"><h2 id="opts-h" style="flex:1">Options</h2>${iconBtn('close', 'x', 'Close options')}</div>
    ${seg('Questions in a round', 'size', CHOICES.size)}${seg('Tissue atlas asks me to', 'ask', CHOICES.ask)}${seg('Answer names by', 'by', CHOICES.by)}${seg('Colors', 'theme', CHOICES.theme)}
    <div class="center">${R.page === 'round' && S?.cur ? '<button class="link" data-act="fresh">Start a new round</button>&emsp;' : ''}<button class="link" data-act="erase">Erase my progress</button></div>`;
  optsBox.showModal();
};
optsBox.addEventListener('close', () => { if (changed && R.page === 'round' && S?.cur) restart(); else if (changed) { drop(); if (R.page !== 'plate') show(); } changed = false; });
const paintTheme = () => {
  P.theme ? root.dataset.theme = P.theme : delete root.dataset.theme;
  $('#tc').content = getComputedStyle(document.body).backgroundColor;
};
const setTheme = v => { P.theme = v; save(); if (document.startViewTransition && !calm.matches && !$('dialog[open]')) document.startViewTransition(paintTheme).finished.then(paintTheme, () => {}); else paintTheme(); setTimeout(paintTheme, 300); };

const q$ = $('#find-q'), r$ = $('#find-r');
const lit = (text, words) => words.reduce((s, w) => s.replace(new RegExp(`(?<![<\\w/])(${w.replace(/[^\w]/g, '\\$&')})`, 'i'), '<mark>$1</mark>'), text);
const runFind = () => {
  const v = q$.value.trim(), hits = search(v);
  r$.innerHTML = !v ? `<p class="sm">Try one of these</p><div class="hs" style="flex-wrap:wrap">${['kidney', 'trachea', 'skin', 'tendon', 'histamine', 'safranin'].map(w => `<button class="chip" data-try="${w}">${w}</button>`).join('')}</div>`
    : hits.length ? hits.map((h, i) => `<a href="#/${h.deck}/${h.t.id}" aria-selected="${!i}">${h.t.img[0] ? frame(h.t.img[0], {lazy: 1}) : `<span class="frame" style="background:${DYE[h.t.rows.find(r => r[2])?.[2]] || 'var(--hem)'}"></span>`}<span><b>${lit(h.t.n, h.words)}</b>${h.row ? `<span class="sm">${h.row[0]}: ${lit(h.row[1], h.words)}</span>` : ''}</span></a>`).join('')
    : `<p>Nothing in your slides matches \u201c${esc(v)}\u201d. Try an organ, a cell or a dye.</p>`;
};
const openFind = () => { if (findBox.open) return; q$.value = ''; runFind(); findBox.showModal(); q$.focus(); };
q$.addEventListener('input', runFind);
q$.addEventListener('keydown', e => {
  const l = $$('a', r$), at = l.findIndex(a => a.getAttribute('aria-selected') === 'true');
  if (e.key === 'Enter' && l[at]) { e.preventDefault(); l[at].click(); }
  if (/^Arrow(Up|Down)$/.test(e.key) && l.length) { e.preventDefault(); const n = (at + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length; l.forEach((a, i) => a.setAttribute('aria-selected', i === n)); l[n].scrollIntoView({block: 'nearest'}); }
});
[optsBox, findBox].forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

/* ================= events ================= */
const act = {
  find: openFind, opts: openOpts, next: () => next(), idk: () => answer(null),
  close: b => b.closest('dialog').close(),
  theme: () => setTheme((P.theme || (night.matches ? 'dark' : 'light')) === 'dark' ? 'light' : 'dark'),
  leave: () => up(R.deck === 'mixed' ? '#/' : '#/' + R.deck),
  hint: b => { S.hint = true; const h = b.parentElement; h.innerHTML = `<p class="sm"><i>Hint.</i> ${S.cur.hint}</p>`; anim(h, [{opacity: 0, transform: 'translateY(-4px)'}, {opacity: 1, transform: 'none'}]); },
  more: b => { $('.clip', sheet).classList.add('open'); b.hidden = true; view.style.setProperty('--sheet', sheet.offsetHeight + 'px'); },
  cover: b => { coverNotes = !coverNotes; b.textContent = coverNotes ? 'Show notes' : 'Cover notes'; b.setAttribute('aria-pressed', coverNotes);
    if (!coverNotes) { $$('.plate .hid').forEach(h => h.classList.add('shown')); setTimeout(() => { if (R.page === 'plate' && !coverNotes) $('.plate').innerHTML = plateHTML(); }, 460); } else { const p = $('.plate'); p.innerHTML = plateHTML(); $$('.hid', p).forEach(h => { h.style.transition = 'none'; h.classList.add('shown'); void h.offsetWidth; h.style.transition = ''; h.classList.remove('shown'); }); } },
  misses: () => restart(S.log.filter(l => !l.ok).map(l => l.q.k), 'learn'), again: () => restart(),
  fresh: () => { changed = true; optsBox.close(); },
  erase: b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to erase everything'; return; } wipe(); drop(); hero = null; changed = false; optsBox.close(); go('#/'); }
};
document.addEventListener('click', e => {
  const un = e.target.closest('.hid:not(.shown)'); if (un) { un.classList.add('shown'); un.removeAttribute('role'); un.removeAttribute('tabindex'); return; }
  const a = e.target.closest('a[data-back]'); if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); up(a.getAttribute('href')); return; }
  const l = e.target.closest('a[href^="#"]'); if (l) { if (l.getAttribute('href') === '#view') { e.preventDefault(); view.focus(); } else if (l.closest('dialog')) l.closest('dialog').close(); return; }
  const b = e.target.closest('button,[data-act]'); if (!b) return; const d = b.dataset;
  if (d.act) act[d.act]?.(b);
  else if (d.ans) { if (S.fb && S.cur.type === 'find') zoom(S.cur.pics[d.ans], 0, -1, b.querySelector('.ph')); else answer(+d.ans); }
  else if (d.hero) { b.classList.add('sel'); const q = hero.q; newRound('mixed', 'learn', null, q); hero = {q}; location.hash = '#/mixed/learn'; const wait = setInterval(() => { if (R.page === 'round' && stage?.isConnected) { clearInterval(wait); hero = null; setTimeout(() => answer(+d.hero), calm.matches ? 0 : 260); } }, 30); }
  else if (d.put) place(d.put);
  else if (d.zoom) { const [i, c, h] = d.zoom.split(':'); zoom(i, +c, +h, b.querySelector('.ph') || b.closest('.lab')?.querySelector('.ph')); }
  else if (d.step) step(+d.step);
  else if (d.pick) {
    P.sets[R.deck] = d.pick; save(); if (resumable()?.deck === R.deck) { drop(); $('.dock .go').textContent = 'Learn'; }
    $$('.chip', view).forEach(c => c.setAttribute('aria-pressed', c === b)); b.scrollIntoView({inline: 'center', block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth'});
    const list = $('#list'); anim(list, [{opacity: 1}, {opacity: 0}], {duration: 90}).then(() => { list.innerHTML = listFor(R.deck); anim(list, [{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 280}); });
  }
  else if (d.peel) { const i = d.peel, j = +d.j; opened[i] = [...(opened[i] || []), j]; buzz(6); $$(`#lab-${i} .cv[data-j="${j}"]`).forEach(c => anim(c, [{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateY(-8px) scale(.94)'}], {duration: 240}).then(() => c.remove())); const t = $(`#lab-${i} [data-lab]`); if (t) t.textContent = 'Cover again'; }
  else if (d.lab) { const i = d.lab, el = $('#lab-' + i); if (opened[i]?.length) { opened[i] = []; el.innerHTML = labBlock(i); $$('.cv', el).forEach(c => anim(c, [{opacity: 0, transform: 'scale(.9)'}, {opacity: 1, transform: 'none'}], {duration: 220})); } else $$('.cv', el).forEach(c => c.click()); }
  else if (d.opt) { const v = CHOICES[d.opt][d.v][0]; if (P[d.opt] === v) return; b.parentElement.style.setProperty('--i', d.v); [...b.parentElement.children].forEach(x => x.setAttribute('aria-pressed', x === b)); if (d.opt === 'theme') setTheme(v); else { P[d.opt] = v; save(); changed = true; } }
  else if (d.try) { q$.value = d.try; runFind(); q$.focus(); }
});
document.addEventListener('submit', e => { e.preventDefault(); const v = $('#typed')?.value.trim(); if (v) answer(v); else $('#typed')?.focus(); });
addEventListener('keydown', e => {
  if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/INPUT/.test(e.target.tagName))) { e.preventDefault(); if (!$('dialog[open]')) openFind(); return; }
  if ($('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey || /INPUT/.test(e.target.tagName)) return;
  if (/^(Enter| )$/.test(e.key) && e.target.matches?.('.hid')) { e.preventDefault(); e.target.click(); return; }
  const pickAt = /^[1-8]$/.test(e.key) ? +e.key - 1 : /^[a-h]$/i.test(e.key) ? abc.indexOf(e.key.toLowerCase()) : -1;
  if (pickAt >= 0 && !(S?.fb && R.page === 'round')) $$('[data-ans],[data-put],[data-hero]', view)[pickAt]?.click();
  else if (e.key === 'Enter' && R.page === 'round' && S?.fb && !e.target.matches?.('button,a')) next();
  else if (e.key === 'ArrowRight') R.page === 'plate' ? step(1) : R.page === 'round' && S?.fb && next();
  else if (e.key === 'ArrowLeft' && R.page === 'plate') step(-1);
  else if (e.key === 'Escape' && R.page !== 'home') $('[data-back],[data-act=leave]', bar)?.click();
});
document.addEventListener('visibilitychange', () => { if (R.page !== 'round' || !S || S.end) return; if (document.hidden) pause(); else S.at = Date.now(); });
addEventListener('pagehide', () => { if (R.page === 'round') pause(); });
phone.addEventListener('change', () => { if (R.page === 'round' && S?.cur) round(); else if (R.page === 'home') home(), meters(); });
night.addEventListener('change', paintTheme);

/* ================= start ================= */
paintTheme(); show();
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
