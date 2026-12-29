/* Blurbo in 3D, for the live game. index.html loads this after the board is up; if anything here fails, the 2D drawing stays.

   RIG   one persistent character (head, torso, legs, two hose arms, two gloves, puddle) driven by a "state". A state comes from
           convert(svg)       any 2D figure in blurbo.json, read part by part and lifted into 3D automatically, or
           nativeState(pose)  a pose written for the rig in blurbo3d.json (joint angles and hand positions).
   B3    the small stage in the game: canvas, camera, looks, caching, falling back to 2D.
   Units are the drawing's own pixels: x right, y up from the ruled line, z toward the player.
   Holiday outfits come straight from blurbo.json defs (tools/blurbo.py set ...): nothing to do here. */
const RIG = (() => {
const T = THREE, N = 28, HS = .615, NECK = 200.04;
const V = (x, y, z) => new T.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const C = { ink: 0x141310, suit: 0x26397f, pants: 0x1d2a62, glove: 0xfdfbf4, gold: 0xe0a526, rim: 0x3d4f8a };

/* ---------- SVG helpers ---------- */
let PARTS = {};
let CSS = '', FIT = { color: '#22306b', robe: false, hat: [], over: [] };
function setParts(defs) {
  const d = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + defs + '</svg>', 'image/svg+xml').documentElement, S = new XMLSerializer();
  PARTS = {}; CSS = ''; for (const c of d.children) { if (c.tagName === 'style') CSS += c.textContent; else if (c.id) PARTS[c.id] = S.serializeToString(c); }
  const over = id => { const g = [...d.children].find(c => c.id === id); return g && [...d.children].some(c => c.id === id + '__base') ? [...g.children].filter(c => c.getAttribute('href') !== '#' + id + '__base').map(c => S.serializeToString(c)) : []; };
  const m = CSS.match(/22306b"\]\s*\{\s*stroke:\s*(#[0-9a-f]{3,8})/i);
  FIT = { color: m ? m[1] : '#22306b', robe: !!m, hat: over('hd'), over: over('torso') };
}
function needed(markup, got = {}) {
  for (const m of markup.matchAll(/(?:href="|url\()#([\w-]+)/g)) if (PARTS[m[1]] && !got[m[1]]) { got[m[1]] = PARTS[m[1]]; needed(PARTS[m[1]], got); }
  return got;
}
function raster(markup, box, scale) {
  const w = Math.max(2, Math.round(box[2] * scale)), h = Math.max(2, Math.round(box[3] * scale));
  const src = `<svg xmlns="http://www.w3.org/2000/svg" id="bl" width="${w}" height="${h}" viewBox="${box.join(' ')}">${CSS ? `<style>${CSS}</style>` : ''}<defs>${Object.values(needed(markup)).join('')}</defs>${markup}</svg>`;
  return new Promise(ok => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const im = new Image();
    im.onload = () => { c.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0, w, h); ok(c); };
    im.onerror = () => ok(c);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  });
}
const lab = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
lab.setAttribute('viewBox', '0 -24 200 340'); lab.style.cssText = 'position:absolute;width:200px;height:340px;left:-9999px;top:0;visibility:hidden';
const I = () => new DOMMatrix();
const own = el => { const l = el.transform && el.transform.baseVal, m = l && l.numberOfItems ? l.consolidate().matrix : null; return m ? new DOMMatrix([m.a, m.b, m.c, m.d, m.e, m.f]) : I(); };
const ap = (M, x, y) => { const p = M.transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; };
const mstr = M => `matrix(${[M.a, M.b, M.c, M.d, M.e, M.f].map(v => +v.toFixed(5)).join(' ')})`;
const href = el => (el.getAttribute('href') || '').slice(1);

/* ---------- body profile, shared by the meshes and by the depth guesses ---------- */
const SUIT = [[117, 9], [118.6, 22], [121, 30], [125, 34.5], [128, 36], [140, 37], [160, 38.8], [180, 40.6], [196, 42], [202, 41.5]]; let TW = SUIT;
const torsoW = y => { if (y < TW[0][0] || y > TW[TW.length - 1][0]) return 0; for (let i = 1; i < TW.length; i++) if (y <= TW[i][0]) return mix(TW[i - 1][1], TW[i][1], (y - TW[i - 1][0]) / (TW[i][0] - TW[i - 1][0])); return 0; };
const torsoD = y => torsoW(y) * .66;
const bez = (a, b, c, d, t) => { const s = 1 - t; return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d; };
const HEADP = []; for (let i = 0; i <= 40; i++) { const t = i / 40; HEADP.push([bez(0, 28, 48, 48, t), bez(40, 76, 112, 152, t)]); } for (let i = 1; i <= 24; i++) { const t = i / 24; HEADP.push([bez(48, 48, 27, 0, t), bez(152, 190, 212, 212, t)]); }
const headR = y => { if (y <= 40 || y >= 212) return 0; for (let i = 1; i < HEADP.length; i++) if (y <= HEADP[i][1]) { const a = HEADP[i - 1], b = HEADP[i]; return mix(a[0], b[0], (y - a[1]) / ((b[1] - a[1]) || 1)); } return 0; };
const torsoZ = (x, y) => { const w = torsoW(y), q = Math.abs(x - 100) / (w || 1); return w && q < 1 ? torsoD(y) * Math.sqrt(1 - q * q) : -1; };

/* ---------- geometry ---------- */
class Hose {           // a tube that can be re-posed every frame
  constructor(n, radial, radius) {
    this.n = n; this.k = radial; this.r = radius;
    const g = this.g = new T.BufferGeometry(), v = n * (radial + 1) + 2, ix = [];
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(v * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(v * 3), 3));
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    for (let j = 0; j < radial; j++) { ix.push(v - 2, j + 1, j); const o = (n - 1) * (radial + 1); ix.push(v - 1, o + j, o + j + 1); }
    g.setIndex(ix);
  }
  set(P) {
    const { n, k } = this, p = this.g.attributes.position, q = this.g.attributes.normal, t = V(), nn = V(0, 0, 1), b = V(), d = V();
    for (let i = 0; i < n; i++) {
      t.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]); if (t.lengthSq() < 1e-8) t.set(0, 1, 0); t.normalize();
      if (!i && Math.abs(t.z) > .9) nn.set(1, 0, 0);
      nn.addScaledVector(t, -nn.dot(t)); if (nn.lengthSq() < 1e-6) nn.set(t.y, -t.x, .01); nn.normalize(); b.crossVectors(t, nn);
      const r = this.r(i / (n - 1));
      for (let j = 0; j <= k; j++) { const a = j / k * Math.PI * 2, o = i * (k + 1) + j; d.copy(nn).multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)); q.setXYZ(o, d.x, d.y, d.z); p.setXYZ(o, P[i].x + d.x * r, P[i].y + d.y * r, P[i].z + d.z * r); }
    }
    const e = n * (k + 1); p.setXYZ(e, P[0].x, P[0].y, P[0].z); p.setXYZ(e + 1, P[n - 1].x, P[n - 1].y, P[n - 1].z);
    d.subVectors(P[0], P[1]).normalize(); q.setXYZ(e, d.x, d.y, d.z); d.subVectors(P[n - 1], P[n - 2]).normalize(); q.setXYZ(e + 1, d.x, d.y, d.z);
    p.needsUpdate = q.needsUpdate = true; this.g.computeBoundingSphere();
  }
}
const curve = (pts, n = N) => { const c = new T.CatmullRomCurve3(pts, false, 'centripetal'); return c.getSpacedPoints(n - 1); };
const hose = (a, b, c, n = N) => new T.QuadraticBezierCurve3(a, b, c).getSpacedPoints(n - 1);

