/* Офлайн-режим: сначала сеть (чтобы обновления приходили сразу), при её отсутствии — кэш.
   cache: 'no-cache' — не брать устаревшие файлы из HTTP-кэша браузера (GitHub Pages отдаёт max-age=600). */
var CACHE = 'konspekt-v1';
var SHELL = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-512.png', 'content/index.json', 'content/3d.json', 'mehanika/', 'mehanika/index.html', 'mehanika/app.js', 'mehanika/body.js', 'mehanika/doll.js', 'mehanika/myo.js', 'anatomiya/', 'anatomiya/index.html', 'anatomiya/app3.js', 'anatomiya/data.js', 'anatomiya/myo3.js', 'mehanika/life.js', 'mehanika/mech.js', 'mehanika/prop.js', 'mehanika/schema.js', 'mehanika/scenes.js', 'mehanika/spine.js', 'mehanika/hrebet.js', 'mehanika/poses.js', 'mehanika/t/osi.jpg', 'mehanika/t/sust.jpg', 'mehanika/t/tros.jpg', 'mehanika/t/upr.jpg', 'mehanika/t/mysh.jpg', 'mehanika/t/telo.jpg', 'mehanika/t/kart.jpg', 'mehanika/t/ugad.jpg', 'karta/', 'karta/index.html', 'karta/app.js', 'karta/content.js', 'karta/content2.js', 'karta/content3.js', 'karta/fat.js', 'karta/fg.js', 'karta/film.js', 'karta/istoki.js', 'karta/mito.js', 'karta/models.js', 'karta/mozg.js', 'karta/nerv.js', 'karta/notes.js', 'karta/org.js', 'karta/sarc.js', 'karta/st.js'];
/* Тяжёлые 3D-файлы: скачиваются один раз и не зависят от выпуска сайта. Изменил файл — подними номер. */
var HEAVY = 'heavy-3d-6';
var BIG = ['lib/three.min.js', 'anatomiya/model3.js', 'anatomiya/fib3.js', 'anatomiya/mot3.js', 'anatomiya/nerv3.js', 'mehanika/spn.js', 'mehanika/model.js', 'mehanika/fib.js', 'karta/p-aa.jpg', 'karta/p-all.jpg', 'karta/p-fat.jpg', 'karta/p-glc.jpg', 'karta/p-gly.jpg', 'karta/p-ke.jpg', 'karta/p-kr.jpg', 'karta/p-lac.jpg', 'karta/p-mito.jpg', 'karta/p-nerv.jpg', 'karta/p-o2.jpg', 'karta/p-pech.jpg', 'karta/p-ph.jpg', 'karta/p-sarc.jpg'];
function isBig(url) { return BIG.some(function (b) { return url.pathname.slice(-b.length - 1) === '/' + b; }); };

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
      return Promise.all(keys.filter(function (k) { return k !== CACHE && k !== HEAVY; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* В фоне: активация этого не ждёт, иначе сайт завис бы на время загрузки. */
self.addEventListener('message', function (e) {
  if (e.data !== 'heavy') return;
  e.waitUntil(caches.open(HEAVY).then(function (c) {
    return Promise.all(BIG.map(function (u) { return c.match(u).then(function (hit) { return hit || c.add(u).catch(function () {}); }); }));
  }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (isBig(new URL(req.url))) {
    e.respondWith(caches.open(HEAVY).then(function (c) {
      return c.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || fetch(req).then(function (res) { if (res && res.ok) c.put(req, res.clone()); return res; });
      });
    }));
    return;
  }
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
