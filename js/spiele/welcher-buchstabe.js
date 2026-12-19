// Buchstaben (Frosch): Laut hören → den passenden Buchstaben antippen. Nur Buchstaben mit Aufnahme.
import { registriere } from './registry.js';
import { antwortSpiel } from './antwort-spiel.js';
import { froschKopf, froschCtx } from './frosch-kopf.js';
import { gewaehlte, optionen, runde } from '../buchstaben.js';
import { sage, hatLaut } from '../ton.js';
import { BUCHSTABEN } from '../../inhalte.js';

const pool = speicher => gewaehlte(BUCHSTABEN, speicher.buchstaben()).filter(x => hatLaut(x.b));
const ansage = x => ['Welcher Buchstabe klingt so?', { laut: x.b }];

registriere({
  id: 'welcher-buchstabe',
  fach: 'buchstaben',
  thema: 'Welcher Buchstabe?',
  titel: 'Welcher Buchstabe?',
  icon: 'bilder/welcher-buchstabe.svg',
  gesperrt: ({ speicher }) => (pool(speicher).length ? '' : 'Zuerst Laute aufnehmen'),
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    let kopf = null;
    return antwortSpiel(container, ctx, {
      aufgaben: () => runde(pool(ctx.speicher), 8),
      zeigeAufgabe(x, flaeche) {
        kopf = froschKopf(() => ansage(x), '', true);
        flaeche.append(kopf);
        sage(ansage(x));
        return {
          optionen: optionen(x, BUCHSTABEN).map(o => ({ wert: o.b, label: o.b, html: `<b class="abc">${o.b}</b>` })),
          richtig: x.b,
          loesung: '',
        };
      },
      beimRichtig: x => {
        // zur Bestätigung: Bild zeigen, Laut und Wort sagen
        const bild = document.createElement('img');
        bild.src = x.bild; bild.alt = x.wort; bild.className = 'bestaetigung';
        kopf?.prepend(bild);
        return sage([{ laut: x.b }, x.wort]); // weiter erst, wenn Laut und Wort gesagt sind
      },
    });
  },
});
