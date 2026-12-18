// Mathe: Körbe füllen – a · r bauen: ganze r-er-Säcke mit dem Finger in a Körbe ziehen (je 1 Sack pro Korb).
import { registriere } from './registry.js';
import { aufgabenFuer } from '../aufgaben.js';
import { sackURL } from '../bilder.js';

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
        const platz = 1;                 // ein Sack pro Korb
        const bild = sackURL(x.r);
        const art = 'sack';
        let fertig = false;

        container.innerHTML = `
          <div class="fortschritt">${aufgaben.map((_, i) => `<i class="${i < nr ? 'ok' : ''}"></i>`).join('')}</div>
          <p class="aufgabe">${x.text}</p>
          <p class="frage">Lege in jeden Korb einen <span class="nw">${x.r}er-Sack</span>.</p>
          <div class="ziele packung"></div>
          <p class="zaehlen" aria-live="polite"></p>
          <div class="vorrat packung" role="button" aria-label="Vorrat – zum Ziehen festhalten">
            <img src="${bild}" alt=""><span>${x.r}er-Säcke<br>hier holen</span></div>`;
        const ziele = container.querySelector('.ziele');
        const vorrat = container.querySelector('.vorrat');
        for (let i = 0; i < x.a; i++) {
          const z = document.createElement('div');
          z.className = 'ziel korb';
          ziele.append(z);
        }

        const inhalt = z => z.querySelectorAll('.' + art).length;
        const legeAb = z => {
          const img = document.createElement('img');
          img.src = bild; img.alt = ''; img.className = art;
          img.addEventListener('pointerdown', e => zieheVonTeller(e, img));
          z.append(img);
          z.classList.toggle('voll', inhalt(z) >= platz);
        };

        // ----- Ziehen -----
        const geist = (e) => {
          const g = document.createElement('img');
          g.src = bild; g.alt = ''; g.className = 'geist ' + art;
          g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px';
          document.body.append(g);
          return g;
        };
        const zielUnter = e => document.elementsFromPoint(e.clientX, e.clientY).map(el => el.closest?.('.ziel')).find(Boolean);
        const zurueckHuepfen = g => {
          const v = vorrat.getBoundingClientRect();
          g.classList.add('zurueck');
          g.style.left = v.left + v.width / 2 + 'px'; g.style.top = v.top + v.height / 2 + 'px';
          setTimeout(() => g.remove(), 380);
        };
        const ziehe = (e, quelle, beimLoslassen) => {
          if (fertig) return;
          e.preventDefault();
          const g = geist(e);
          try { quelle.setPointerCapture(e.pointerId); } catch { /* z. B. ältere Browser */ }
          const bewege = ev => { g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY + 'px'; };
          const los = ev => {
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
          if (z && inhalt(z) < platz) { g.remove(); legeAb(z); pruefe(); }
          else { zurueckHuepfen(g); if (z) ctx.belohnung.falsch(null); } // voll → hüpft zurück
        }));

        function zieheVonTeller(e, img) {
          if (fertig) return;
          const von = img.parentElement;
          img.style.visibility = 'hidden';
          ziehe(e, img, (z, g) => {
            if (z === von || !z) {
              if (z === von) { img.style.visibility = ''; g.remove(); return; }
              img.remove(); von.classList.remove('voll'); zurueckHuepfen(g); return; // zurück in den Vorrat
            }
            if (inhalt(z) < platz) { img.remove(); von.classList.remove('voll'); g.remove(); legeAb(z); pruefe(); }
            else { img.style.visibility = ''; zurueckHuepfen(g); ctx.belohnung.falsch(null); }
          });
        }

        // ----- Alle voll? Dann gemeinsam zählen -----
        function pruefe() {
          const alle = [...ziele.children];
          if (!alle.every(z => inhalt(z) === platz)) return;
          fertig = true;
          const zaehlen = container.querySelector('.zaehlen');
          const zahlen = [];
          alle.forEach((z, i) => spaeter(() => {
            alle.forEach(y => y.classList.remove('leuchtet'));
            z.classList.add('leuchtet');
            zahlen.push((i + 1) * x.r);
            zaehlen.textContent = zahlen.join(', ');
          }, 200 + i * 650));
          spaeter(() => {
            alle.forEach(y => y.classList.remove('leuchtet'));
            container.querySelector('.aufgabe').textContent = `${x.text} = ${x.ergebnis}`;
            sterne++;
            ctx.belohnung.richtig(container.querySelector('.aufgabe'));
          }, 200 + alle.length * 650);
          spaeter(() => {
            nr++;
            if (nr < aufgaben.length) zeige();
            else ctx.belohnung.rundeFertig(container, { sterne, nochmal: runde, zurueck: ctx.zurueck });
          }, 1800 + alle.length * 650);
        }
      };
      zeige();
    };
    runde();
    return () => { timer.forEach(clearTimeout); document.querySelectorAll('.geist').forEach(g => g.remove()); };
  },
});
