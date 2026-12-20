// Ton für die Frosch-Spiele: Sprachausgabe des Geräts, selbst aufgenommene Laute.
// Alles ist freiwillig: fehlt Sprachausgabe, Mikrofon oder Speicher, bleibt es einfach still.
const g = globalThis;
const DB = 'lernapp-ton', STORE = 'laute';

/** Deutsche Stimme: de-AT vor de-DE vor sonstigem Deutsch, sonst keine. */
export function stimmeWaehlen(stimmen) {
  const de = stimmen.filter(s => /^de([-_]|$)/i.test(s.lang));
  return de.find(s => /^de[-_]AT/i.test(s.lang)) || de.find(s => /^de[-_]DE/i.test(s.lang)) || de[0] || null;
}

/**
 * Womit sprechen? Deutsche Stimme → diese. Nur fremde Stimmen → gar nicht (still statt Englisch).
 * Leere Liste (Android lädt Stimmen oft erst später) → mit Sprache de-DE versuchen.
 */
export function stimmeFuer(stimmen) {
  if (!stimmen.length) return { voice: null, lang: 'de-DE' };
  const v = stimmeWaehlen(stimmen);
  return v ? { voice: v, lang: v.lang } : null;
}

/** Wartet höchstens ms – damit ein hängender Speicher die App nicht blockiert. */
export const mitZeitlimit = (p, ms) => Promise.race([p, new Promise(ok => setTimeout(ok, ms))]);

// ---------- Laute im Speicher (IndexedDB) ----------
const laute = new Map(); // Buchstabe → Blob

function oeffne() {
  return new Promise((ok, fehler) => {
    if (!g.indexedDB) return fehler(new Error('kein IndexedDB'));
    const r = g.indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fehler(r.error);
  });
}
async function mitStore(modus, tu) {
  const db = await oeffne();
  return new Promise((ok, fehler) => {
    const t = db.transaction(STORE, modus);
    const erg = tu(t.objectStore(STORE));
    t.oncomplete = () => { db.close(); ok(erg?.result); };
    t.onerror = () => { db.close(); fehler(t.error); };
  });
}

/** Einmal beim Start: alle Aufnahmen in den Zwischenspeicher laden. */
export async function ladeLaute() {
  laute.clear();
  try {
    await mitStore('readonly', s => {
      const r = s.openCursor();
      r.onsuccess = () => { const c = r.result; if (c) { laute.set(c.key, c.value); c.continue(); } };
      return null;
    });
  } catch { /* kein Speicher → keine Laute */ }
}
export const hatLaut = b => laute.has(b);
export async function speichereLaut(b, blob) { await mitStore('readwrite', s => s.put(blob, b)); laute.set(b, blob); }
export async function loescheLaut(b) { await mitStore('readwrite', s => s.delete(b)); laute.delete(b); }

// ---------- Abspielen ----------
let lauf = 0;          // jede neue Ansage bekommt eine Nummer; alte brechen ab
let audio = null;

function sprich(text) {
  const ss = g.speechSynthesis;
  if (!ss || !g.SpeechSynthesisUtterance) return Promise.resolve();
  return new Promise(ok => {
    const wahl = stimmeFuer(ss.getVoices?.() || []);
    if (!wahl) return ok();
    const u = new g.SpeechSynthesisUtterance(text);
    if (wahl.voice) u.voice = wahl.voice;
    u.lang = wahl.lang;
    u.rate = 0.9;
    const t = setTimeout(ok, 6000);   // falls onend nie kommt
    u.onend = u.onerror = () => { clearTimeout(t); ok(); };
    ss.speak(u);
  });
}

function spieleLaut(b) {
  const blob = laute.get(b);
  if (!blob || !g.Audio || !g.URL?.createObjectURL) return Promise.resolve();
  return new Promise(ok => {
    const url = g.URL.createObjectURL(blob);
    audio = new g.Audio(url);
    const ende = () => { clearTimeout(t); g.URL.revokeObjectURL(url); ok(); };
    const t = setTimeout(ende, 5000);
    audio.onended = audio.onerror = ende;
    audio.play().catch(ende);
  });
}

/** Teile der Reihe nach: Text wird gesprochen, { laut: 'K' } spielt die Aufnahme (fehlt sie: übersprungen). */
export async function sage(teile) {
  stopp();
  const meins = ++lauf;
  for (const t of teile) {
    if (meins !== lauf) return;
    if (typeof t === 'string') await sprich(t);
    else if (t?.laut) await spieleLaut(t.laut);
  }
}

/** Ansage für „Ton testen“ im Elternbereich: kurze Teile (jeder unter dem 6-s-Limit von sprich), danach eine Aufnahme. */
export const tonTestTeile = laut => [
  'Hallo! So laut bin ich gerade.',
  'Drücke jetzt die Tasten am Handy,',
  'bis es angenehm ist.',
  'Eins, zwei, drei, vier, fünf.',
  ...(laut ? [{ laut }] : []),
];

/** Sofort still. */
export function stopp() {
  lauf++;
  try { g.speechSynthesis?.cancel(); } catch { /* egal */ }
  if (audio) { try { audio.pause(); } catch { /* egal */ } audio = null; }
}

// ---------- Aufnehmen ----------
/** Startet eine Aufnahme (max. 3 s). Wirft, wenn es kein Mikrofon gibt oder es nicht erlaubt ist. */
export async function nimmAuf() {
  if (!g.navigator?.mediaDevices?.getUserMedia || !g.MediaRecorder) throw new Error('kein Mikrofon');
  const strom = await g.navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new g.MediaRecorder(strom);
  const teile = [];
  rec.ondataavailable = e => { if (e.data.size) teile.push(e.data); };
  const fertig = new Promise(ok => {
    rec.onstop = () => { strom.getTracks().forEach(t => t.stop()); ok(new Blob(teile, { type: rec.mimeType || 'audio/webm' })); };
  });
  rec.start();
  const auto = setTimeout(() => rec.state === 'recording' && rec.stop(), 3000);
  return {
    fertig,
    stopp() { clearTimeout(auto); if (rec.state === 'recording') rec.stop(); return fertig; },
  };
}
