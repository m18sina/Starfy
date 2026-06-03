const CACHE_NAME = 'starfy-cache-v1';
const urlsToCache = [
  './',
  './index.html',
  './auth.html',
  './chat.html',
  './detay.html',
  './ilan-ekle.html',
  './profil.html',
  './style.css',
  './script.js'
];

// Service Worker Kurulumu ve Dosyaları Ön Belleğe Alma (Cache)
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Dosyalar ön belleğe alındı (PWA aktif)');
        return cache.addAll(urlsToCache);
      })
  );
});

// Çevrimdışı Çalışma Desteği (İnternet yoksa cache'ten yükle)
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response; // Önbellekte varsa onu ver
        }
        return fetch(event.request); // Yoksa internetten çek
      })
  );
});