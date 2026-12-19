// Kopfbereich der Frosch-Spiele: Inhalt (z. B. großer Buchstabe) und 🔊-Knopf zum Nochmal-Hören.
import { sage } from '../ton.js';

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
