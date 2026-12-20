// Sterne, Name, Fächer und Reihen-Auswahl im Speicher des Geräts – je Kind ein eigener Eintrag.
// Fehlender oder kaputter Speicher (privater Modus) → es läuft mit Standardwerten weiter.
import { MALREIHEN, KINDER, FACH_IDS, BUCHSTABEN } from '../inhalte.js';

const ALT = 'lernapp-v1'; // Eintrag aus der Zeit mit nur einem Kind → gehört dem Axolotl

const nurBekannte = liste => FACH_IDS.filter(f => liste.includes(f));
const nurBekannteBuchstaben = liste => BUCHSTABEN.map(x => x.b).filter(b => liste.includes(b));

export function erstelleSpeicher(store, kindId = 'axolotl') {
  // Schon der Zugriff auf localStorage kann werfen (z. B. „Cookies blockieren“ in Safari)
  if (store === undefined) { try { store = globalThis.localStorage; } catch { store = null; } }
  const kind = KINDER.find(k => k.id === kindId) || KINDER[0];
  const schluessel = `lernapp-kind-${kind.id}`;
  const standard = () => ({ sterne: 0, name: '', reihen: [...MALREIHEN.standard], faecher: [...kind.faecher], buchstaben: BUCHSTABEN.map(x => x.b), zahlenBis: 10 });
  let d = standard();
  try {
    let roh = store?.getItem(schluessel);
    if (!roh && kind.id === 'axolotl') roh = store?.getItem(ALT);
    if (roh) {
      const g = JSON.parse(roh);
      const faecher = Array.isArray(g.faecher) ? nurBekannte(g.faecher) : [];
      const buchstaben = Array.isArray(g.buchstaben) ? nurBekannteBuchstaben(g.buchstaben) : [];
      d = {
        sterne: Number.isFinite(g.sterne) ? g.sterne : 0,
        name: typeof g.name === 'string' ? g.name : '',
        reihen: Array.isArray(g.reihen) ? g.reihen : d.reihen,
        faecher: faecher.length ? faecher : d.faecher,
        buchstaben: buchstaben.length ? buchstaben : d.buchstaben,
        zahlenBis: g.zahlenBis === 20 ? 20 : 10,
      };
    }
  } catch { d = standard(); }

  const sichern = () => { try { store?.setItem(schluessel, JSON.stringify(d)); } catch { /* egal */ } };

  return {
    sterne: () => d.sterne,
    addSterne(n) { d.sterne += n; sichern(); return d.sterne; },
    name: () => d.name,
    setName(s) { d.name = String(s).trim().slice(0, 20); sichern(); },
    reihen: () => d.reihen.filter(r => MALREIHEN.reihen.includes(r)),
    setReihen(r) { d.reihen = r.filter(x => MALREIHEN.reihen.includes(x)); sichern(); },
    faecher: () => [...d.faecher],
    setFaecher(liste) { const f = nurBekannte(liste); if (f.length) { d.faecher = f; sichern(); } },
    buchstaben: () => [...d.buchstaben],
    setBuchstaben(liste) { const b = nurBekannteBuchstaben(liste); if (b.length) { d.buchstaben = b; sichern(); } },
    zahlenBis: () => d.zahlenBis,
    setZahlenBis(n) { if (n === 10 || n === 20) { d.zahlenBis = n; sichern(); } },
    reset() { d.sterne = 0; sichern(); },
  };
}
