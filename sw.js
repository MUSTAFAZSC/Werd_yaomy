const CACHE = 'werd-v97';
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const SHELL = ['./', 'config.js', 'pro.js', 'listen.js', 'ui.js', 'more.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'legal.html',
  'https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Amiri:wght@400;700&display=swap',
  ...['app', 'auth', 'firestore'].map(x => `${SDK}${x}-compat.js`)];
const HOSTS = ['api.alquran.cloud', 'cdn.jsdelivr.net', 'api.aladhan.com', 'www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => {
  self.skipWaiting();
  // لو ملف فشل، الباقي يتحفظ عادي
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  // كاشات الموقع القديمة فقط، لأن الدومين ممكن يكون عليه مواقع تانية
  for (const k of await caches.keys()) if (k.startsWith('werd-') && k !== CACHE) await caches.delete(k);
  await clients.claim();
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow(self.registration.scope));
});
// النت الأول، ولو مفيش نت نرجع للنسخة المحفوظة
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !HOSTS.includes(u.hostname))) return;
  if (u.pathname.startsWith('/v1/quran/')) return; // المصحف الكامل محفوظ في IndexedDB
  e.respondWith(fetch(e.request).then(r => {
    // opaque: ملفات الخطوط وFirebase اللي جاية من دومين تاني
    if (r.ok || r.type === 'opaque') { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put(e.request, c)).catch(() => {})); }
    return r;
  }).catch(async () => (await caches.match(e.request, {ignoreVary:true}))
    || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
