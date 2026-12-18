// Mathe: Mengen zählen – a Teller mit je r Äpfeln (10er: Zehner-Packungen), Ergebnis antippen.
import { registriere } from './registry.js';
import { aufgabenFuer, antwortOptionen, darstellung } from '../aufgaben.js';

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
    let timer = null;
    const runde = () => {
      const aufgaben = aufgabenFuer(ctx.reihen, 10);
      let nr = 0, sterne = 0;
      const zeige = () => {
        const x = aufgaben[nr];
        container.innerHTML = `<div class="fortschritt">${aufgaben.map((_, i) => `<i class="${i < nr ? 'ok' : ''}"></i>`).join('')}</div>`;
        container.append(mengenBild(x.a, x.r));
        container.insertAdjacentHTML('beforeend', `<p class="aufgabe">${x.text} = ?</p><div class="antworten"></div>`);
        const antworten = container.querySelector('.antworten');
        let geloest = false;
        for (const zahl of antwortOptionen(x)) {
          const b = document.createElement('button');
          b.className = 'antwort';
          b.textContent = zahl;
          b.onclick = () => {
            if (geloest || b.disabled) return;
            if (zahl === x.ergebnis) {
              geloest = true;
              sterne++;
              b.classList.add('richtig');
              container.querySelector('.aufgabe').textContent = `${x.text} = ${x.ergebnis}`;
              ctx.belohnung.richtig(b);
              timer = setTimeout(() => {
                nr++;
                if (nr < aufgaben.length) zeige();
                else ctx.belohnung.rundeFertig(container, { sterne, nochmal: runde, zurueck: ctx.zurueck });
              }, 1100);
            } else {
              b.disabled = true;
              ctx.belohnung.falsch(b);
            }
          };
          antworten.append(b);
        }
      };
      zeige();
    };
    runde();
    return () => clearTimeout(timer);
  },
});
