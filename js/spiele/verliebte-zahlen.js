// Zahlen (Frosch): Verliebte Zahlen – welche Zahl ergänzt n auf 10? Immer bis 10, unabhängig von der Auswahl 10/20.
// Zehnerfeld als Hilfe: n rote Punkte, die leeren Felder sind der verliebte Partner.
import { registriere } from './registry.js';
import { antwortSpiel } from './antwort-spiel.js';
import { froschKopf, froschCtx } from './frosch-kopf.js';
import { zahlWort, zahlOptionen, verliebtAufgaben, VERLIEBT_BIS } from '../zahlen.js';
import { sage } from '../ton.js';

const ansage = x => [`Welche Zahl ist in ${zahlWort(x.n)} verliebt?`];

/** Ein oder zwei Zehnerfelder (je 2 × 5), die ersten n Kreise voll. */
function zehnerfelder(n, bis) {
  const felder = [];
  for (let f = 0; f < bis / 10; f++) {
    let kreise = '';
    for (let i = 0; i < 10; i++) kreise += `<i class="${f * 10 + i < n ? 'voll' : ''}"></i>`;
    felder.push(`<span class="zehnerfeld">${kreise}</span>`);
  }
  return `<span class="zehnerfelder" role="img" aria-label="${n} von ${bis}">${felder.join('')}</span>`;
}

registriere({
  id: 'verliebte-zahlen',
  fach: 'zahlen',
  thema: 'Verliebte Zahlen',
  titel: 'Verliebte Zahlen',
  icon: 'bilder/herz.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    const bis = VERLIEBT_BIS;
    return antwortSpiel(container, ctx, {
      aufgaben: () => verliebtAufgaben(8, Math.random),
      zeigeAufgabe(x, flaeche) {
        const inhalt = `<span class="verliebt"><span class="herz-zahl"><img src="bilder/herz.svg" alt=""><b>${x.n}</b></span>${zehnerfelder(x.n, bis)}</span>`;
        const kopf = froschKopf(ansage(x), inhalt);
        flaeche.append(kopf);
        x.kopf = kopf;
        sage(ansage(x));
        return {
          optionen: zahlOptionen(x.partner, { min: 1, max: bis - 1 }).map(n => ({ wert: n, label: String(n) })),
          richtig: x.partner,
          loesung: '',
        };
      },
      beimRichtig(x) {
        for (const k of x.kopf.querySelectorAll('.zehnerfeld i:not(.voll)')) k.classList.add('partner');
        return sage([`${zahlWort(x.n)} und ${zahlWort(x.partner)} sind zusammen ${zahlWort(bis)}.`]);
      },
    });
  },
});
