// Mathe: Hände zählen – nur 5er- und 10er-Reihe. 5er: a offene Hände; 10er: a Kinder mit je 2 Händen.
import { registriere } from './registry.js';
import { aufgabenFuer, handReihen, haendeGruppen } from '../aufgaben.js';
import { antwortSpiel } from './antwort-spiel.js';

const HAND = '<img class="hand" src="bilder/hand.svg" alt="">';

function haendeBild(x) {
  const { gruppen, haendeProGruppe } = haendeGruppen(x);
  const box = document.createElement('div');
  box.className = 'haende ' + (haendeProGruppe === 2 ? 'paare' : 'einzeln');
  for (let i = 0; i < gruppen; i++) {
    box.insertAdjacentHTML('beforeend', `<div class="hand-gruppe">${HAND.repeat(haendeProGruppe)}</div>`);
  }
  box.setAttribute('aria-label', `${gruppen} mal ${haendeProGruppe === 2 ? 'zwei Hände' : 'eine Hand'}`);
  return box;
}

registriere({
  id: 'haende',
  fach: 'mathe',
  thema: 'Malreihen',
  titel: 'Hände zählen',
  icon: 'bilder/hand.svg',
  braucheReihen: true,
  nurReihen: [5, 10],
  start(container, ctx) {
    const reihen = handReihen(ctx.reihen);
    if (!reihen.length) {
      container.innerHTML = '<p class="frage">Hände gibt es nur bei der 5er- und 10er-Reihe.<br>Wähle eine davon aus.</p>';
      return () => {};
    }
    return antwortSpiel(container, ctx, {
      aufgaben: () => aufgabenFuer(reihen, 10),
      zeigeAufgabe(x, flaeche) {
        flaeche.insertAdjacentHTML('beforeend', `<p class="frage">${x.r === 10 ? `${x.a} ${x.a === 1 ? 'Kind zeigt' : 'Kinder zeigen'} beide Hände.` : `${x.a} ${x.a === 1 ? 'Hand' : 'Hände'}.`} Wie viele Finger?</p>`);
        flaeche.append(haendeBild(x));
        flaeche.insertAdjacentHTML('beforeend', `<p class="aufgabe">${x.text} = ?</p>`);
      },
    });
  },
});
