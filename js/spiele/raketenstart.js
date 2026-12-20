// Zahlen (Frosch): Raketenstart – von 10 (oder 20) bis 0 herunterzählen; bei 0 hebt die Rakete ab.
import { registriere } from './registry.js';
import { froschCtx } from './frosch-kopf.js';
import { folgeHuepfer } from './folge-huepfer.js';
import { zahlWort, raketenFolge } from '../zahlen.js';
import { sage } from '../ton.js';

/** Klasse neu setzen, damit die Animation jedes Mal wieder läuft. */
function neuAnimieren(el, klasse) {
  el.classList.remove(klasse);
  void el.offsetWidth;
  el.classList.add(klasse);
}

registriere({
  id: 'raketenstart',
  fach: 'zahlen',
  thema: 'Raketenstart',
  titel: 'Raketenstart',
  icon: 'bilder/rakete.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    const bis = ctx.bis || 10;
    const folge = raketenFolge(bis);
    return folgeHuepfer(container, ctx, {
      steine: folge,
      folge,
      ansage: [`Zähle runter bis null. Fang bei ${zahlWort(bis)} an.`],
      kopfInhalt: '<img class="rakete" src="bilder/rakete.svg" alt="Rakete">',
      beimRichtig(z, i, kopf) {
        const rakete = kopf.querySelector('.rakete');
        if (z === 0) { sage(['Null – Start!']); return; }
        sage([zahlWort(z)]);
        neuAnimieren(rakete, 'wackelt');
      },
      beimEnde(kopf) {
        const rakete = kopf.querySelector('.rakete');
        rakete.classList.remove('wackelt');
        rakete.classList.add('fliegt');
        return new Promise(ok => {
          const t = setTimeout(ok, 1600);
          rakete.addEventListener('animationend', () => { clearTimeout(t); ok(); }, { once: true });
        });
      },
    });
  },
});
