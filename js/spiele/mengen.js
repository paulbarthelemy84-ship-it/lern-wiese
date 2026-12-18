// Mathe: Mengen zählen – a Teller mit je r Äpfeln (10er: Zehner-Packungen), Ergebnis antippen.
import { registriere } from './registry.js';
import { aufgabenFuer, darstellung } from '../aufgaben.js';
import { antwortSpiel } from './antwort-spiel.js';

/** Bild für a · r: a Gruppen zu je r (bei der 10er-Reihe a Packungen). */
export function mengenBild(a, r) {
  const box = document.createElement('div');
  if (darstellung(r) === 'packung') {
    box.className = 'mengen packungen';
    for (let i = 0; i < a; i++) box.insertAdjacentHTML('beforeend', '<img class="packung" src="bilder/packung.svg" alt="">');
  } else {
    box.className = 'mengen teller-reihe';
    for (let i = 0; i < a; i++) {
      box.insertAdjacentHTML('beforeend',
        `<div class="teller r${r}">${'<img class="apfel" src="bilder/apfel.svg" alt="">'.repeat(r)}</div>`);
    }
  }
  box.setAttribute('aria-label', `${a} Gruppen mit je ${r}`);
  return box;
}

registriere({
  id: 'mengen',
  fach: 'mathe',
  thema: 'Malreihen',
  titel: 'Mengen zählen',
  icon: 'bilder/apfel.svg',
  braucheReihen: true,
  start(container, ctx) {
    return antwortSpiel(container, ctx, {
      aufgaben: () => aufgabenFuer(ctx.reihen, 10),
      zeigeAufgabe(x, flaeche) {
        flaeche.append(mengenBild(x.a, x.r));
        flaeche.insertAdjacentHTML('beforeend', `<p class="aufgabe">${x.text} = ?</p>`);
      },
    });
  },
});
