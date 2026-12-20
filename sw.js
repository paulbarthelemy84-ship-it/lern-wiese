// Offline-Speicher der Lern-Wiese.
// WICHTIG: Nach jeder Änderung (z. B. neuer Stoff in inhalte.js) VERSION um eins erhöhen.
const VERSION = 'lernapp-8';

const DATEIEN = [
  './', 'index.html', 'inhalte.js', 'manifest.json', 'css/app.css', 'fonts/andika.woff2',
  'js/app.js', 'js/aufgaben.js', 'js/buchstaben.js', 'js/ton.js', 'js/bilder.js', 'js/belohnung.js', 'js/fibel.js', 'js/speicher.js',
  'js/spiele/alle.js', 'js/spiele/registry.js', 'js/spiele/memory.js', 'js/spiele/memory-logik.js',
  'js/spiele/woerter-memory.js', 'js/spiele/mengen.js', 'js/spiele/huepfer.js', 'js/spiele/teller.js',
  'js/spiele/mal-memory.js', 'js/spiele/mal-memory-paare.js', 'js/spiele/antwort-spiel.js', 'js/spiele/haende.js', 'js/spiele/punktefeld.js',
  'js/spiele/frosch-kopf.js', 'js/spiele/abc-memory.js', 'js/spiele/welches-bild.js', 'js/spiele/welcher-buchstabe.js', 'js/spiele/spuren.js', 'js/spuren.js', 'js/zahlen.js', 'js/spiele/wuerfel.js', 'js/spiele/wuerfel-memory.js', 'js/spiele/wie-viele.js', 'js/spiele/plus-wuerfel.js', 'js/spiele/zahlen-huepfer.js',
  'js/spiele/folge-huepfer.js', 'js/spiele/raketenstart.js', 'js/spiele/zweier-huepfer.js', 'js/spiele/zehner-huepfer.js', 'js/spiele/nachbarzahlen.js', 'js/spiele/verliebte-zahlen.js', 'js/spiele/zahlenhaus.js',
  'bilder/summi.svg', 'bilder/apfel.svg', 'bilder/teller.svg', 'bilder/korb.svg', 'bilder/packung.svg',
  'bilder/stein.svg', 'bilder/karten.svg', 'bilder/deutsch.svg', 'bilder/mathe.svg',
  'bilder/hand.svg', 'bilder/punktefeld.svg', 'bilder/axolotl.svg', 'bilder/frosch.svg', 'bilder/buchstaben.svg', 'bilder/zahlen.svg', 'bilder/anlaut-teddy.svg', 'bilder/anlaut-katze.svg', 'bilder/anlaut-mama.svg', 'bilder/anlaut-papa.svg', 'bilder/anlaut-ufo.svg', 'bilder/anlaut-elefant.svg', 'bilder/anlaut-delfin.svg', 'bilder/anlaut-insel.svg', 'bilder/anlaut-ani.svg', 'bilder/anlaut-leo.svg', 'bilder/anlaut-oma.svg', 'bilder/welches-bild.svg', 'bilder/welcher-buchstabe.svg', 'bilder/spuren.svg', 'bilder/wuerfel.svg', 'bilder/plus-wuerfel.svg', 'bilder/rakete.svg', 'bilder/zweier.svg', 'bilder/zehner.svg', 'bilder/nachbarn.svg', 'bilder/herz.svg', 'bilder/haus.svg',
  'bilder/icon-192.png', 'bilder/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(DATEIEN.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(namen => Promise.all(namen.filter(n => n !== VERSION).map(n => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Erst aus dem Netz (damit neuer Stoff sofort ankommt), ohne Netz aus dem Speicher.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache' }) // beim Server nachfragen, nicht aus dem Browser-Zwischenspeicher
      .then(antwort => {
        if (antwort.ok) { const kopie = antwort.clone(); caches.open(VERSION).then(c => c.put(e.request, kopie)); }
        return antwort;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())),
  );
});
