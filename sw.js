// سرویس‌ورکر جعبه لایتنر — کش کردن فایل‌ها برای کارکرد آفلاین
var CACHE_NAME = "leitner-farhangian-v1";
var PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./logo.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", function(event){
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache){ return cache.addAll(PRECACHE_URLS); })
      .then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k!==CACHE_NAME; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function(event){
  if(event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then(function(cached){
      if(cached){
        // به‌روزرسانی نسخهٔ کش در پس‌زمینه، بدون معطل‌کردن پاسخ فعلی
        event.waitUntil(
          fetch(event.request).then(function(res){
            if(res && res.status===200){
              return caches.open(CACHE_NAME).then(function(cache){ return cache.put(event.request, res.clone()); });
            }
          }).catch(function(){})
        );
        return cached;
      }
      return fetch(event.request).then(function(res){
        if(res && res.status===200 && event.request.url.indexOf(self.location.origin)===0){
          var resClone = res.clone();
          caches.open(CACHE_NAME).then(function(cache){ cache.put(event.request, resClone); });
        }
        return res;
      }).catch(function(){
        return caches.match("./index.html");
      });
    })
  );
});
