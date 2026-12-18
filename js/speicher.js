// Sterne, Name und Reihen-Auswahl im Speicher des Geräts.
// Fehlender oder kaputter Speicher (privater Modus) → es läuft mit Standardwerten weiter.
import { MALREIHEN } from '../inhalte.js';

const SCHLUESSEL = 'lernapp-v1';

export function erstelleSpeicher(store) {
  // Schon der Zugriff auf localStorage kann werfen (z. B. „Cookies blockieren“ in Safari)
  if (store === undefined) { try { store = globalThis.localStorage; } catch { store = null; } }
  const standard = () => ({ sterne: 0, name: '', reihen: [...MALREIHEN.standard] });
  let d = standard();
  try {
    const roh = store?.getItem(SCHLUESSEL);
    if (roh) {
      const g = JSON.parse(roh);
      d = {
        sterne: Number.isFinite(g.sterne) ? g.sterne : 0,
        name: typeof g.name === 'string' ? g.name : '',
        reihen: Array.isArray(g.reihen) ? g.reihen : d.reihen,
      };
    }
  } catch { d = standard(); }

  const sichern = () => { try { store?.setItem(SCHLUESSEL, JSON.stringify(d)); } catch { /* egal */ } };

  return {
    sterne: () => d.sterne,
    addSterne(n) { d.sterne += n; sichern(); return d.sterne; },
    name: () => d.name,
    setName(s) { d.name = String(s).trim().slice(0, 20); sichern(); },
    reihen: () => d.reihen.filter(r => MALREIHEN.reihen.includes(r)),
    setReihen(r) { d.reihen = r.filter(x => MALREIHEN.reihen.includes(x)); sichern(); },
    reset() { d.sterne = 0; sichern(); },
  };
}
