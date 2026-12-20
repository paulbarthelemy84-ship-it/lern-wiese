// Zahlen (Frosch): Zahlenhaus mit 0 – im Dach wohnt eine Zahl, jedes Stockwerk zerlegt sie in zwei Zahlen.
// Eine Runde = ein Haus, ein Stockwerk nach dem anderen; Dach 3 bis 10 bzw. 20 (Auswahl).
import { registriere } from './registry.js';
import { antwortSpiel } from './antwort-spiel.js';
import { froschKopf, froschCtx } from './frosch-kopf.js';
import { zahlWort, zahlOptionen, zahlenhaus, zahlenhausDach } from '../zahlen.js';
import { sage } from '../ton.js';

function ansage({ haus, i }) {
  const s = haus.stockwerke[i], d = zahlWort(haus.dach);
  const frage = s.luecke === 'rechts' ? `${zahlWort(s.links)} und wie viel sind ${d}?` : `Wie viel und ${zahlWort(s.rechts)} sind ${d}?`;
  return i === 0 ? [`Im Haus wohnt die ${d}.`, frage] : [frage];
}

const fenster = (z, art = '') => `<b class="fenster ${art}">${z ?? ''}</b>`;

/** Haus mit Dach; Stockwerke vor i fertig, i mit Lücke, danach blass (bekannte Zahl, leeres Fenster). */
function hausHtml({ haus, i }) {
  const stock = haus.stockwerke.map((s, k) => {
    if (k < i) return `<span class="stock">${fenster(s.links)}${fenster(s.rechts)}</span>`;
    const l = s.luecke === 'links';
    const art = k === i ? 'luecke' : 'leer';
    return `<span class="stock${k > i ? ' spaeter' : ''}">${l ? fenster(null, art) : fenster(s.links)}${l ? fenster(s.rechts) : fenster(null, art)}</span>`;
  }).join('');
  return `<span class="zahlenhaus" role="img" aria-label="Zahlenhaus ${haus.dach}"><span class="dach"><b>${haus.dach}</b></span>${stock}</span>`;
}

registriere({
  id: 'zahlenhaus',
  fach: 'zahlen',
  thema: 'Zahlenhaus',
  titel: 'Zahlenhaus',
  icon: 'bilder/haus.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    const bis = ctx.bis || 10;
    return antwortSpiel(container, ctx, {
      aufgaben: () => {
        const haus = zahlenhaus(zahlenhausDach(Math.random, bis));
        return haus.stockwerke.map((_, i) => ({ haus, i }));
      },
      zeigeAufgabe(x, flaeche) {
        const kopf = froschKopf(ansage(x), hausHtml(x));
        flaeche.append(kopf);
        x.luecke = kopf.querySelector('.fenster.luecke');
        sage(ansage(x));
        const s = x.haus.stockwerke[x.i];
        const gesucht = s.luecke === 'links' ? s.links : s.rechts;
        return {
          optionen: zahlOptionen(gesucht, { min: 0, max: x.haus.dach }).map(n => ({ wert: n, label: String(n) })),
          richtig: gesucht,
          loesung: '',
        };
      },
      beimRichtig(x) {
        const s = x.haus.stockwerke[x.i];
        x.luecke.textContent = s.luecke === 'links' ? s.links : s.rechts;
        x.luecke.classList.remove('luecke');
        return sage([`${zahlWort(s.links)} und ${zahlWort(s.rechts)} sind ${zahlWort(x.haus.dach)}.`]);
      },
    });
  },
});
