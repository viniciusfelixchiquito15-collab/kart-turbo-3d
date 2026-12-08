// Service worker do Kart Turbo 3D. Para publicar uma versao nova, mude o numero abaixo.
var VERSAO = 'kt3d-v113';
var ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png', './carros_c50_1.js', './carros_c50_2.js', './carros_c50_3.js', './carros_c50_4.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(ARQUIVOS.filter(function (f) { return f.indexOf('carros_c50_') < 0 })).then(function () { return Promise.all(ARQUIVOS.filter(function (f) { return f.indexOf('carros_c50_') >= 0 }).map(function (f) { return c.add(f).catch(function () {}) })) }) }).then(function () { return self.skipWaiting() }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSAO }).map(function (k) { return caches.delete(k) }));
  }).then(function () { return self.clients.claim() }));
});
// primeiro tenta a internet (para pegar atualizacoes); sem internet usa o que ficou guardado
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(function (r) {
    var copia = r.clone(); caches.open(VERSAO).then(function (c) { c.put(e.request, copia) }); return r;
  }).catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match('./index.html') }) }));
});