// Any flat drawing becomes a puffy solid: thickness follows the distance to its own outline.
function puff(canvas, box, scale, thick, lathe) {
  const step = lathe ? .9 : box[2] * box[3] > 9000 ? 1.15 : .8, W = Math.ceil(box[2] / step) + 1, H = Math.ceil(box[3] / step) + 1;
  const px = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data, A = new Float32Array(W * H), D = new Float32Array(W * H);
  const at = (x, y) => { const i = Math.round(x * step * scale), j = Math.round(y * step * scale); return i < 0 || j < 0 || i >= canvas.width || j >= canvas.height ? 0 : px[(j * canvas.width + i) * 4 + 3] / 255; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = A[y * W + x] = at(x, y); D[y * W + x] = a > .45 ? 1e3 : 0; }
  const rel = (o, x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) D[o] = Math.min(D[o], D[y * W + x] + c); else D[o] = Math.min(D[o], c); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * W + x; if (D[o]) { rel(o, x - 1, y, 1); rel(o, x, y - 1, 1); rel(o, x - 1, y - 1, 1.41); rel(o, x + 1, y - 1, 1.41); } }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const o = y * W + x; if (D[o]) { rel(o, x + 1, y, 1); rel(o, x, y + 1, 1); rel(o, x + 1, y + 1, 1.41); rel(o, x - 1, y + 1, 1.41); } }
  const pos = [], uv = [], ix = [], id = new Int32Array(W * H).fill(-1);
  let Zf = new Float32Array(W * H); for (let o = 0; o < W * H; o++) { const d = D[o] * step; if (d) { const q = 1 - Math.min(1, d / (thick * 1.35)); Zf[o] = thick * Math.sqrt(1 - q * q); } }
  for (let k = 0; k < 3; k++) { const n = new Float32Array(W * H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const o = y * W + x; n[o] = (Zf[o] * 4 + (Zf[o - 1] + Zf[o + 1] + Zf[o - W] + Zf[o + W]) * 2 + Zf[o - W - 1] + Zf[o - W + 1] + Zf[o + W - 1] + Zf[o + W + 1]) / 16; } Zf = n; }
  const z = (x, y) => Zf[y * W + x];
  let row = null; if (lathe) { row = []; for (let y = 0; y < H; y++) { let a = -1, b = -1; for (let x = 0; x < W; x++) if (A[y * W + x] > .45) { if (a < 0) a = x; b = x; } row.push([a, b]); } }
  const zz = (x, y) => { if (!lathe) return z(x, y); const [a, b] = row[y]; if (a < 0 || x < a || x > b) return 0; const h = (b - a) / 2 || 1, q = (x - (a + b) / 2) / h; return h * step * Math.sqrt(Math.max(0, 1 - q * q)) * lathe; };
  for (const s of [1, -1]) {
    id.fill(-1);
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
      const q = [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]; if (!q.some(([a, b]) => A[b * W + a] > .03)) continue;
      const v = q.map(([a, b]) => { const o = b * W + a; if (id[o] < 0) { id[o] = pos.length / 3; pos.push(box[0] + a * step, -(box[1] + b * step), s * zz(a, b)); uv.push(a * step / box[2], 1 - b * step / box[3]); } return id[o]; });
      s > 0 ? ix.push(v[0], v[2], v[1], v[1], v[2], v[3]) : ix.push(v[0], v[1], v[2], v[1], v[3], v[2]);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

/* ---------- materials ---------- */
let envMap = null; const FLOOR = [new T.Plane(V(0, 1, 0), .4)];      // body parts below the ruled line are cut off
function mat({ color = 0xffffff, rough = .6, coat = 0, map = null, clear = false, metal = 0, free = false } = {}) {
  const m = new T.MeshPhysicalMaterial({ color, map, roughness: rough, metalness: metal, clearcoat: coat, clearcoatRoughness: .16, envMap, envMapIntensity: coat ? 1.25 : .55 });
  if (clear === 'solid') m.alphaTest = .5; else if (clear) { m.transparent = true; m.alphaTest = .04; }
  if (!free) m.clippingPlanes = FLOOR; return m;
}
const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

/* ---------- the character ---------- */
let R = null;
async function build() {
  const g = new T.Group(), all = new T.Group(), body = new T.Group(), torso = new T.Group(), head = new T.Group(), skin = new T.Group(); const seg = 40;
  const mesh = (geo, m, par) => { const x = new T.Mesh(geo, m); x.castShadow = true; x.receiveShadow = true; par.add(x); return x; };
  g.add(all); all.add(body); body.add(torso); torso.position.y = 88; torso.add(head); head.position.y = 78; head.add(skin);
  // a white robe needs its ink outline to stand off white paper: the same shape, a touch larger, seen from inside
  const pale = FIT.robe && new T.Color(FIT.color).getHSL({}).l > .6, edge = m => { if (!pale) return; const e = new T.MeshBasicMaterial({ color: C.ink, side: T.BackSide, clippingPlanes: FLOOR }); e.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * 1.5;').replace('#include <common>', '#include <common>'); }; const h = new T.Mesh(m.geometry, e); h.frustumCulled = false; m.add(h); };
  const ink = mat({ color: C.ink, rough: .3, coat: 1 });
  // head
  const hp = (HEADP).map(([r, y]) => new T.Vector2(Math.max(r, .01) * HS, (NECK - y) * HS)).reverse();
  mesh(new T.LatheGeometry(hp, seg), ink, skin);
  const q = []; const sp = (ax, ay, bx, by, cx, cy, dx, dy, n) => { for (let i = q.length ? 1 : 0; i <= n; i++) q.push([bez(ax, bx, cx, dx, i / n), bez(ay, by, cy, dy, i / n)]); };
  sp(100, 52, 96, 36, 97, 28, 104, 20, 6); sp(104, 20, 110, 12, 118, 10.5, 126, 12, 6); sp(126, 12, 142, 16, 140, 34, 126, 33, 8); sp(126, 33, 118, 32, 118, 24, 123, 22.8, 5);
  const qp = curve(q.map(([x, y], i) => V((x - 100) * HS, (NECK - y) * HS, Math.sin(i / q.length * Math.PI) * 3)), 40), qt = new Hose(40, 12, t => mix(4.6, 2.5, smooth(t * 4))); qt.set(qp); mesh(qt.g, ink, skin);
  const ball = mesh(new T.SphereGeometry(3.7, 20, 14), ink, skin); ball.position.copy(qp[39]);
  // face: the 2D face markup laid over the curve of the head
  const fg = new T.BufferGeometry(), fp = [], fu = [], fi = [], F = 56;
  for (let j = 0; j <= F; j++) for (let i = 0; i <= F; i++) { const x = mix(36, 164, i / F), y = mix(52, 212, j / F), r = headR(y), z = Math.sqrt(Math.max(0, r * r - (x - 100) ** 2)); fp.push((x - 100) * HS, (NECK - y) * HS, z * HS + .9); fu.push(i / F, 1 - j / F); if (i < F && j < F) { const a = j * (F + 1) + i, b = a + F + 1; fi.push(a, b, a + 1, a + 1, b, b + 1); } }
  fg.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); fg.setAttribute('uv', new T.Float32BufferAttribute(fu, 2)); fg.setIndex(fi); fg.computeVertexNormals();
  const face = mesh(fg, mat({ clear: true, rough: .45 }), skin); face.castShadow = false;
  // torso: painted front, plain back. A robe outfit brings its own outline, so the body is measured from the drawing.
  const own = PARTS.torso__base ? 'torso__base' : 'torso', use = `<use href="#${own}"></use>`; TW = SUIT;
  if (FIT.robe) { const c = await raster(use, [40, 110, 120, 170], 2), px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, t = []; for (let y = 16; y < c.height; y += 6) { let a = -1, b = 0; for (let x = 0; x < c.width; x++) if (px[(y * c.width + x) * 4 + 3] > 128) { if (a < 0) a = x; b = x; } if (a >= 0) t.push([110 + y / 2, Math.min(100 - 40 - a / 2, b / 2 + 40 - 100) - 3.2]); } t.unshift([117, 9]); if (t.length > 8) TW = t; }
  const Y0 = TW[0][0], Y1 = TW[TW.length - 1][0], BX = [44, 112, 112, Y1 - 108], PX = 512 / 112;
  const sheet = () => { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(BX[3] * PX); const x = c.getContext('2d'); x.fillStyle = FIT.color; x.fillRect(0, 0, 512, c.height); x.setTransform(PX, 0, 0, PX, -44 * PX, -112 * PX); return [c, x]; };
  const [front, cx] = sheet(); cx.drawImage(await raster(use, BX, PX), 44, 112, 112, BX[3]);
  const [back, cb] = sheet(); cb.strokeStyle = cb.fillStyle = 'rgba(10,14,40,.42)'; cb.lineWidth = .9; cb.beginPath(); cb.moveTo(100, 118); cb.lineTo(100, Y1); cb.stroke(); if (!FIT.robe) { cb.beginPath(); cb.moveTo(100, 178); cb.lineTo(102, 204); cb.lineTo(98, 204); cb.fill(); cb.fillStyle = '#141310'; cb.beginPath(); cb.ellipse(100, 117, 19, 4.5, 0, 0, 7); cb.fill(); }
  const rows = Array.from({ length: 40 }, (_, i) => Y0 + (Y1 - Y0) * Math.pow(i / 39, 1.35)), S = 28;
  for (const [s, c] of [[1, front], [-1, back]]) {
    const P = [], U = [], X = []; rows.forEach((y, r) => { for (let i = 0; i <= S; i++) { const a = Math.PI * i / S, x = -Math.cos(a) * torsoW(y); P.push(x, 196 - y, s * Math.sin(a) * torsoD(y)); U.push((x + 56) / 112, 1 - (y - 112) / BX[3]); if (r && i < S) { const o = r * (S + 1) + i, u = o - S - 1; s > 0 ? X.push(u, o, u + 1, u + 1, o, o + 1) : X.push(u, u + 1, o, u + 1, o + 1, o); } } });
    const o = P.length / 3; P.push(0, 197 - Y1, 0); U.push(.01, .5); for (let i = 0; i < S; i++) { const a = (rows.length - 1) * (S + 1) + i; s > 0 ? X.push(a, o, a + 1) : X.push(a, a + 1, o); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(X); G.computeVertexNormals(); edge(mesh(G, mat({ map: tex(c), rough: .78 }), torso));
  }
  const gold = mat({ color: 0xf0b32e, rough: .28, metal: .75 });
  if (!FIT.robe) for (const [x, y] of [[94, 170], [106, 170], [94, 184], [106, 184]]) { const b = mesh(new T.SphereGeometry(2.7, 16, 10), gold, torso); b.scale.z = .55; b.position.set(x - 100, 196 - y, torsoZ(x, y) + .3); }
  if (!FIT.robe) { const star = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.3 : 5.2; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const pin = mesh(new T.ExtrudeGeometry(star, { depth: 1, bevelEnabled: true, bevelSize: .5, bevelThickness: .5, bevelSegments: 2 }), gold, torso); pin.position.set(-15, 62, torsoZ(85, 134) - .2); pin.rotation.y = -.28; }
  mesh(new T.CylinderGeometry(7.5, 9, 12, 20), ink, torso).position.y = 78;
  // outfit pieces drawn over the head or chest (party hat, scarf, rosette...) become puffy pieces of their own
  const piece = async (svg, par, onHead) => {
    lab.innerHTML = `<g>${svg}</g>`; const b = lab.firstChild.getBBox({ stroke: true }), q = 4, box = [b.x - q, b.y - q, b.width + 2 * q, b.height + 2 * q]; lab.innerHTML = ''; if (!b.width || !b.height) return;
    const c = await raster(svg, box, 4), big = Math.min(b.width, b.height), g = puff(c, box, c.width / box[2], clamp(big * .3, 1.4, 12)), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (onHead ? 0 : 0), y = -p.getY(i); let z = p.getZ(i); if (onHead) { const rr = headR(y), d = Math.abs(x - 100); z += big > 12 ? 5 : rr > d ? Math.sqrt(rr * rr - d * d) + 1 : 0; p.setXYZ(i, (x - 100) * HS, (NECK - y) * HS, z * HS); } else p.setXYZ(i, x - 100, 196 - y, z + Math.max(0, torsoZ(x, y)) + 1.2); }
    p.needsUpdate = true; g.computeVertexNormals(); mesh(g, mat({ map: tex(c), clear: 'solid', rough: .6 }), par);
  };
  for (const s of FIT.hat) await piece(s, skin, true); if (FIT.over.length) await piece(FIT.over.join(''), torso, false);
  // legs, shoes
  const pants = mat({ color: FIT.robe ? new T.Color(FIT.color) : C.pants, rough: .8 }), legs = [], shoes = [], strands = [];
  for (const s of [-1, 1]) { const h = new Hose(16, 20, t => mix(11.4, 9, t)); mesh(h.g, pants, body); legs.push(h); const sh = new T.Group(); body.add(sh); const toe = mesh(new T.SphereGeometry(1, 28, 18), ink, sh); toe.scale.set(11.5, 9, 18); toe.position.set(0, 2, 7); const cu = mesh(new T.CylinderGeometry(9.8, 10.4, 7, 24), pants, sh); cu.position.y = 14; shoes.push(sh); const st = new Hose(14, 14, t => 3 + 8 * Math.pow(Math.abs(t - .42) * 1.7, 2)); const sm = mesh(st.g, ink, body); sm.visible = false; strands.push([st, sm]); }
  // arms, gloves
  const suit = mat({ color: FIT.robe ? new T.Color(FIT.color) : C.suit, rough: .74 }), white = mat({ color: C.glove, rough: .55 }), line = new T.MeshBasicMaterial({ color: C.ink }), arms = [], hands = [];
  for (const s of [-1, 1]) {
    const h = new Hose(N, 18, () => 6.7); const am = mesh(h.g, suit, torso); edge(am); arms.push([h, am]);
    const H = new T.Group(); torso.add(H); const kinds = {}, sph = (r, p, sx, sy, sz, par) => { const m = mesh(new T.SphereGeometry(r, 26, 18), white, par); m.position.set(...p); m.scale.set(sx, sy, sz); return m; };
    const fin = (a, b, r, par) => { const nf = 26, h2 = new Hose(nf, 16, t => r * (t > .74 ? Math.sqrt(Math.max(.012, 1 - ((t - .74) / .26) ** 2)) : 1)); h2.set(hose(V(...a), V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] + 1.6), V(...b), nf)); mesh(h2.g, white, par); };
    const cuff = mesh(new T.TorusGeometry(6.6, 2.5, 12, 28), white, H); cuff.rotation.x = Math.PI / 2; cuff.position.y = -8;
    const lines = (par, z) => { for (const i of [-1, 0, 1]) { const l = new Hose(6, 6, () => .85); l.set(hose(V(i * 3.7, -3, z - Math.abs(i) * .9), V(i * 4, 0, z + .7 - Math.abs(i) * .9), V(i * 3.7, 3.6, z - Math.abs(i) * .9), 6)); par.add(new T.Mesh(l.g, line)); } };
    const fist = kinds.fist = new T.Group(); sph(10.4, [0, 0, 0], 1, .98, .92, fist); sph(4, [-s * 8.4, -1, 4], 1, 1.25, 1, fist); lines(fist, 9.9);
    const open = kinds.open = new T.Group(); sph(8.6, [0, 0, 0], 1, 1, .72, open); fin([-4.6, 4, 0], [-9, 17, 1], 3.5, open); fin([0, 6, 0], [0, 20.5, 1], 3.6, open); fin([4.6, 4, 0], [9, 17, 1], 3.5, open); fin([-s * 6, -1, 1], [-s * 16, 5, 3], 3.4, open); lines(open, 6.6);
    const pt = kinds.point = new T.Group(); sph(9.4, [0, 0, 0], 1, .96, .9, pt); fin([-s * 3, 5, 0], [-s * 3, 22, 0], 3.6, pt); fin([-s * 6, -1, 2], [-s * 13, 5, 4], 3.3, pt); lines(pt, 8.8);
    for (const k in kinds) H.add(kinds[k]); hands.push({ g: H, kinds });
  }
  // puddle
  const pg = new T.BufferGeometry(), pp = [], pi = [], pa = 90, pr = 12; for (let r = 0; r <= pr; r++) for (let a = 0; a <= pa; a++) { const t = a / pa * Math.PI * 2, e = 1 + .05 * Math.sin(3 * t + 1) + .06 * Math.sin(5 * t) + .025 * Math.sin(9 * t + 2), q2 = r / pr; pp.push(Math.cos(t) * 57 * e * q2, 5 * Math.pow(1 - q2 ** 4, .5), 4 + Math.sin(t) * 33 * e * q2); if (r < pr && a < pa) { const o = r * (pa + 1) + a, b = o + pa + 1; pi.push(o, o + 1, b, o + 1, b + 1, b); } }
  pg.setAttribute('position', new T.Float32BufferAttribute(pp, 3)); pg.setIndex(pi); pg.computeVertexNormals(); const wet = mat({ color: C.ink, rough: .42, coat: .35 }); wet.envMapIntensity = .5; const pud = mesh(pg, wet, g); for (const [x, z, r] of [[66, 26, 4], [74, 34, 2.2], [-64, 30, 3], [-70, 6, 1.8]]) { const d = mesh(new T.SphereGeometry(r, 18, 12), ink, g); d.scale.y = .4; d.position.set(x, .4, z); }
  const drip = new Hose(14, 14, t => mix(3.4, 2.6, t) + 1.6 * smooth((t - .6) * 3) * (t > .86 ? Math.sqrt(Math.max(.02, 1 - ((t - .86) / .14) ** 2)) : 1) - (t > .97 ? 2.4 : 0)); drip.set(hose(V(24, 1, 30), V(25, -10, 33), V(24, -25, 32), 14)); const inkf = mat({ color: C.ink, rough: .3, coat: 1, free: true }); mesh(drip.g, inkf, pud); const dot = mesh(new T.SphereGeometry(3.4, 18, 14), inkf, pud); dot.position.set(37, -16, 32);
  const legacy = new T.Group(); body.parent.add(legacy);
  return { g, all, body, torso, head, skin, face, legs, shoes, strands, arms, hands, pud, extras: legacy };
}

