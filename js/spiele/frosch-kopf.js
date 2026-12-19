// Kopfbereich der Frosch-Spiele: Inhalt (z. B. großer Buchstabe) und 🔊-Knopf zum Nochmal-Hören.
import { sage } from '../ton.js';

/**
 * ctx für Frosch-Spiele: Rundenende mit großen Zeichen statt Text, und „Super gemacht!“ wird gesagt.
 */
export function froschCtx(ctx) {
  return {
    ...ctx,
    belohnung: {
      ...ctx.belohnung,
      rundeFertig(container, opt) {
        ctx.belohnung.rundeFertig(container, { ...opt, bilder: true });
        sage(['Super gemacht!']);
      },
    },
  };
}

/** ansage: Teile für sage() (oder Funktion, die sie liefert); inhalt: HTML; nurTon: großer 🔊 in der Mitte. */
export function froschKopf(ansage, inhalt = '', nurTon = false) {
  const k = document.createElement('div');
  k.className = 'frosch-kopf' + (nurTon ? ' nur-ton' : '');
  k.innerHTML = inhalt;
  const b = document.createElement('button');
  b.className = 'rund hoeren';
  b.setAttribute('aria-label', 'Nochmal hören');
  b.textContent = '🔊';
  b.onclick = () => sage(typeof ansage === 'function' ? ansage() : ansage);
  k.append(b);
  return k;
}
