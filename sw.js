// Service worker do Kart Turbo 3D. Para publicar uma versao nova, mude o numero abaixo.
var VERSAO = 'kt3d-v116';
var ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png', './carros/c50_base.js?v=faccdf2af1'];
// V77: os carros (pasta carros/) ficam num guardado proprio que NAO e apagado a cada versao nova.
// Cada carro e guardado na primeira vez que e baixado. O endereco tem ?v=codigo: carro mudou = endereco novo
// (o jogo apaga sozinho os carros velhos do guardado, ver v77_carros_demanda.js).
var CARROS = 'kt3d-carros';
function ehCarro(u) { return u.indexOf('/carros/') >= 0 || u.indexOf('carros/') === 2; }
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(ARQUIVOS.filter(function (f) { return !ehCarro(f) })) })
    .then(function () { return caches.open(CARROS) })
    .then(function (c) { return Promise.all(ARQUIVOS.filter(ehCarro).map(function (f) { return c.add(f).catch(function () {}) })) })
    .then(function () { return self.skipWaiting() }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSAO && k !== CARROS }).map(function (k) { return caches.delete(k) }));
  }).then(function () { return self.clients.claim() }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  // carros: primeiro o que ja esta guardado; senao baixa da internet e guarda
  if (ehCarro(e.request.url)) {
    e.respondWith(caches.open(CARROS).then(function (c) {
      return c.match(e.request).then(function (m) {
        return m || fetch(e.request).then(function (r) { if (r.ok) c.put(e.request, r.clone()); return r; });
      });
    }));
    return;
  }
  // resto: primeiro tenta a internet (para pegar atualizacoes); sem internet usa o que ficou guardado
  e.respondWith(fetch(e.request).then(function (r) {
    var copia = r.clone(); caches.open(VERSAO).then(function (c) { c.put(e.request, copia) }); return r;
  }).catch(function () {
    return caches.match(e.request).then(function (m) {
      // a pagina do jogo serve de reserva so para abrir a pagina (nunca no lugar de um arquivo .js)
      return m || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error());
    });
  }));
});
