// Keeps the site usable offline. Pages come from the network first, so updates show at once; versioned files come from the cache.
const NAME = 'opekhar-34', V = '?v=34';
const FILES = ['index.html', 'builder.html', 'examples.html', 'privacy.html', 'impressum.html', 'autofill.html', 'me/index.html', 'favicon.svg', 'icons/face.jpg', `data/words.txt${V}`, 'vendor/supabase-2.121.0.js', 'vendor/compromise-two-14.22.0.js',
  ...['fonts', 'base', 'resume', 'home', 'builder', 'me'].map(f => `css/${f}.css${V}`), ...['lead', 'resume', 'home', 'docx', 'pdf', 'score', 'me', 'roles', 'roles-more', 'import', 'improve', 'rewrite', 'adapt', 'fit', 'letter', 'interview', 'meaning', 'human', 'odd', 'sense', 'craft', 'fix', 'words', 'phrases', 'book', 'answers', 'skills', 'proof', 'learner', 'grammar', 'usual', 'work', 'track', 'fields', 'apply', 'builder', 'config', 'cloud', 'examples', 'legal'].map(f => `js/${f}.js${V}`),
  ...['figtree', 'gabarito', 'source-sans-3', 'source-serif-4'].flatMap(f => [`fonts/${f}-latin-wght-normal.woff2`, `fonts/${f}-latin-ext-wght-normal.woff2`, `fonts/pdf/${f}-latin-400.ttf`, `fonts/pdf/${f}-latin-600.ttf`, `fonts/pdf/${f}-latin-700.ttf`]),
  ...['latin-400-normal', 'latin-700-normal', 'latin-ext-400-normal', 'latin-ext-700-normal'].map(f => `fonts/carlito-${f}.woff2`), 'fonts/pdf/carlito-latin-400.ttf', 'fonts/pdf/carlito-latin-700.ttf'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('opekhar-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;            // never touches accounts or the database
  const keep = r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(NAME).then(x => x.put(e.request, c))); } return r; };
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(async () => await caches.match(e.request, { ignoreSearch: true }) || await caches.match(u.pathname.endsWith('/') ? 'index.html' : 'builder.html')));
  else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(keep)));
});
