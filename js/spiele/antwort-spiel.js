// Gemeinsamer Ablauf für „Bild ansehen → richtige Antwort antippen“ (Mengen, Hände, Punktefeld).
import { antwortOptionen } from '../aufgaben.js';

/**
 * aufgaben: [{a, r, ergebnis, text}]
 * zeigeAufgabe(x, flaeche) → baut die Frage in flaeche auf und liefert
 *   { optionen: [{wert, label}], richtig: wert, loesung: string }  oder  null, wenn sie selbst die Antwort einsammelt
 *   (dann ruft sie fertig(true) selbst auf – siehe Punktefeld).
 * Standard (ohne Rückgabe-Optionen): Ergebnis-Knöpfe aus antwortOptionen.
 */
export function antwortSpiel(container, ctx, { aufgaben: neueAufgaben, zeigeAufgabe }) {
  let timer = null;
  const runde = () => {
    const aufgaben = neueAufgaben();
    let nr = 0, sterne = 0;
    const weiter = () => {
      timer = setTimeout(() => {
        nr++;
        if (nr < aufgaben.length) zeige();
        else ctx.belohnung.rundeFertig(container, { sterne, nochmal: runde, zurueck: ctx.zurueck });
      }, 1100);
    };
    const zeige = () => {
      const x = aufgaben[nr];
      container.innerHTML = `<div class="fortschritt">${aufgaben.map((_, i) => `<i class="${i < nr ? 'ok' : ''}"></i>`).join('')}</div>`;
      const flaeche = document.createElement('div');
      container.append(flaeche);
      const geloest = el => { sterne++; ctx.belohnung.richtig(el); weiter(); };
      const frage = zeigeAufgabe(x, flaeche, { geloest, falsch: el => ctx.belohnung.falsch(el) });
      if (frage === null) return;   // Spiel sammelt die Antwort selbst ein
      const { optionen, richtig, loesung } = frage || {
        optionen: antwortOptionen(x).map(n => ({ wert: n, label: String(n) })),
        richtig: x.ergebnis,
        loesung: `${x.text} = ${x.ergebnis}`,
      };
      const zeile = document.createElement('div');
      zeile.className = 'antworten';
      let fertig = false;
      for (const o of optionen) {
        const b = document.createElement('button');
        b.className = 'antwort' + (o.label.length > 3 ? ' lang' : '');
        b.textContent = o.label;
        b.onclick = () => {
          if (fertig || b.disabled) return;
          if (o.wert === richtig) {
            fertig = true;
            b.classList.add('richtig');
            const t = flaeche.querySelector('.aufgabe');
            if (t) t.textContent = loesung;
            geloest(b);
          } else {
            b.disabled = true;
            ctx.belohnung.falsch(b);
          }
        };
        zeile.append(b);
      }
      flaeche.append(zeile);
    };
    zeige();
  };
  runde();
  return () => clearTimeout(timer);
}
