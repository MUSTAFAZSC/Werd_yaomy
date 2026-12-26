importScripts('config.js');
if (self.WERD_CONFIG.firebase.apiKey) {
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
                'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  firebase.initializeApp(self.WERD_CONFIG.firebase);
  firebase.messaging(); // بيعرض الإشعارات اللي جاية والموقع مقفول
}
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow(self.registration.scope));
});
// النت الأول، ولو مفيش نت نرجع للنسخة المحفوظة
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const ok = u.origin === location.origin || ['api.alquran.cloud','cdn.jsdelivr.net'].includes(u.hostname);
  if (e.request.method !== 'GET' || !ok) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open('werd-v1').then(x => x.put(e.request, c)); }
    return r;
  }).catch(async () => (await caches.match(e.request)) || Response.error()));
});
