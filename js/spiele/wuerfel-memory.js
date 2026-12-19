// Zahlen (Frosch): Memory – Würfelbild ↔ Zahl 1–6. Beim Aufdecken wird die Zahl gesagt.
import { registriere } from './registry.js';
import { memorySpiel } from './memory.js';
import { froschKopf, froschCtx } from './frosch-kopf.js';
import { wuerfelHtml } from './wuerfel.js';
import { zahlWort } from '../zahlen.js';
import { sage } from '../ton.js';

const ANSAGE = ['Finde die Paare!'];

registriere({
  id: 'wuerfel-memory',
  fach: 'zahlen',
  thema: 'Würfel-Memory',
  titel: 'Würfel-Memory',
  icon: 'bilder/wuerfel.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    const flaeche = document.createElement('div');
    flaeche.className = 'frosch-memory';
    container.replaceChildren(froschKopf(ANSAGE), flaeche);
    sage(ANSAGE);
    return memorySpiel(flaeche, ctx, {
      ohneLeiste: true,
      anzahl: 6,
      paareFuer: n => Array.from({ length: n }, (_, i) => i + 1).map(z => ({
        id: z, a: wuerfelHtml(z), b: `<b class="abc">${z}</b>`,
      })),
      beimAufdecken: karte => sage([zahlWort(karte.paarId)]),
    });
  },
});