/* ---------- reading an existing 2D figure ---------- */
const HATS = { 'p-hardhat': 1, 'p-chefhat': 1, 'p-strawhat': 1, 'p-gradcap': .9, 'p-headphones': .42 };
const FACEBOX = [36, 52, 128, 160];
async function convert(svg, motion = 'none') {
  lab.innerHTML = svg;
  const f = { body: null, headM: null, face: '', arms: [], gloves: [], lay: [], pud: false, clip: null, legs: false, torso: false }; let run = null, n = 0;
  const push = (el, M, kind = 'mix', attach = '') => { const s = el.outerHTML, m = `<g transform="${mstr(M)}">${s}</g>`; if (kind === 'mix' && run && run.attach === attach) run.m += m; else { const l = { m, order: n, id: kind === 'mix' ? '' : kind, attach, late: !!f.torso, lateH: !!f.headM }; f.lay.push(l); run = kind === 'mix' ? l : null; } };
  const walk = (node, M) => {
    const ch = [...node.children];
    for (let i = 0; i < ch.length; i++) {
      const el = ch[i], tag = el.tagName; n++;
      if (tag === 'use') {
        const id = href(el), m = M.multiply(own(el));
        if (id === 'pud') { f.pud = true; continue; }
        if (id === 'legs' || id === 'torso') { f[id] = true; f.body = m; run = null; continue; }
        if (id === 'gl') { f.gloves.push({ p: ap(m, +el.getAttribute('x') || 0, +el.getAttribute('y') || 0), n }); run = null; continue; }
        push(el, M, id.startsWith('p-') ? id : 'mix'); continue;
      }
      if (tag === 'g') {
        if (el.hasAttribute('clip-path')) f.clip = true;
        const kids = [...el.children]; const m = M.multiply(own(el));
        if (kids.some(k => k.tagName === 'use' && href(k) === 'hd')) { f.headM = m; run = null; for (const k of kids) { const id = k.tagName === 'use' ? href(k) : ''; if (id === 'hd') continue; if (id.startsWith('p-')) push(k, m, id, 'head'); else f.face += k.outerHTML; } run = null; continue; }
        if (kids.length && el.querySelector('use[href="#torso"],use[href="#legs"],use[href="#hd"],use[href="#gl"]')) { walk(el, m); continue; }
        push(el, M); continue;
      }
      if (tag === 'path' && ch[i + 1] && el.getAttribute('stroke-width') === '15' && ch[i + 1].getAttribute('d') === el.getAttribute('d') && f.arms.length < 2) {
        const L = el.getTotalLength(), m = M.multiply(own(el)), pts = []; for (let k = 0; k < N; k++) { const p = el.getPointAtLength(L * k / (N - 1)); pts.push(ap(m, p.x, p.y)); }
        f.arms.push({ pts, late: f.torso, lateH: !!f.headM, n }); i++; n++; run = null; continue;
      }
      push(el, M);
    }
  };
  walk(lab, I());
  const S = { kind: 'old', motion, body: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1 }, torso: [0, 0, 0], head: { x: 0, y: 78, z: 0, r: [0, 0, 0], s: 1 }, arms: [], hands: ['fist', 'fist'], legs: null, feet: null, show: { pud: f.pud, legs: f.legs, torso: f.torso, head: !!f.headM, arms: [false, false] }, clip: f.clip, layers: [], face: null, extras: null };
  const B = f.body || I(), Bi = B.inverse();
  const rz = Math.atan2(B.b, B.a), sx = Math.hypot(B.a, B.b), sy = (B.a * B.d - B.b * B.c) / (sx || 1), o = ap(B, 100, 284); Object.assign(S.body, { x: o[0] - 100, y: 284 - o[1], rz: -rz, sx, sy });
  let headZ = () => -1;
  if (f.headM) {
    const h = Bi.multiply(f.headM), hi = h.inverse(), p = ap(h, 100, NECK), s = Math.hypot(h.a, h.b) / HS;
    S.head = { x: p[0] - 100, y: 196 - p[1], z: 0, r: [0, 0, -Math.atan2(h.b, h.a)], s: h.a * h.d - h.b * h.c < 0 ? -s : s };
    headZ = (x, y) => { const q = ap(hi, x, y), r = headR(q[1]), d = Math.abs(q[0] - 100); return r > d ? Math.sqrt(r * r - d * d) * HS * Math.abs(s) : -1; };
    S.face = raster(f.face, FACEBOX, 4);
  }
  const deep = (x, y, a, b) => Math.max(a ? torsoZ(x, y) : -1, b ? headZ(x, y) : -1);
  for (const a of f.arms) {
    const P = a.pts.map(p => ap(Bi, p[0], p[1])); const end = a.pts[N - 1]; let gl = null, bd = 18; for (const g of f.gloves) { const d = Math.hypot(g.p[0] - end[0], g.p[1] - end[1]); if (!g.used && d < bd) { bd = d; gl = g; } }
    let z = P.map(([x, y], i) => { if (!a.late && f.torso) return -16 * smooth(i / (N - 1) * 3); const d = deep(x, y, a.late, a.lateH); return d < 0 ? 0 : d + 7; });
    for (let k = 0; k < 5; k++) { const q = z.map((v, i) => Math.max(v, (z[Math.max(0, i - 1)] + v + z[Math.min(N - 1, i + 1)]) / 3)); z = q.map((v, i) => (q[Math.max(0, i - 1)] + v * 2 + q[Math.min(N - 1, i + 1)]) / 4); }
    const pts = P.map(([x, y], i) => V(x - 100, 196 - y, z[i] * (a.late ? smooth(.12 + i / (N - 1) * 5) : 1)));
    const side = P[0][0] > 100 ? 1 : 0, slot = S.arms[side] ? 1 - side : side; let hp = null;
    if (gl) { gl.used = true; const q = ap(Bi, ...gl.p); hp = V(q[0] - 100, 196 - q[1], Math.max(pts[N - 1].z, deep(q[0], q[1], a.late, a.lateH) + 8) + 1); gl.z = hp.z; } else hp = null;
    S.arms[slot] = { pts, hand: hp }; S.show.arms[slot] = true;
  }
  for (const g of f.gloves) if (!g.used) f.lay.push({ m: `<use href="#gl" x="${g.p[0]}" y="${g.p[1]}"></use>`, order: g.n, id: 'spare', attach: '', late: f.torso, lateH: !!f.headM });
  const ex = S.extras = new T.Group(); ex.userData.jobs = [];
  for (const l of f.lay) {
    lab.innerHTML = `<g>${l.m}</g>`; let bb; try { bb = lab.firstChild.getBBox({ stroke: true }); } catch (e) { continue; } if (!bb.width && !bb.height) continue;
    const pad = 5, box = [Math.max(-30, bb.x - pad), Math.max(-54, bb.y - pad), 0, 0]; box[2] = Math.min(230, bb.x + bb.width + pad) - box[0]; box[3] = Math.min(330, bb.y + bb.height + pad) - box[1]; if (box[2] < 1 || box[3] < 1) continue;
    const hat = l.attach === 'head' && HATS[l.id];
    ex.userData.jobs.push(raster(l.m, box, 3.2).then(c => {
      const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let hit = 0, all = 0, top = 0, solid = 0;
      for (let y = 2; y < c.height; y += 7) for (let x = 2; x < c.width; x += 7) { const a = px[(y * c.width + x) * 4 + 3]; if (a < 12) continue; all++; if (a > 200) solid++; const w = ap(Bi, box[0] + x / c.width * box[2], box[1] + y / c.height * box[3]), d = deep(w[0], w[1], l.late || l.attach, l.lateH || l.attach); if (d >= 0) { hit++; top = Math.max(top, d); } }
      if (!all) return;
      let z = !l.late && f.torso && !l.attach ? -34 : hit / all > .04 ? top + 7 : 0;
      for (const g of f.gloves) if (g.z !== undefined && g.p[0] > box[0] - 6 && g.p[0] < box[0] + box[2] + 6 && g.p[1] > box[1] - 6 && g.p[1] < box[1] + box[3] + 6 && l.id) z = Math.max(z, g.z + (l.order < g.n ? -4 : 5));
      const glass = solid / all < .3, thick = glass ? .3 : l.id ? clamp(Math.min(bb.width, bb.height) * .28, 2, 15) : 2.6;
      const m = new T.Mesh(puff(c, box, c.width / box[2], thick, hat), mat({ map: tex(c), clear: glass || 'solid', rough: .5, free: true })); m.castShadow = !glass; m.position.set(-100, 284, hat ? 0 : z); if (glass) m.material.depthWrite = false; ex.add(m);
    }));
  }
  lab.innerHTML = ''; await Promise.all(ex.userData.jobs); S.face = S.face && tex(await S.face); return S;
}

