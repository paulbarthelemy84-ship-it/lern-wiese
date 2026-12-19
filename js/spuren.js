// Nachspuren: Striche abtasten und prüfen, ob der Finger/Stift dem Strich in der richtigen Richtung folgt.
// Ohne Bildschirm, damit testbar. Koordinaten im Feld 0–100 (siehe BUCHSTABEN in inhalte.js).

const abstand = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const rad = g => (g * Math.PI) / 180;

/** Punkte entlang aller Teile eines Strichs, in Zeichenrichtung, etwa alle `schritt` Einheiten. */
export function abtasten(strich, schritt = 2) {
  const punkte = [];
  const dazu = p => { if (!punkte.length || abstand(punkte.at(-1), p) > 1e-6) punkte.push(p); };
  for (const teil of strich) {
    if (teil.linie) {
      const [x1, y1, x2, y2] = teil.linie;
      const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / schritt));
      for (let i = 0; i <= n; i++) dazu([x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n]);
    } else if (teil.bogen) {
      const [cx, cy, rx, ry, von, bis] = teil.bogen;
      const n = Math.max(1, Math.ceil((Math.abs(rad(bis - von)) * Math.max(rx, ry)) / schritt));
      for (let i = 0; i <= n; i++) {
        const w = rad(von + ((bis - von) * i) / n);
        dazu([cx + rx * Math.cos(w), cy + ry * Math.sin(w)]);
      }
    }
  }
  return punkte;
}

const FENSTER = 12; // so viele Punkte darf ein Schritt höchstens nach vorn springen

/**
 * Prüfer für einen Strich.
 * start(p): nur am Anfang des Strichs (höchstens `toleranz` entfernt).
 * bewege(p): rückt vor, wenn p nahe an einem der nächsten Punkte liegt (nie zurück);
 *   'daneben', wenn p weit weg vom ganzen Strich ist; 'fertig' am Ende.
 */
export function erstelleSpur(strich, { toleranz = 14 } = {}) {
  const punkte = abtasten(strich);
  const n = punkte.length;
  let i = -1;
  return {
    punkte,
    start(p) {
      i = abstand(p, punkte[0]) <= toleranz ? 0 : -1;
      return i === 0;
    },
    bewege(p) {
      if (i < 0) return 'daneben';
      if (Math.min(...punkte.map(q => abstand(p, q))) > 1.6 * toleranz) return 'daneben';
      let beste = -1, bd = Infinity;
      for (let j = i; j <= Math.min(i + FENSTER, n - 1); j++) {
        const d = abstand(p, punkte[j]);
        if (d <= toleranz && d < bd) { beste = j; bd = d; }
      }
      if (beste > i) i = beste;
      return i >= n - 3 ? 'fertig' : 'weiter';
    },
    fortschritt: () => (i < 0 ? 0 : i / (n - 1)),
  };
}
