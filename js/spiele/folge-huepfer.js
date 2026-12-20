// Baustein für Frosch-Hüpfspiele: Zahlen-Steine im Teich in einer festen Reihenfolge antippen,
// Summi hüpft mit, jede Zahl wird gesagt. Genutzt von Zahlen-Hüpfer, Raketenstart und 2er-Hüpfer.
import { froschKopf } from './frosch-kopf.js';
import { mische } from '../aufgaben.js';
import { zahlWort } from '../zahlen.js';
import { sage } from '../ton.js';

/**
 * opt:
 *   steine       Zahlen auf dem Teich (werden gemischt, Leerplätze füllen die letzte Reihe)
 *   folge        Zahlen in Tipp-Reihenfolge – oder Funktion start => Zahlen, wenn der Start erst gewählt wird
 *   ansage       Teile für sage() am Rundenbeginn (auch hinter dem 🔊-Knopf) – oder Funktion, die sie liefert
 *   kopfInhalt   HTML im Kopf (z. B. Rakete)
 *   start        Zahl, die schon erledigt ist (Stein grün, Biene dort)
 *   vorher(z)    nur bei folge als Funktion: erster Tipp wählt den Start; true = angenommen
 *   beimRichtig(z, i, kopf)  statt „Zahl sagen“
 *   beimEnde(kopf)           Promise, die vor dem Rundenende abgewartet wird
 *   nochmal      was „Nochmal“ tut (Standard: gleiche Runde neu)
 * Rückgabe: aufräumen()
 */
export function folgeHuepfer(container, ctx, opt) {
  const timer = new Set();
  let aus = false;
  const spaeter = (f, ms) => { const t = setTimeout(() => { timer.delete(t); f(); }, ms); timer.add(t); };

  const runde = () => {
    let folge = typeof opt.folge === 'function' ? null : opt.folge;
    let naechste = 0, sterne = 0, fertig = false;
    const spalten = opt.steine.length <= 12 ? 3 : 4;
    const plaetze = Math.ceil(opt.steine.length / spalten) * spalten;
    const belegt = mische([...opt.steine, ...Array(plaetze - opt.steine.length).fill(null)]);

    const teich = document.createElement('div');
    teich.className = 'teich' + (spalten === 4 ? ' vier' : '');
    const ansage = () => (typeof opt.ansage === 'function' ? opt.ansage() : opt.ansage);
    const kopf = froschKopf(ansage, opt.kopfInhalt || '');
    container.replaceChildren(kopf, teich);
    sage(ansage());

    const biene = document.createElement('img');
    biene.src = 'bilder/summi.svg'; biene.alt = ''; biene.className = 'hupf-biene summi';
    teich.append(biene);
    const fliege = stein => {
      const t = teich.getBoundingClientRect(), s = stein.getBoundingClientRect();
      biene.style.transform = `translate(${s.right - t.left - 38}px, ${s.top - t.top - 36}px)`;
    };

    const ende = async () => {
      fertig = true;
      if (opt.beimEnde) await opt.beimEnde(kopf);
      if (aus) return;
      spaeter(() => ctx.belohnung.rundeFertig(container, { sterne, nochmal: opt.nochmal || runde, zurueck: ctx.zurueck }), 1400);
    };

    const richtig = (b, zahl) => {
      naechste++; sterne++;
      b.classList.add('ok');
      fliege(b);
      ctx.belohnung.richtig(b);
      if (opt.beimRichtig) opt.beimRichtig(zahl, naechste - 1, kopf); else sage([zahlWort(zahl)]);
      if (naechste === folge.length) ende();
    };

    const steine = new Map();
    for (const zahl of belegt) {
      const b = document.createElement('button');
      b.className = 'stein' + (zahl === null ? ' leer' : '');
      if (zahl === null) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
      b.textContent = zahl ?? '';
      if (zahl !== null) steine.set(zahl, b);
      b.onclick = () => {
        if (zahl === null || fertig || b.classList.contains('ok')) return;
        if (!folge) {                       // Start selbst aussuchen
          if (!opt.vorher(zahl)) return;
          folge = opt.folge(zahl);
          richtig(b, zahl);
          return;
        }
        if (zahl !== folge[naechste]) { ctx.belohnung.falsch(b); spaeter(() => b.classList.remove('blass'), 900); return; }
        richtig(b, zahl);
      };
      teich.append(b);
    }
    biene.style.transform = 'translate(-6px, -40px)';

    if (opt.start != null && folge) {      // Start ist vorgegeben: schon erledigt
      const b = steine.get(opt.start);
      b.classList.add('ok');
      naechste = 1;
      requestAnimationFrame(() => fliege(b));
    }
  };
  runde();
  return () => { aus = true; for (const t of timer) clearTimeout(t); timer.clear(); };
}
