// Mathe: Reihen-Hüpfer – die Zahlen der Reihe der Reihe nach antippen (5, 10, 15 …), Summi hüpft mit.
import { registriere } from './registry.js';
import { huepferFolge, mische } from '../aufgaben.js';

registriere({
  id: 'huepfer',
  fach: 'mathe',
  thema: 'Malreihen',
  titel: 'Reihen-Hüpfer',
  icon: 'bilder/stein.svg',
  braucheReihen: true,
  start(container, ctx) {
    let timer = null;
    // Reihen in der Reihenfolge aus inhalte.js, nur die ausgewählten
    const reihen = ctx.inhalte.MALREIHEN.reihen.filter(r => ctx.reihen.includes(r));

    const runde = () => {
      let ri = 0, sterne = 0;
      const spieleReihe = () => {
        const r = reihen[ri];
        const folge = huepferFolge(r);
        let naechste = 0;
        // 12 Plätze (3 × 4), 10 davon mit Steinen – zufällig verteilt
        const plaetze = mische([...folge, null, null]);
        container.innerHTML = `<p class="frage">Hüpfe die ${r}er-Reihe!</p><p class="folge" aria-live="polite"></p><div class="teich"></div>`;
        const teich = container.querySelector('.teich');
        const biene = document.createElement('img');
        biene.src = 'bilder/summi.svg'; biene.alt = ''; biene.className = 'hupf-biene summi';
        teich.append(biene);

        const fliege = stein => {
          const t = teich.getBoundingClientRect(), s = stein.getBoundingClientRect();
          biene.style.transform = `translate(${s.right - t.left - 38}px, ${s.top - t.top - 36}px)`; // oben rechts am Stein, Zahl bleibt sichtbar
        };

        for (const zahl of plaetze) {
          const b = document.createElement('button');
          b.className = 'stein' + (zahl === null ? ' leer' : '');
          if (zahl === null) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
          b.textContent = zahl ?? '';
          b.onclick = () => {
            if (zahl === null || b.classList.contains('ok')) return;
            if (zahl !== folge[naechste]) { ctx.belohnung.falsch(b); setTimeout(() => b.classList.remove('blass'), 900); return; }
            naechste++; sterne++;
            b.classList.add('ok');
            fliege(b);
            container.querySelector('.folge').textContent = folge.slice(0, naechste).join(', ');
            ctx.belohnung.richtig(b);
            if (naechste === folge.length) {
              timer = setTimeout(() => {
                ri++;
                if (ri < reihen.length) spieleReihe();
                else ctx.belohnung.rundeFertig(container, { sterne, nochmal: runde, zurueck: ctx.zurueck });
              }, 1400);
            }
          };
          teich.append(b);
        }
        biene.style.transform = 'translate(-6px, -40px)';
      };
      spieleReihe();
    };
    runde();
    return () => clearTimeout(timer);
  },
});
