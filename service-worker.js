const CACHE_NAME = "future-warrior-pwa-v4";
const APP_SHELL = [
  "./", "./index.html", "./style.css", "./script.js", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png",
  "./assets/future-warrior-logo.png", "./assets/future-warrior-students.png",
  "./assets/future-warrior-hero.png", "./assets/future-warrior-visual-pack-1.png",
  "./assets/future-warrior-visual-pack-2.png",
  "./assets/future-warrior-motivation.webp", "./assets/future-warrior-study-group.webp",
  "./assets/future-warrior-achievement.webp", "./assets/future-warrior-exam-panels.webp",
  "./assets/future-warrior-study-helper.webp"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok) { const copy=response.clone(); caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy)); }
    return response;
  }).catch(() => caches.match("./index.html"))));
});
