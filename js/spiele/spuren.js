// Buchstaben (Frosch): Nachspuren wie im Heft – Strich für Strich, mit Startpunkt ①②③ und Pfeil.
import { registriere } from './registry.js';
import { froschKopf, froschCtx } from './frosch-kopf.js';
import { gewaehlte, runde } from '../buchstaben.js';
import { erstelleSpur } from '../spuren.js';
import { sage, hatLaut } from '../ton.js';

const NS = 'http://www.w3.org/2000/svg';
const ANSAGE = ['Fahr den Buchstaben nach. Fang beim grünen Punkt an.'];
const ZIFFERN = ['①', '②', '③', '④', '⑤'];

const pfad = punkte => punkte.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
function svgEl(tag, attrs) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

registriere({
  id: 'spuren',
  fach: 'buchstaben',
  thema: 'Nachspuren',
  titel: 'Nachspuren',
  icon: 'bilder/spuren.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    const { BUCHSTABEN } = ctx.inhalte;
    let timer = null;

    const neueRunde = () => {
      const liste = runde(gewaehlte(BUCHSTABEN, ctx.speicher.buchstaben()), 3);
      let nr = 0, sterne = 0;

      const zeigeBuchstabe = () => {
        const x = liste[nr];
        container.innerHTML = `<div class="fortschritt">${liste.map((_, i) => `<i class="${i < nr ? 'ok' : ''}"></i>`).join('')}</div>`;
        const kopf = froschKopf(ANSAGE);
        const svg = svgEl('svg', { viewBox: '-8 -8 116 116', class: 'spur-feld', role: 'img', 'aria-label': `Buchstabe ${x.b} nachspuren` });
        container.append(kopf, svg);
        sage(ANSAGE);

        const spuren = x.striche.map(s => erstelleSpur(s));
        let si = 0, aktiv = null, letzter = null, fertig = false;

        const zeichne = () => {
          svg.replaceChildren();
          spuren.forEach((sp, k) => svg.append(svgEl('path', {
            d: pfad(sp.punkte), class: k < si ? 'spur-fertig' : k === si ? 'spur-aktuell' : 'spur-grau',
          })));
          if (fertig) return;
          const sp = spuren[si], p = sp.punkte;
          const bis = Math.round(sp.fortschritt() * (p.length - 1));
          if (bis > 0) svg.append(svgEl('path', { d: pfad(p.slice(0, bis + 1)), class: 'spur-gruen' }));
          // Pfeil in Zeichenrichtung, ein Stück nach dem Start
          const a = p[Math.min(4, p.length - 1)], b = p[Math.min(9, p.length - 1)];
          const w = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
          svg.append(svgEl('path', { d: 'M-4 -5 L5 0 L-4 5Z', class: 'spur-pfeil', transform: `translate(${b[0]} ${b[1]}) rotate(${w})` }));
          // Startpunkt mit Nummer
          svg.append(svgEl('circle', { cx: p[0][0], cy: p[0][1], r: 7, class: 'spur-start' }));
          const t = svgEl('text', { x: p[0][0], y: p[0][1] + 3.5, class: 'spur-nummer' });
          t.textContent = String(si + 1);
          svg.append(t);
        };

        const wackeln = () => { svg.classList.remove('wackeln'); void svg.getBoundingClientRect(); svg.classList.add('wackeln'); };
        const imFeld = e => {
          const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
          return [q.x, q.y];
        };
        const neuAnfangen = () => { aktiv = null; spuren[si].start([-999, -999]); wackeln(); ctx.belohnung.falsch(null); zeichne(); };

        const buchstabeFertig = () => {
          fertig = true; aktiv = null; sterne++;
          zeichne();
          ctx.belohnung.richtig(svg);
          const bild = document.createElement('img');
          bild.src = x.bild; bild.alt = x.wort; bild.className = 'bestaetigung';
          kopf.prepend(bild);
          sage(hatLaut(x.b) ? [{ laut: x.b }, x.wort] : [x.wort]);
          timer = setTimeout(() => {
            nr++;
            if (nr < liste.length) zeigeBuchstabe();
            else ctx.belohnung.rundeFertig(container, { sterne, nochmal: neueRunde, zurueck: ctx.zurueck });
          }, 2500);
        };

        svg.addEventListener('pointerdown', e => {
          if (fertig || aktiv !== null) return;   // nur ein Finger/Stift gleichzeitig
          const p = imFeld(e);
          if (!spuren[si].start(p)) { wackeln(); return; }
          aktiv = e.pointerId; letzter = p;
          try { svg.setPointerCapture(e.pointerId); } catch { /* egal */ }
          e.preventDefault();
        });
        svg.addEventListener('pointermove', e => {
          if (e.pointerId !== aktiv) return;
          const p = imFeld(e);
          // Zwischenschritte, damit schnelle Bewegungen nicht über Punkte springen
          const n = Math.max(1, Math.ceil(Math.hypot(p[0] - letzter[0], p[1] - letzter[1]) / 2));
          for (let i = 1; i <= n; i++) {
            const q = [letzter[0] + ((p[0] - letzter[0]) * i) / n, letzter[1] + ((p[1] - letzter[1]) * i) / n];
            const erg = spuren[si].bewege(q);
            if (erg === 'daneben') return neuAnfangen();
            if (erg === 'fertig') {
              aktiv = null; si++;
              if (si === spuren.length) return buchstabeFertig();
              return zeichne();
            }
          }
          letzter = p;
          zeichne();
        });
        const loslassen = e => { if (e.pointerId === aktiv) neuAnfangen(); }; // abgehoben vor dem Ende
        svg.addEventListener('pointerup', loslassen);
        svg.addEventListener('pointercancel', loslassen);
        zeichne();
      };
      zeigeBuchstabe();
    };
    neueRunde();
    return () => clearTimeout(timer);
  },
});
