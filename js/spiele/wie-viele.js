// Zahlen (Frosch): Wie viele? – Würfelbild (1–6) oder Äpfel (bis 10 oder 20) zählen, eine von 3 Zahlen antippen.
import { registriere } from './registry.js';
import { antwortSpiel } from './antwort-spiel.js';
import { froschKopf, froschCtx } from './frosch-kopf.js';
import { wuerfelHtml } from './wuerfel.js';
import { zahlWort, zahlOptionen, wieVieleAufgaben } from '../zahlen.js';
import { sage } from '../ton.js';

const ANSAGE = ['Wie viele sind es?'];
const aepfel = n => `<span class="aepfel-feld${n > 10 ? ' viele' : ''}" role="img" aria-label="${n} Äpfel">${'<img src="bilder/apfel.svg" alt="">'.repeat(n)}</span>`;

registriere({
  id: 'wie-viele',
  fach: 'zahlen',
  thema: 'Wie viele?',
  titel: 'Wie viele?',
  icon: 'bilder/apfel.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    return antwortSpiel(container, ctx, {
      aufgaben: () => wieVieleAufgaben(8, Math.random, ctx.bis),
      zeigeAufgabe(x, flaeche) {
        flaeche.append(froschKopf(ANSAGE, x.art === 'wuerfel' ? wuerfelHtml(x.n) : aepfel(x.n)));
        sage(ANSAGE);
        return {
          optionen: zahlOptionen(x.n, { max: x.art === 'wuerfel' ? 6 : ctx.bis }).map(n => ({ wert: n, label: String(n) })),
          richtig: x.n,
          loesung: '',
        };
      },
      beimRichtig: x => sage([zahlWort(x.n)]),
    });
  },
});
