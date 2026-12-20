// Zahlen (Frosch): Plus mit Würfeln – zwei Würfelbilder addieren (Ergebnis bis 10, bei „bis 20“ bis 12), eine von 3 Zahlen antippen.
import { registriere } from './registry.js';
import { antwortSpiel } from './antwort-spiel.js';
import { froschKopf, froschCtx } from './frosch-kopf.js';
import { wuerfelHtml } from './wuerfel.js';
import { zahlWort, zahlOptionen, plusAufgaben } from '../zahlen.js';
import { sage } from '../ton.js';

const ansage = x => [`Wie viel ist ${zahlWort(x.a)} plus ${zahlWort(x.b)}?`];

registriere({
  id: 'plus-wuerfel',
  fach: 'zahlen',
  thema: 'Plus mit Würfeln',
  titel: 'Plus mit Würfeln',
  icon: 'bilder/plus-wuerfel.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    return antwortSpiel(container, ctx, {
      aufgaben: () => plusAufgaben(8, Math.random, ctx.bis),
      zeigeAufgabe(x, flaeche) {
        flaeche.append(froschKopf(ansage(x), `<span class="wuerfel-plus">${wuerfelHtml(x.a)}<b>+</b>${wuerfelHtml(x.b)}</span>`));
        sage(ansage(x));
        return {
          // mit zwei Würfeln ist 1 unmöglich
          optionen: zahlOptionen(x.ergebnis, { min: 2, max: ctx.bis === 20 ? 12 : 10 }).map(n => ({ wert: n, label: String(n) })),
          richtig: x.ergebnis,
          loesung: '',
        };
      },
      beimRichtig: x => sage([`${zahlWort(x.a)} plus ${zahlWort(x.b)} ist ${zahlWort(x.ergebnis)}`]),
    });
  },
});
