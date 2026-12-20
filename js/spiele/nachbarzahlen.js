// Zahlen (Frosch): Nachbarzahlen – welche Zahl kommt vor bzw. nach n? Bereich nach Auswahl 10/20.
import { registriere } from './registry.js';
import { antwortSpiel } from './antwort-spiel.js';
import { froschKopf, froschCtx } from './frosch-kopf.js';
import { zahlWort, zahlOptionen, nachbarAufgaben } from '../zahlen.js';
import { sage } from '../ton.js';

const ansage = x => [`Welche Zahl kommt ${x.richtung} ${zahlWort(x.n)}?`];
const kasten = (z, luecke) => `<b class="kasten${luecke ? ' luecke' : ''}">${luecke ? '' : z}</b>`;

registriere({
  id: 'nachbarzahlen',
  fach: 'zahlen',
  thema: 'Nachbarzahlen',
  titel: 'Nachbarzahlen',
  icon: 'bilder/nachbarn.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    const bis = ctx.bis || 10;
    return antwortSpiel(container, ctx, {
      aufgaben: () => nachbarAufgaben(8, Math.random, bis),
      zeigeAufgabe(x, flaeche) {
        const vor = x.richtung === 'vor';
        const reihe = `<span class="nachbar-reihe" role="img" aria-label="Nachbarn von ${x.n}">${kasten(x.n - 1, vor)}${kasten(x.n)}${kasten(x.n + 1, !vor)}</span>`;
        const kopf = froschKopf(ansage(x), reihe);
        flaeche.append(kopf);
        x.luecke = kopf.querySelector('.luecke');
        sage(ansage(x));
        return {
          optionen: zahlOptionen(x.ziel, { min: 0, max: bis }).map(n => ({ wert: n, label: String(n) })),
          richtig: x.ziel,
          loesung: '',
        };
      },
      beimRichtig(x) {
        x.luecke.textContent = x.ziel;
        x.luecke.classList.remove('luecke');
        return sage([[x.n - 1, x.n, x.n + 1].map(zahlWort).join(', ')]);
      },
    });
  },
});
