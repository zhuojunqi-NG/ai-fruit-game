const CACHE_NAME = 'ai-fruit-v3';

// 需要缓存的文件列表
const ASSETS = [
  './index.html',
  './manifest.json',
  // MediaPipe 的核心库，必须显式缓存
  'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js',
  'https://cdn.jsdelivr.net/npm/@mediapipe/control_utils/control_utils.js',
  'https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js',
  'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js'
];

self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            // 1. 命中缓存直接返回
            if (cachedResponse) return cachedResponse;

            // 2. 没命中则去网络请求
            return fetch(event.request).then((networkResponse) => {
                // 3. 把请求到的新资源（比如 AI 模型文件）存入缓存
                if (event.request.method === 'GET' && networkResponse.status === 200) {
                    const clone = networkResponse.clone();
                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, clone);
                    });
                }
                return networkResponse;
            });
        })
    );
});