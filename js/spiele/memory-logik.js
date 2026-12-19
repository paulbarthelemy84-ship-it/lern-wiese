// Memory-Spielregeln ohne Bildschirm – damit sie getestet werden können.
import { mische } from '../aufgaben.js';

/**
 * paare: [{ id, a, b }] – a und b sind die HTML-Inhalte der beiden Karten (beim Wörter-Memory gleich).
 * Liefert karten [{ kartenId, paarId, html, seite: 'a'|'b' }] und tippe(kartenId) → 'offen' | 'treffer' | 'daneben' | 'ignoriert'.
 */
export function erstelleMemory(paare, rnd = Math.random) {
  const karten = mische(paare.flatMap(p => [{ paarId: p.id, html: p.a, seite: 'a' }, { paarId: p.id, html: p.b, seite: 'b' }]), rnd)
    .map((k, kartenId) => ({ ...k, kartenId }));
  let offen = [];
  const gefunden = new Set();

  return {
    karten,
    tippe(id) {
      const k = karten[id];
      if (!k || gefunden.has(id) || offen.includes(id) || offen.length >= 2) return 'ignoriert';
      offen.push(id);
      if (offen.length === 1) return 'offen';
      const [a, b] = offen.map(i => karten[i]);
      if (a.paarId === b.paarId) {
        offen.forEach(i => gefunden.add(i));
        offen = [];
        return 'treffer';
      }
      return 'daneben';
    },
    /** offene (falsche) Karten wieder umdrehen; liefert ihre ids */
    schliesse() { const z = offen; offen = []; return z; },
    fertig: () => gefunden.size === karten.length,
  };
}
