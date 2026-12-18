// Memory-Spielfläche (für Wörter- und Mal-Memory) inkl. Drucken.
import { erstelleMemory } from './memory-logik.js';

const RUECKSEITE = '<span class="face back"><img src="bilder/summi.svg" alt=""></span>';
const vorderseite = html => `<span class="face front">${html}</span>`;

/** Druckseiten mit je 12 Karten (optional mit Rückseiten-Seiten) in #druck aufbauen. */
function druckSeiten(paare, mitRueckseiten) {
  const alle = paare.flatMap(p => [p.a, p.b]);
  let h = '';
  for (let i = 0; i < alle.length; i += 12) {
    const s = alle.slice(i, i + 12);
    h += '<div class="seite">' + s.map(x => `<div class="karte open">${vorderseite(x)}</div>`).join('') + '</div>';
    if (mitRueckseiten) h += '<div class="seite">' + s.map(() => `<div class="karte">${RUECKSEITE}</div>`).join('') + '</div>';
  }
  document.getElementById('druck').innerHTML = h;
}
// Erst nach dem Drucken leeren: am Handy kehrt print() sofort zurück, gedruckt wird später.
window.addEventListener('afterprint', () => { document.getElementById('druck').innerHTML = ''; });
function drucke(paare, mitRueckseiten) { druckSeiten(paare, mitRueckseiten); window.print(); }

/**
 * container, ctx: vom App-Gerüst.
 * optionen: { paareFuer(n) → [{id,a,b}], anzahlOptionen: number[], alle: number, allePaare() → [{id,a,b}] }
 */
export function memorySpiel(container, ctx, { paareFuer, anzahlOptionen, alle, allePaare }) {
  let timer = null, versuche = 0, gefunden = 0, spiel = null;
  const optionen = [...new Set([...anzahlOptionen.filter(n => n < alle), alle])];
  let anzahl = optionen.includes(8) ? 8 : optionen[0];   // bleibt bei „Nochmal“ erhalten
  // Drucken über das Browser-Menü: Karten vorher aufbauen
  const vorDruck = () => { if (!document.getElementById('druck').innerHTML) druckSeiten(allePaare(), false); };
  window.addEventListener('beforeprint', vorDruck);
  let $, brett;

  function aufbauen() {
  container.innerHTML = `
    <div class="leiste">
      <label>Paare <select class="anzahl">${optionen.map(n =>
        `<option value="${n}" ${n === anzahl ? 'selected' : ''}>${n === alle && !anzahlOptionen.includes(n) ? `alle (${n})` : n}</option>`).join('')}</select></label>
      <button class="knopf neu">Neues Spiel</button>
      <span>Versuche: <span class="versuche">0</span></span>
    </div>
    <div class="brett"></div>
    <div class="leiste druck-leiste">
      <button class="knopf drucken">Karten drucken</button>
      <button class="knopf drucken-r">Mit Rückseiten drucken</button>
    </div>`;
  $ = s => container.querySelector(s);
  brett = $('.brett');
  $('.neu').onclick = neu;
  $('.anzahl').onchange = () => { anzahl = +$('.anzahl').value; neu(); };
  $('.drucken').onclick = () => drucke(allePaare(), false);
  $('.drucken-r').onclick = () => drucke(allePaare(), true);
  neu();
  }

  function neu() {
    clearTimeout(timer);
    versuche = 0; gefunden = 0;
    $('.versuche').textContent = 0;
    const paare = paareFuer(anzahl);
    spiel = erstelleMemory(paare);
    brett.classList.toggle('viele', paare.length > 8);
    brett.replaceChildren(...spiel.karten.map(k => {
      const b = document.createElement('button');
      b.className = 'karte';
      b.setAttribute('aria-label', `Karte ${k.kartenId + 1}`);
      b.innerHTML = RUECKSEITE + vorderseite(k.html);
      b.onclick = () => tippe(k.kartenId, b);
      return b;
    }));
  }

  function tippe(id, b) {
    const erg = spiel.tippe(id);
    if (erg === 'ignoriert') return;
    b.classList.add('open');
    b.setAttribute('aria-label', b.querySelector('.front').textContent);
    if (erg === 'offen') return;
    $('.versuche').textContent = ++versuche;
    if (erg === 'treffer') {
      const offen = [...brett.querySelectorAll('.karte.open:not(.done)')];
      offen.forEach(x => { x.classList.add('done'); ctx.belohnung.sterne(x); });
      ctx.belohnung.richtig(null);
      gefunden++;
      if (spiel.fertig()) {
        const sterne = gefunden;
        timer = setTimeout(() => ctx.belohnung.rundeFertig(container, { sterne, nochmal: aufbauen, zurueck: ctx.zurueck }), 1300);
      }
    } else {
      timer = setTimeout(() => {
        for (const i of spiel.schliesse()) {
          const k = brett.children[i];
          k.classList.remove('open');
          k.setAttribute('aria-label', `Karte ${i + 1}`);
        }
      }, 3500);
    }
  }

  aufbauen();
  return () => { clearTimeout(timer); window.removeEventListener('beforeprint', vorDruck); };
}