/* ---------- poses written for the rig ---------- */
async function nativeState(p) {
  const S = { kind: 'new', motion: p.motion || 'none', body: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, ...p.body }, torso: p.torso || [0, 0, 0], head: { x: 0, y: 78, z: 0, r: p.head || [0, 0, 0], s: 1 }, hands: [p.L.hand || 'fist', p.R.hand || 'fist'], show: { pud: true, legs: true, torso: true, head: true, arms: [true, true] }, extras: new T.Group(), feet: p.feet, hips: p.hips, cam: p.cam, spin: p.spin, orbit: p.orbit, twist: [p.L.twist || 0, p.R.twist || 0], aim: [p.L.aim, p.R.aim] };
  S.arms = [p.L, p.R].map((a, i) => { const s = V(i ? 32 : -32, 64, 0), to = V(...a.to), pts = hose(s, V(...a.via), to); return { pts, hand: to.clone() }; });
  S.face = tex(await raster(p.face, FACEBOX, 4));
  for (const e of p.extras || []) {
    if (e.glass) { const m = new T.Mesh(new T.BoxGeometry(e.glass[0], e.glass[1], 1.6), new T.MeshPhysicalMaterial({ color: 0x9fd8f5, transparent: true, opacity: .2, roughness: .05, envMap, clearcoat: 1 })); m.material.depthWrite = false; m.position.set(...e.at); S.extras.add(m); continue; }
    const c = await raster(e.svg, e.box, 4), m = new T.Mesh(puff(c, e.box, c.width / e.box[2], e.thick || 4), mat({ map: tex(c), clear: 'solid', rough: .45, free: true })); m.castShadow = true; m.position.set(...e.at); if (e.rot) m.rotation.set(...e.rot); if (e.s) m.scale.setScalar(e.s); if (e.ring) m.userData.ring = e.ring; S.extras.add(m);
  }
  return S;
}

