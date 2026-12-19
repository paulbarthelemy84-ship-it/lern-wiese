// Gemeinsamer Ablauf für „Bild ansehen → richtige Antwort antippen“ (Mengen, Hände, Punktefeld).
import { antwortOptionen } from '../aufgaben.js';

/**
 * aufgaben: [{a, r, ergebnis, text}]
 * zeigeAufgabe(x, flaeche) → baut die Frage in flaeche auf und liefert
 *   { optionen: [{wert, label}], richtig: wert, loesung: string }  oder  null, wenn sie selbst die Antwort einsammelt
 *   (dann ruft sie fertig(true) selbst auf – siehe Punktefeld).
 * Standard (ohne Rückgabe-Optionen): Ergebnis-Knöpfe aus antwortOptionen.
 */
// Optionen dürfen statt Text ein Bild/HTML tragen: { wert, label, html } – label wird dann zum Vorlese-Namen.
// beimRichtig(aufgabe) wird nach einer richtigen Antwort aufgerufen (z. B. für Ton). Liefert es ein
// Promise (z. B. sage(…)), geht es erst weiter, wenn der Ton fertig ist – mindestens aber nach 1,1 s.
export function antwortSpiel(container, ctx, { aufgaben: neueAufgaben, zeigeAufgabe, beimRichtig }) {
  let timer = null, vorbei = false;
  const runde = () => {
    const aufgaben = neueAufgaben();
    let nr = 0, sterne = 0;
    const weiter = warten => {
      const pause = new Promise(ok => { timer = setTimeout(ok, 1100); });
      Promise.all([pause, warten]).then(() => {
        if (vorbei) return;   // Spiel wurde inzwischen verlassen
        nr++;
        if (nr < aufgaben.length) zeige();
        else ctx.belohnung.rundeFertig(container, { sterne, nochmal: runde, zurueck: ctx.zurueck });
      });
    };
    const zeige = () => {
      const x = aufgaben[nr];
      container.innerHTML = `<div class="fortschritt">${aufgaben.map((_, i) => `<i class="${i < nr ? 'ok' : ''}"></i>`).join('')}</div>`;
      const flaeche = document.createElement('div');
      container.append(flaeche);
      const geloest = el => { sterne++; ctx.belohnung.richtig(el); weiter(beimRichtig?.(x)); };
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
        if (o.html) {
          b.className = 'antwort bild';
          b.innerHTML = o.html;
          b.setAttribute('aria-label', o.label);
        } else {
          b.className = 'antwort' + (o.label.length > 3 ? ' lang' : '');
          b.textContent = o.label;
        }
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
  return () => { vorbei = true; clearTimeout(timer); };
}
