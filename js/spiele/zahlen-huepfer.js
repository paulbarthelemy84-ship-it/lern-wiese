// Zahlen (Frosch): Zahlen-Hüpfer – 1 bis 10 der Reihe nach antippen, jede Zahl wird gesagt, Summi hüpft mit.
// Aufbau und Aussehen wie der Reihen-Hüpfer der Tochter (.teich, .stein), aber mit gesprochener Ansage statt Text.
import { registriere } from './registry.js';
import { froschKopf, froschCtx } from './frosch-kopf.js';
import { mische } from '../aufgaben.js';
import { zahlWort } from '../zahlen.js';
import { sage } from '../ton.js';

const ANSAGE = ['Tippe die Zahlen der Reihe nach. Fang bei eins an.'];
const FOLGE = Array.from({ length: 10 }, (_, i) => i + 1);

registriere({
  id: 'zahlen-huepfer',
  fach: 'zahlen',
  thema: 'Zahlen-Hüpfer',
  titel: 'Zahlen-Hüpfer',
  icon: 'bilder/stein.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    let timer = null;

    const runde = () => {
      let naechste = 0, sterne = 0;
      const plaetze = mische([...FOLGE, null, null]); // 12 Plätze (3 × 4), 2 leer
      const teich = document.createElement('div');
      teich.className = 'teich';
      container.replaceChildren(froschKopf(ANSAGE), teich);
      sage(ANSAGE);

      const biene = document.createElement('img');
      biene.src = 'bilder/summi.svg'; biene.alt = ''; biene.className = 'hupf-biene summi';
      teich.append(biene);
      const fliege = stein => {
        const t = teich.getBoundingClientRect(), s = stein.getBoundingClientRect();
        biene.style.transform = `translate(${s.right - t.left - 38}px, ${s.top - t.top - 36}px)`;
      };

      for (const zahl of plaetze) {
        const b = document.createElement('button');
        b.className = 'stein' + (zahl === null ? ' leer' : '');
        if (zahl === null) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
        b.textContent = zahl ?? '';
        b.onclick = () => {
          if (zahl === null || b.classList.contains('ok') || naechste === FOLGE.length) return;
          if (zahl !== FOLGE[naechste]) { ctx.belohnung.falsch(b); setTimeout(() => b.classList.remove('blass'), 900); return; }
          naechste++; sterne++;
          b.classList.add('ok');
          fliege(b);
          ctx.belohnung.richtig(b);
          sage([zahlWort(zahl)]);
          if (naechste === FOLGE.length) {
            timer = setTimeout(() => ctx.belohnung.rundeFertig(container, { sterne, nochmal: runde, zurueck: ctx.zurueck }), 1400);
          }
        };
        teich.append(b);
      }
      biene.style.transform = 'translate(-6px, -40px)';
    };
    runde();
    return () => clearTimeout(timer);
  },
});
