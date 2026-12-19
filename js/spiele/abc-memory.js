// Buchstaben (Frosch): Memory – Buchstabe ↔ Anlaut-Bild. Ohne Text-Leiste, mit Ton beim Aufdecken.
import { registriere } from './registry.js';
import { memorySpiel } from './memory.js';
import { froschKopf, froschCtx } from './frosch-kopf.js';
import { memoryAuswahl } from '../buchstaben.js';
import { sage } from '../ton.js';

const ANSAGE = ['Finde die Paare!'];

registriere({
  id: 'abc-memory',
  fach: 'buchstaben',
  thema: 'Buchstaben-Memory',
  titel: 'Buchstaben-Memory',
  icon: 'bilder/karten.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    const { BUCHSTABEN } = ctx.inhalte;
    const auswahl = () => memoryAuswahl(BUCHSTABEN, ctx.speicher.buchstaben());
    const anzahl = auswahl().length;
    const nachB = new Map(BUCHSTABEN.map(x => [x.b, x]));
    const flaeche = document.createElement('div');
    flaeche.className = 'frosch-memory'; // größere Karten: 3 Spalten
    container.replaceChildren(froschKopf(ANSAGE), flaeche);
    sage(ANSAGE);
    return memorySpiel(flaeche, ctx, {
      ohneLeiste: true,
      anzahl,
      paareFuer: n => auswahl().slice(0, n).map(x => ({
        id: x.b, a: `<b class="abc">${x.b}</b>`, b: `<img src="${x.bild}" alt="${x.wort}">`,
      })),
      beimAufdecken: karte => {
        const x = nachB.get(karte.paarId);
        sage(karte.seite === 'a' ? [{ laut: x.b }] : [x.wort]); // ohne Aufnahme bleibt der Buchstabe still
      },
    });
  },
});
