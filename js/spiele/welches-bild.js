// Buchstaben (Frosch): Laut hören + Buchstabe sehen → das passende Anlaut-Bild antippen.
import { registriere } from './registry.js';
import { antwortSpiel } from './antwort-spiel.js';
import { froschKopf, froschCtx } from './frosch-kopf.js';
import { gewaehlte, optionen, runde } from '../buchstaben.js';
import { sage, hatLaut } from '../ton.js';

// Ohne Aufnahme wird das Wort NICHT gesagt – es würde die Lösung verraten.
const ansage = x => (hatLaut(x.b) ? ['Welches Bild fängt so an?', { laut: x.b }] : ['Welches Bild fängt mit diesem Buchstaben an?']);

registriere({
  id: 'welches-bild',
  fach: 'buchstaben',
  thema: 'Welches Bild?',
  titel: 'Welches Bild?',
  icon: 'bilder/welches-bild.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    const { BUCHSTABEN } = ctx.inhalte;
    return antwortSpiel(container, ctx, {
      aufgaben: () => runde(gewaehlte(BUCHSTABEN, ctx.speicher.buchstaben()), 8),
      zeigeAufgabe(x, flaeche) {
        flaeche.append(froschKopf(() => ansage(x), `<b class="abc gross">${x.b}</b>`));
        sage(ansage(x));
        return {
          optionen: optionen(x, BUCHSTABEN).map(o => ({ wert: o.b, label: o.wort, html: `<img src="${o.bild}" alt="">` })),
          richtig: x.b,
          loesung: '',
        };
      },
      beimRichtig: x => sage([x.wort]), // weiter erst, wenn das Wort gesagt ist
    });
  },
});
