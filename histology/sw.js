/* Keeps the site working offline. Pages and code: newest first, saved copy if the network is slow or gone.
   Pictures and fonts: saved copy first. Raise VERSION when pictures or fonts change. */
const VERSION = 'histology-1';
const FILES = [
  "./",
  "css/style.css",
  "js/app.js",
  "js/data.js",
  "js/quiz.js",
  "js/motion.js",
  "js/viewer.js",
  "manifest.webmanifest",
  "fonts/lmroman10-bold.woff2",
  "fonts/lmroman10-italic.woff2",
  "fonts/lmroman10-regular.woff2",
  "fonts/lmroman17-regular.woff2",
  "fonts/lmroman8-regular.woff2",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon.svg",
  "img/h00.jpg",
  "img/h01.jpg",
  "img/h02.jpg",
  "img/h03.jpg",
  "img/h04.jpg",
  "img/h05.jpg",
  "img/h06.jpg",
  "img/h07.jpg",
  "img/h08.jpg",
  "img/h09.jpg",
  "img/h10.jpg",
  "img/h11.jpg",
  "img/h12.jpg",
  "img/h13.jpg",
  "img/h14.jpg",
  "img/h15.jpg",
  "img/h16.jpg",
  "img/h17.jpg",
  "img/h18.jpg",
  "img/h19.jpg",
  "img/h20.jpg",
  "img/h21.jpg",
  "img/h22.jpg",
  "img/h23.jpg",
  "img/h24.jpg",
  "img/h25.jpg",
  "img/h26.jpg",
  "img/h27.jpg",
  "img/h28.jpg",
  "img/h29.jpg",
  "img/h30.jpg",
  "img/h31.jpg",
  "img/h32.jpg",
  "img/h33.jpg",
  "img/h34.jpg",
  "img/h35.jpg",
  "img/h36.jpg",
  "img/h37.jpg",
  "img/h38.jpg",
  "img/h39.jpg",
  "img/h40.jpg",
  "img/h41.jpg",
  "img/h42.jpg",
  "img/h43.jpg",
  "img/h44.jpg",
  "img/h45.jpg",
  "img/h46.jpg",
  "img/s26.jpg",
  "img/s32.jpg",
  "img/s36.jpg",
  "img/s40.jpg",
  "img/s42.jpg",
  "img/s43.jpg",
  "img/s44.jpg",
  "img/s47.jpg"
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('histology-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const still = /\/(img|fonts|icons)\//.test(u.pathname);
  e.respondWith((async () => {
    const box = await caches.open(VERSION), saved = await box.match(e.request, {ignoreSearch: true});
    if (still && saved) return saved;
    const net = fetch(e.request).then(r => { if (r.ok) box.put(e.request, r.clone()); return r; });
    if (!saved) return net;
    return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 2500))]);
  })());
});
