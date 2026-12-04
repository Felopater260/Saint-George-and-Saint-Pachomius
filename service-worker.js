const CACHE_NAME = "church-pwa-v3";
const APP_SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return cache.addAll(APP_SHELL);
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (cacheNames) {
        return Promise.all(
          cacheNames
            .filter(function (cacheName) {
              return cacheName.startsWith("church-pwa-") &&
                cacheName !== CACHE_NAME;
            })
            .map(function (cacheName) {
              return caches.delete(cacheName);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener("fetch", function (event) {
  const request = event.request;
  const requestUrl = new URL(request.url);

  // لا نتدخل في الطلبات غير التابعة للموقع أو غير طلبات القراءة.
  if (request.method !== "GET" || requestUrl.origin !== self.location.origin) {
    return;
  }

  // صفحات الموقع: نحاول جلب النسخة الأحدث أولاً، ونستخدم المحفوظة عند انقطاع الإنترنت.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(function (response) {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put("./index.html", copy);
            });
          }
          return response;
        })
        .catch(function () {
          return caches.match("./index.html").then(function (cachedPage) {
            return cachedPage || caches.match("./");
          });
        })
    );
    return;
  }

  // ملفات التطبيق: استخدم المحفوظ، وحدّثه في الخلفية.
  event.respondWith(
    caches.match(request).then(function (cachedResponse) {
      const networkUpdate = fetch(request).then(function (networkResponse) {
        if (networkResponse && networkResponse.ok) {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(request, copy);
          });
        }
        return networkResponse;
      }).catch(function () {
        return cachedResponse;
      });

      return cachedResponse || networkUpdate;
    })
  );
});
