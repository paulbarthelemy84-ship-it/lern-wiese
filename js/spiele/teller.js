// Mathe: Körbe füllen – Ziel „20 Äpfel mit 5er-Säcken“: Sie entscheidet selbst, wie viele der
// 10 Körbe sie mit einem Sack füllt, drückt „Fertig“, und die App zählt mit: 5, 10, 15, 20 → 4 · 5 = 20.
import { registriere } from './registry.js';
import { aufgabenFuer, bewerteKoerbe } from '../aufgaben.js';
import { sackURL } from '../bilder.js';

const KOERBE = 10;

registriere({
  id: 'teller',
  fach: 'mathe',
  thema: 'Malreihen',
  titel: 'Körbe füllen',
  icon: 'bilder/korb.svg',
  braucheReihen: true,
  start(container, ctx) {
    const timer = [];
    const spaeter = (fn, ms) => timer.push(setTimeout(fn, ms));

    const runde = () => {
      const aufgaben = aufgabenFuer(ctx.reihen, 5);
      let nr = 0, sterne = 0;

      const zeige = () => {
        const x = aufgaben[nr];
        const bild = sackURL(x.r);
        let gesperrt = false;   // während des Zählens nicht ziehen

        container.innerHTML = `
          <div class="fortschritt">${aufgaben.map((_, i) => `<i class="${i < nr ? 'ok' : ''}"></i>`).join('')}</div>
          <p class="aufgabe">? · ${x.r} = ${x.ergebnis}</p>
          <p class="frage">Lege genau <b>${x.ergebnis} Äpfel</b> in die Körbe – mit <span class="nw">${x.r}er-Säcken</span>.</p>
          <div class="ziele koerbe"></div>
          <p class="zaehlen" aria-live="polite"></p>
          <div class="vorrat-zeile">
            <div class="vorrat packung" role="button" aria-label="Vorrat – zum Ziehen festhalten">
              <img src="${bild}" alt=""><span>${x.r}er-Säcke<br>hier holen</span></div>
            <button class="knopf haupt fertig-knopf">Fertig ✓</button>
          </div>`;
        const ziele = container.querySelector('.ziele');
        const vorrat = container.querySelector('.vorrat');
        const zaehlen = container.querySelector('.zaehlen');
        for (let i = 0; i < KOERBE; i++) {
          const z = document.createElement('div');
          z.className = 'ziel korb';
          ziele.append(z);
        }
        const voll = z => !!z.querySelector('.sack');
        const legeAb = z => {
          const img = document.createElement('img');
          img.src = bild; img.alt = ''; img.className = 'sack';
          img.addEventListener('pointerdown', e => zieheAusKorb(e, img));
          z.append(img);
          z.classList.add('voll');
          zaehlen.textContent = '';
        };

        // ----- Ziehen (nur der Finger, der angefangen hat) -----
        const zielUnter = e => document.elementsFromPoint(e.clientX, e.clientY).map(el => el.closest?.('.ziel')).find(Boolean);
        const zurueckHuepfen = g => {
          const v = vorrat.getBoundingClientRect();
          g.classList.add('zurueck');
          g.style.left = v.left + v.width / 2 + 'px'; g.style.top = v.top + v.height / 2 + 'px';
          setTimeout(() => g.remove(), 380);
        };
        const ziehe = (e, quelle, beimLoslassen) => {
          if (gesperrt) return;
          e.preventDefault();
          const g = document.createElement('img');
          g.src = bild; g.alt = ''; g.className = 'geist sack';
          g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px';
          document.body.append(g);
          try { quelle.setPointerCapture(e.pointerId); } catch { /* ältere Browser */ }
          const meiner = ev => ev.pointerId === e.pointerId;
          const bewege = ev => { if (meiner(ev)) { g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY + 'px'; } };
          const los = ev => {
            if (!meiner(ev)) return;
            quelle.removeEventListener('pointermove', bewege);
            quelle.removeEventListener('pointerup', los);
            quelle.removeEventListener('pointercancel', los);
            beimLoslassen(ev.type === 'pointercancel' ? null : zielUnter(ev), g);
          };
          quelle.addEventListener('pointermove', bewege);
          quelle.addEventListener('pointerup', los);
          quelle.addEventListener('pointercancel', los);
        };

        vorrat.addEventListener('pointerdown', e => ziehe(e, vorrat, (z, g) => {
          if (z && !voll(z)) { g.remove(); legeAb(z); }
          else { zurueckHuepfen(g); if (z) ctx.belohnung.falsch(null); }   // Korb schon voll
        }));

        function zieheAusKorb(e, img) {
          if (gesperrt) return;
          const von = img.parentElement;
          img.style.visibility = 'hidden';
          ziehe(e, img, (z, g) => {
            if (z === von) { img.style.visibility = ''; g.remove(); return; }
            if (z && voll(z)) { img.style.visibility = ''; zurueckHuepfen(g); return; }
            img.remove(); von.classList.remove('voll'); zaehlen.textContent = '';
            if (z) { g.remove(); legeAb(z); } else zurueckHuepfen(g);   // daneben → zurück in den Vorrat
          });
        }

        // ----- Fertig: gemeinsam zählen, dann prüfen -----
        const knopf = container.querySelector('.fertig-knopf');
        knopf.onclick = () => {
          if (gesperrt) return;
          const gefuellt = [...ziele.children].filter(voll);
          if (!gefuellt.length) { ctx.belohnung.falsch(knopf); setTimeout(() => knopf.classList.remove('blass'), 600); return; }
          gesperrt = true;
          const zahlen = [];
          gefuellt.forEach((z, i) => spaeter(() => {
            gefuellt.forEach(y => y.classList.remove('leuchtet'));
            z.classList.add('leuchtet');
            zahlen.push((i + 1) * x.r);
            zaehlen.textContent = zahlen.join(', ');
          }, 150 + i * 600));
          const ende = 150 + gefuellt.length * 600;
          const { richtig, summe } = bewerteKoerbe(gefuellt.length, x);
          spaeter(() => {
            gefuellt.forEach(y => y.classList.remove('leuchtet'));
            if (richtig) {
              container.querySelector('.aufgabe').textContent = `${x.text} = ${x.ergebnis}`;
              zaehlen.textContent = `${zahlen.join(', ')} – genau richtig!`;
              sterne++;
              ctx.belohnung.richtig(container.querySelector('.aufgabe'));
              spaeter(() => {
                nr++;
                if (nr < aufgaben.length) zeige();
                else ctx.belohnung.rundeFertig(container, { sterne, nochmal: runde, zurueck: ctx.zurueck });
              }, 1800);
            } else {
              zaehlen.textContent = `Das sind ${summe} Äpfel – du brauchst ${x.ergebnis}. ${summe < x.ergebnis ? 'Noch mehr Säcke!' : 'Zu viele Säcke!'}`;
              ctx.belohnung.falsch(knopf);
              setTimeout(() => knopf.classList.remove('blass'), 600);
              gesperrt = false;
            }
          }, ende);
        };
      };
      zeige();
    };
    runde();
    return () => { timer.forEach(clearTimeout); document.querySelectorAll('.geist').forEach(g => g.remove()); };
  },
});
