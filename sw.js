const V = 'sotw-e2e25eb1cd';
const DATA = ['https://sotw-promo.pages.dev/', 'https://cr8on1.github.io/surf-map/']; // the promo and swell-map addresses when they live on other sites
const SHELL = ['./', 'index.html', 'app.js', 'theme.js', 'theme.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'logo.png', 'share-qr.svg', 'fonts/amatic-sc-700.woff2', 'fonts/josefin-slab-400.woff2', 'fonts/josefin-slab-700.woff2'];
// Install only a complete, matching set: each file is asked for by version, and the page, app and theme must carry this
// version's stamp (build.py adds it). During a deploy a server can still hand out old files; then this install fails, the
// phone keeps the version it has, and it tries again the next time the app opens.
const STAMPED = ['./', 'index.html', 'app.js', 'theme.js'];
const grab = async (c, u) => {
  const r = await fetch((u === 'index.html' ? './' : u) + '?v=' + V, { cache: 'reload' }); // './' is the same page; Cloudflare redirects index.html to it
  if (!r.ok || (STAMPED.includes(u) && !(await r.clone().text()).includes(V))) throw new Error('not ready: ' + u);
  await c.put(u, r);
};
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => grab(c, u)))).then(() => self.skipWaiting())); });
// Only this app's old caches go: other apps on the same site (the other brand, the owner app) keep theirs.
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k.replace(/[^-]+$/, '') === V.replace(/[^-]+$/, '')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // promo and swell map (on this site or their own): always fresh; last copy if offline
  const same = u.origin === location.origin;
  if ((same && (u.pathname.endsWith('promo.json') || u.pathname.startsWith('/surf-map/'))) || DATA.some(d => r.url.startsWith(d))) {
    const key = u.origin + u.pathname;
    e.respondWith(fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(key, copy)); } return res; }).catch(() => caches.match(key)));
    return;
  }
  if (u.origin !== location.origin) return; // forecast and GitHub calls go straight to the network
  e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
});
