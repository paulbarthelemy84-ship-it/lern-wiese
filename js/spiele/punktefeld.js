// Mathe: Punktefeld (10 × 10, Lücke nach 5). Zwei Aufgabenarten im Wechsel:
//  A) Ein Teil ist markiert → welche Aufgabe ist das?
//  B) „Zeige 4 · 5“ → den Eckpunkt antippen (4. Zeile, 5. Punkt), das Feld färbt sich ein.
import { registriere } from './registry.js';
import { aufgabenFuer, punkteMarkiert, aufgabeAusEcke, aufgabenOptionen } from '../aufgaben.js';
import { antwortSpiel } from './antwort-spiel.js';

/** Punktefeld als Element; antippbar=true → Knöpfe statt Punkte. */
function punktefeld(markiert, antippbar) {
  const feld = document.createElement('div');
  feld.className = 'punktefeld';
  for (let i = 0; i < 100; i++) {
    const p = document.createElement(antippbar ? 'button' : 'span');
    p.className = 'punkt' + (markiert[i] ? ' an' : '');
    p.dataset.zeile = Math.floor(i / 10);
    p.dataset.spalte = i % 10;
    if (antippbar) p.setAttribute('aria-label', `Zeile ${Math.floor(i / 10) + 1}, Punkt ${(i % 10) + 1}`);
    feld.append(p);
  }
  return feld;
}
const faerbe = (feld, a, r) => {
  const m = punkteMarkiert(a, r);
  feld.querySelectorAll('.punkt').forEach((p, i) => p.classList.toggle('an', m[i]));
};

registriere({
  id: 'punktefeld',
  fach: 'mathe',
  thema: 'Malreihen',
  titel: 'Punktefeld',
  icon: 'bilder/punktefeld.svg',
  braucheReihen: true,
  start(container, ctx) {
    let zaehler = 0;
    return antwortSpiel(container, ctx, {
      aufgaben: () => { zaehler = 0; return aufgabenFuer(ctx.reihen, 10); },
      zeigeAufgabe(x, flaeche, { geloest, falsch }) {
        const art = zaehler++ % 2 === 0 ? 'A' : 'B';
        if (art === 'A') {
          flaeche.insertAdjacentHTML('beforeend', '<p class="frage">Welche Aufgabe siehst du?</p>');
          flaeche.append(punktefeld(punkteMarkiert(x.a, x.r), false));
          flaeche.insertAdjacentHTML('beforeend', '<p class="aufgabe">? = ?</p>');
          return {
            optionen: aufgabenOptionen(x).map(y => ({ wert: y.text, label: y.text })),
            richtig: x.text,
            loesung: `${x.text} = ${x.ergebnis}`,
          };
        }
        // Art B: selbst zeigen
        flaeche.insertAdjacentHTML('beforeend', `<p class="frage">Zeige <b class="nw">${x.text}</b> am Punktefeld!<br><small>Tippe auf den letzten Punkt.</small></p>`);
        const feld = punktefeld(punkteMarkiert(0, 0), true);
        flaeche.append(feld);
        const info = document.createElement('p');
        info.className = 'aufgabe';
        info.textContent = `${x.text} = ?`;
        flaeche.append(info);
        let fertig = false;
        feld.addEventListener('click', e => {
          const p = e.target.closest('.punkt');
          if (!p || fertig) return;
          const y = aufgabeAusEcke(+p.dataset.zeile, +p.dataset.spalte);
          faerbe(feld, y.a, y.r);
          if (y.text === x.text) {
            fertig = true;
            info.textContent = `${x.text} = ${x.ergebnis}`;
            geloest(p);
          } else {
            info.textContent = `Das ist ${y.text}. Probier nochmal!`;
            falsch(info);
            setTimeout(() => info.classList.remove('blass'), 600);
          }
        });
        return null;
      },
    });
  },
});
