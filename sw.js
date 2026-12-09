/* Офлайн-режим: сначала сеть (чтобы обновления приходили сразу), при её отсутствии — кэш.
   cache: 'no-cache' — не брать устаревшие файлы из HTTP-кэша браузера (GitHub Pages отдаёт max-age=600). */
var CACHE = 'konspekt-v1';
var SHELL = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-512.png', 'content/index.json', 'karta/', 'karta/index.html', 'karta/st.js', 'karta/fg.js'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); })).then(function () {
        return fetch('content/index.json').then(function (r) { return r.json(); }).then(function (idx) {
          var files = [];
          idx.sections.forEach(function (s) { s.modules.forEach(function (m) { files.push('content/' + m + '.md'); }); });
          return c.addAll(files.map(function (u) { return new Request(u, { cache: 'reload' }); })).then(function () {
            return fetch('content/articles.json').then(function (r) { return r.json(); }).then(function (arts) {
              return c.addAll(['content/articles.json'].concat(arts.map(function (a) { return 'articles/' + a.n + '.html'; })));
            }).catch(function () {});
          });
        }).catch(function () {});
      });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    new Promise(function (resolve) {
      var done = false;
      var timer = setTimeout(function () {
        caches.match(req, { ignoreSearch: true }).then(function (hit) { if (hit && !done) { done = true; resolve(hit); } });
      }, 3500);
      fetch(req, { cache: 'no-cache' }).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        if (!done) { done = true; clearTimeout(timer); resolve(res); }
      }).catch(function () {
        caches.match(req, { ignoreSearch: true }).then(function (hit) {
          if (!done) { done = true; clearTimeout(timer); resolve(hit || new Response('offline', { status: 503 })); }
        });
      });
    })
  );
});
