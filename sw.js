const CACHE_NAME = 'pupsik-v3';
const ASSETS = [
    './index.html',
    './devlog.html',
    './about.html',
    './css/style.css',
    './js/data.js',
    './js/main.js',
    './favicon.svg',
    './images/Главное меню.jpg',
    './images/Гавка.jpg',
    './images/Гавка.png',
    './images/Фрагмент геплея.jpg',
    './images/Процесс разработки.jpg',
    './images/Фон.jpeg',
    './images/Создатели.jpeg'
];

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
    );
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        )
    );
});

self.addEventListener('fetch', (e) => {
    if (e.request.mode === 'navigate') {
        return;
    }
    e.respondWith(
        caches.match(e.request).then(r => {
            if (r) return r;
            return fetch(e.request).then(resp => {
                if (resp.ok && e.request.url.startsWith(self.location.origin)) {
                    const clone = resp.clone();
                    caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
                }
                return resp;
            });
        })
    );
});