/* ---------- applying and blending states ---------- */
const cur = { body: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1 }, torso: [0, 0, 0], head: { x: 0, y: 78, z: 0, r: [0, 0, 0], s: 1 }, hips: [0, 0, 0], feet: [[-12.5, 0, 0], [12.5, 0, 0]], arms: null, twist: [0, 0], aim: [0, 0] };
let from = null, to = null, t0 = 0, dur = 1;
const FEET = [[-12.5, 0, 0], [12.5, 0, 0]], copy = o => JSON.parse(JSON.stringify(o));
const rest = i => ({ pts: hose(V(i ? 32 : -32, 64, 0), V(i ? 52 : -52, 36, 0), V(i ? 44 : -44, 6, 6)), hand: V(i ? 44 : -44, 6, 6) });
function dispose(S) { S.face && S.face.dispose(); S.extras.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.map && o.material.map.dispose(); o.material.dispose(); } }); }
function go(S, now, ms) {
  from = { ...copy({ body: cur.body, torso: cur.torso, head: cur.head, hips: cur.hips, feet: cur.feet, twist: cur.twist, aim: cur.aim }), arms: cur.arms && cur.arms.map(a => ({ pts: a.pts.map(p => p.clone()), hand: a.hand.clone() })) };
  to = S; t0 = now; dur = ms; if (!from.arms) from = null; else from.body.ry += Math.PI * 2 * Math.round((S.body.ry - from.body.ry) / Math.PI / 2);   // turn the short way round
  R.extras.clear(); R.extras.add(S.extras); if (S.face) { R.face.material.map = S.face; R.face.material.needsUpdate = true; } R.face.visible = !!S.face;
  R.pud.visible = S.show.pud; R.head.visible = S.show.head; for (const c of R.torso.children) if (c !== R.head) c.visible = S.show.torso;
  [0, 1].forEach(i => { R.arms[i][1].visible = S.show.arms[i]; const h = R.hands[i]; h.g.visible = S.show.arms[i] && !!(S.arms[i] && S.arms[i].hand); for (const k in h.kinds) h.kinds[k].visible = k === S.hands[i]; R.shoes[i].visible = S.show.legs; });
  R.legs.forEach(l => l.vis = S.show.legs); R.body.children.forEach(m => { if (m.geometry && R.legs.some(l => l.g === m.geometry)) m.visible = S.show.legs; });
}
const L3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
function step(now, still) {
  if (!to) return; const raw = clamp((now - t0) / dur, 0, 1), k = from ? (raw < 1 ? 1 - Math.pow(1 - raw, 3) * Math.cos(raw * 4.2) : 1) : 1, a = from || to, m = still ? 0 : now / 1000;
  for (const q in to.body) cur.body[q] = mix((a.body)[q], to.body[q], k);
  cur.torso = L3(a.torso, to.torso, k); cur.hips = L3(a.hips || [0, 0, 0], to.hips || [0, 0, 0], k); cur.feet = [0, 1].map(i => L3((a.feet || FEET)[i], (to.feet || FEET)[i], k)); cur.twist = L3(a.twist || [0, 0], to.twist || [0, 0], k); cur.aim = to.aim || [0, 0];
  cur.head = { x: mix(a.head.x, to.head.x, k), y: mix(a.head.y, to.head.y, k), z: 0, r: L3(a.head.r, to.head.r, k), s: mix(a.head.s, to.head.s, k) };
  cur.arms = [0, 1].map(i => { const B = to.arms[i] || rest(i), A = from && from.arms ? from.arms[i] : B, h = B.hand || B.pts[N - 1]; return { pts: B.pts.map((p, j) => A.pts[j].clone().lerp(p, k)), hand: (A.hand || A.pts[N - 1]).clone().lerp(h, k) }; });
  // the game's motion names; "calm" (while the player is thinking) keeps them small and slow
  const c = to.calm ? .32 : 1, v = to.calm ? .45 : 1, s = q => Math.sin(m * q * v), mo = to.motion; let px = 0, rz = 0, ry = 0, sy = 1;
  if (mo === 'bob') sy = 1 - Math.abs(s(7)) * .05 * c; else if (mo === 'bounce') sy = 1 + s(9) * .05 * c; else if (mo === 'sway') rz = s(3.4) * .085 * c; else if (mo === 'wiggle') { rz = s(12) * .045 * c; ry = s(6) * .2 * c; } else if (mo === 'shake') px = s(42) * 2 * c; else if (mo === 'float') sy = 1.01 + s(2.4) * .014; else if (mo === 'pulse') sy = 1 + s(6) * .045 * c; else if (mo === 'melt') sy = .95 + s(2.6) * .05 * c; else if (mo === 'stretch') sy = 1.02 + s(4) * .045 * c; else if (mo === 'spin' && !to.calm) ry = m * 7; else sy = 1 + s(2.1) * .008;
  if (!to.calm || mo === 'none') ry += Math.sin(m * .8) * .1; R.all.position.x = px; R.all.rotation.set(0, ry, rz); R.all.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)); const py = 0;
  const b = cur.body; R.body.position.set(b.x, b.y, b.z); R.body.rotation.set(b.rx, b.ry, b.rz); R.body.scale.set(b.sx, b.sy, (Math.abs(b.sx) + Math.abs(b.sy)) / 2 || 1);
  const hip = V(cur.hips[0], 88 + cur.hips[1] + py, cur.hips[2]); R.torso.position.copy(hip); R.torso.rotation.set(cur.torso[0], cur.torso[1], cur.torso[2], 'YXZ');
  R.head.position.set(cur.head.x, cur.head.y, cur.head.z); R.head.rotation.set(cur.head.r[0], cur.head.r[1], cur.head.r[2], 'YXZ'); R.head.scale.set(cur.head.s, Math.abs(cur.head.s), Math.abs(cur.head.s));
  const up = V(0, 1, 0), X = V(), Y = V(), Z = V(), M4 = new T.Matrix4();
  [0, 1].forEach(i => {
    const A = cur.arms[i], P = A.pts, d = V().subVectors(P[N - 1], P[N - 4]); if (d.lengthSq() < .01) d.copy(up); R.arms[i][0].set(P); const H = R.hands[i].g; H.position.copy(A.hand);
    Y.copy(d).normalize(); if (cur.aim[i]) Y.set(...cur.aim[i]).normalize(); Z.set(0, 0, 1); if (Math.abs(Y.z) > .93) Z.set(0, 1, 0); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); M4.makeBasis(X, Y, Z); H.quaternion.setFromRotationMatrix(M4); if (cur.twist[i]) H.rotateY(cur.twist[i]);
    const f = cur.feet[i], fx = f[0], lift = f[1], sg = i ? 1 : -1, h = V(sg * 12, 4, 0).applyEuler(new T.Euler(cur.torso[0] * .25, cur.torso[1] * .5, cur.torso[2])).add(hip), an = V(fx, 15 + lift, f[2]), kn = h.clone().lerp(an, .5); const slack = Math.max(0, 74 - h.distanceTo(an)); kn.z += slack * .9; kn.x += sg * slack * .5; R.legs[i].set(hose(h, kn, an, 16));
    R.shoes[i].position.set(fx, lift, f[2]); R.shoes[i].rotation.set(-lift * .006, sg * .16, 0); const [st, sm] = R.strands[i]; sm.visible = lift > 8 && R.shoes[i].visible; if (sm.visible) st.set(hose(V(fx * .7, 1, 4), V(fx * .85, lift * .4, f[2] * .3 + 4), V(fx, lift - 1, f[2] + 4), 14));
  });
  const e = to.extras; if (e) { const pop = from ? mix(.8, 1, smooth(raw * 2)) : 1; e.scale.setScalar(pop); e.position.y = (1 - pop) * 120; for (const c of e.children) if (c.userData.ring) { const [r, y, ph, sp] = c.userData.ring, g = ph + m * sp; c.position.set(Math.cos(g) * r, y + Math.sin(g * 2) * 8, Math.sin(g) * r); c.rotation.y = Math.sin(g + m) * .35; } }
}
return { setParts, convert, nativeState, go, step, dispose, get robe() { return FIT.robe; }, async rebuild(env) { envMap = env; if (!lab.isConnected) document.body.append(lab); R = await build(); cur.arms = null; from = to = null; return R.g; } };
})();

/* ================= the stage in the game ================= */
window.B3 = (() => {
  const T = THREE, S = .376, RIGHT = 54, TOP = 34, LINE = 116, EYE = 140, MAX = 60;   // S: css pixels per drawing unit, LINE: the ruled line inside .stage
  let ren, scene, cam, cv, data = { poses: {}, emotes: {}, dances: [] }, on = false, tok = 0, still = false, seen = true, raf = 0, last = 0, W = 0, H = 0, full = 0, slow = 0, frames = 0, onFail = null, line = Promise.resolve();
  const cache = new Map(), view = { az: .26, el: .07, d: 900 }, goal = { ...view };
  const fail = why => { if (!on && !ren) return; on = false; cancelAnimationFrame(raf); if (cv) cv.hidden = true; console.warn('Blurbo 3D off:', why); if (onFail) onFail(); };
  function size() {
    W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2.5)); ren.setSize(W, H, false);
    const fw = 2 * (W - RIGHT), up = LINE - EYE * S + TOP; full = 2 * up; cam.aspect = fw / full; cam.setViewOffset(fw, full, 0, 0, W, H);
  }
  function frame(now) {
    if (!on || !seen || document.hidden) { raf = 0; return; } raf = requestAnimationFrame(frame);
    const dt = now - last; if (dt < 30) return; if (last && dt < 1500) { frames++; if (dt > 130) slow++; if (frames === 90) { if (slow > 60 && !B3.force) return fail('too slow here'); frames = slow = 0; } } last = now;
    const k = 1 - Math.pow(.004, Math.min(.1, dt / 1000)); for (const q in view) view[q] += (goal[q] - view[q]) * k;
    RIG.step(now, still); cam.fov = 2 * Math.atan(full / S / 2 / view.d) * 180 / Math.PI; cam.position.set(Math.sin(view.az) * Math.cos(view.el) * view.d, EYE + Math.sin(view.el) * view.d, Math.cos(view.az) * Math.cos(view.el) * view.d); cam.lookAt(0, EYE, 0); cam.updateProjectionMatrix(); ren.render(scene, cam);
  }
  const wake = () => { if (on && !raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  function state(f) {      // f: {svg, motion} or {pose, motion}; made once, then kept
    const key = f.pose ? 'pose:' + f.pose : f.svg; if (cache.has(key)) { const v = cache.get(key); cache.delete(key); cache.set(key, v); return v; }
    const v = line = line.catch(() => {}).then(async () => { await new Promise(r => setTimeout(r)); return f.pose ? RIG.nativeState(data.poses[f.pose]) : RIG.convert(f.svg, f.motion); }); cache.set(key, v);
    if (cache.size > MAX) { const [k, o] = cache.entries().next().value; cache.delete(k); o.then(s => { if (s !== shown) RIG.dispose(s); }, () => {}); } return v;
  }
  let shown = null;
  async function show(f, calm, ms) {
    const my = ++tok; let s; try { s = await state(f); } catch (e) { return fail(e); } if (my !== tok || !on) return;
    s.motion = f.motion || (f.pose && data.poses[f.pose].motion) || 'none'; s.calm = !!calm; shown = s; const c = s.cam || []; Object.assign(goal, { az: c[0] ?? .26, el: c[1] ?? .07, d: c[2] ?? 900 }); RIG.go(s, performance.now(), still ? 1 : Math.min(420, (ms || 700) * .62)); wake();
  }
  const fits = id => { const p = data.poses[id]; return !!p && !(RIG.robe && (p.feet || Math.abs((p.torso || [0])[0]) > .4)); };      // no kicks or deep bows in a robe
  return {
    force: false, get on() { return on; },
    async init(canvas, BL, poses, reduced, failed) {
      cv = canvas; still = reduced; onFail = failed; data = Object.assign(data, poses); cv.hidden = false;
      ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); ren.setClearColor(0, 0); ren.localClippingEnabled = true; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); fail('context lost'); });
      scene = new T.Scene(); cam = new T.PerspectiveCamera(20, 1, 40, 3000);
      const key = new T.DirectionalLight(0xfff4e0, 2.1), rim = new T.DirectionalLight(0xa9d4ff, 2.4); key.position.set(-170, 330, 260); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -150, right: 150, top: 200, bottom: -120, near: 50, far: 900 }); key.shadow.normalBias = 1.4; key.target.position.set(0, 110, 0); rim.position.set(240, 190, -220); scene.add(new T.HemisphereLight(0xffffff, 0xd9cfb8, 1.9), key, key.target, rim);
      const pm = new T.PMREMGenerator(ren), es = new T.Scene(); es.background = new T.Color(0x4a4d58);      // soft studio panels for the ink to reflect
      for (const [x, y, z, w, h, c, k] of [[-5, 4, 5, 3.2, 5, 0xffffff, 9], [6, 2, 2, 1.6, 6, 0xbcdcff, 7], [0, 8, 0, 6, 4, 0xffffff, 4], [2, 1, -7, 7, 3, 0x9cc6ff, 3]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); }
      const env = pm.fromScene(es, .03).texture; pm.dispose(); RIG.setParts(BL.defs); scene.add(await RIG.rebuild(env));
      size(); new ResizeObserver(size).observe(cv); new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; wake(); }).observe(cv); document.addEventListener('visibilitychange', wake); on = true; return true;
    },
    show, preload(list) { if (on) for (const f of list) state(f).catch(() => {}); },
    // new 3D poses and dances for a moment in the game, in the same shape as the entries in blurbo.json
    emotes: key => (data.emotes[key] || []).filter(fits).map(id => ({ id: '3d-' + id, pose: id, motion: data.poses[id].motion })),
    dances: () => data.dances.filter(d => d.steps.every(s => fits(s.pose))).map(d => ({ ...d, id: '3d-' + d.id })),
    async test(f) { const s = f.pose ? await RIG.nativeState(data.poses[f.pose]) : await RIG.convert(f.svg, f.motion); return { gloves: s.arms.filter(a => a && a.hand).length, head: s.show.head, torso: s.show.torso, props: s.extras.children.length }; },
    async pose(f) { still = true; tok++; const s = await state(f); shown = s; s.motion = 'none'; s.calm = true; const c = s.cam || []; Object.assign(view, { az: c[0] ?? .26, el: c[1] ?? .07, d: c[2] ?? 900 }); Object.assign(goal, view); RIG.go(s, -1e6, 1); wake(); await new Promise(r => setTimeout(r, 160)); }
  };
})();
