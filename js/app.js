// App-Gerüst: Navigation über location.hash, Kopfzeile, Eltern-Bereich.
//   #/                     „Wer spielt heute?“ (Auswahl des Kindes)
//   #/wiese                Wiese des gewählten Kindes
//   #/<fach>               Themen eines Fachs
//   #/<fach>/<thema>       Spiele eines Themas (+ Reihen-Auswahl)
//   #/spiel/<id>           ein Spiel
// Das gewählte Kind gilt nur bis zum Neuladen – danach kommt wieder die Auswahl.
import { WORTLISTEN, SILBEN, MALREIHEN, KINDER, BUCHSTABEN } from '../inhalte.js';
import * as ton from './ton.js';
import { erstelleSpeicher } from './speicher.js';
import { zahlWort } from './zahlen.js';
import { erstelleBelohnung } from './belohnung.js';
import { spieleFuer, themenFuer, spielMitId } from './spiele/registry.js';
import './spiele/alle.js';

const $ = s => document.querySelector(s);
const FAECHER = {
  deutsch: { titel: 'Deutsch', icon: 'bilder/deutsch.svg', klasse: 'deutsch' },
  mathe: { titel: 'Mathe', icon: 'bilder/mathe.svg', klasse: 'mathe' },
  buchstaben: { titel: 'Buchstaben', icon: 'bilder/buchstaben.svg', klasse: 'buchstaben' },
  zahlen: { titel: 'Zahlen', icon: 'bilder/zahlen.svg', klasse: 'zahlen' },
};
let aufraeumen = null;
let kind = null, speicher = null, belohnung = null;

function zeigeSterne(n, huepfen = false) {
  const p = $('#sterne-zahl');
  p.textContent = n;
  if (huepfen) { p.parentElement.classList.remove('hopp'); void p.offsetWidth; p.parentElement.classList.add('hopp'); }
}

/** Macht ein Kind zum aktiven: eigener Speicher, eigene Belohnung, eigener Sterne-Zähler. */
function waehleKind(id) {
  kind = KINDER.find(k => k.id === id) || KINDER[0];
  speicher = erstelleSpeicher(undefined, kind.id);
  belohnung = erstelleBelohnung(speicher, zeigeSterne);
  zeigeSterne(speicher.sterne());
}

function el(tag, attrs = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'onclick') e.onclick = v; else if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  }
  e.append(...kinder);
  return e;
}

function kachel({ titel, icon, klasse = '', hinweis = '', onclick }) {
  const k = el('button', { class: `kachel ${klasse}`, onclick },
    el('img', { src: icon, alt: '' }),
    el('span', { class: 'kachel-text' }, el('span', { text: titel }), hinweis ? el('small', { text: hinweis }) : ''));
  return k;
}

function kopf({ titel = '', zurueck = null, zahnrad = false, auswahl = false }) {
  $('#zurueck').hidden = !zurueck;
  $('#zurueck').onclick = () => { location.hash = zurueck; };
  const z = $('#kind-zeichen');
  z.hidden = auswahl || !kind;
  if (kind) z.querySelector('img').src = kind.zeichen;
  z.onclick = () => { location.hash = '#/'; };
  $('.sterne-pille').hidden = auswahl;
  $('#titel').textContent = titel;
  $('#zahnrad').hidden = !zahnrad;
}

/** Ein Thema mit nur einem Spiel (ohne Reihen-Auswahl) öffnet das Spiel direkt. */
const einzelspiel = spiele => (spiele.length === 1 && !spiele[0].braucheReihen ? spiele[0] : null);

// ---------- Bildschirme ----------

function werSpielt(main) {
  kopf({ zahnrad: true, auswahl: true });
  main.append(
    el('div', { class: 'begruessung' },
      el('img', { class: 'summi gross', src: 'bilder/summi.svg', alt: 'Biene Summi' }),
      el('h1', { text: 'Wer spielt heute?' })),
    el('div', { class: 'kacheln kinder' },
      ...KINDER.map(k => {
        const name = erstelleSpeicher(undefined, k.id).name();
        const knopf = kachel({ titel: name, icon: k.zeichen, klasse: `kind ${k.klasse}`,
          onclick: () => { waehleKind(k.id); location.hash = '#/wiese'; } });
        knopf.setAttribute('aria-label', name || k.id);
        return knopf;
      })));
}

function wiese(main) {
  kopf({ zahnrad: true });
  const name = speicher.name();
  main.append(
    el('div', { class: 'begruessung' },
      el('img', { class: 'summi gross', src: 'bilder/summi.svg', alt: 'Biene Summi' }),
      el('h1', { text: name ? `Hallo ${name}!` : 'Hallo!' }),
      el('p', { text: 'Was möchtest du heute üben?' })),
    el('div', { class: 'kacheln' },
      ...speicher.faecher().map(id => [id, FAECHER[id]]).map(([id, f]) =>
        kachel({ titel: f.titel, icon: f.icon, klasse: f.klasse, onclick: () => { location.hash = `#/${id}`; } }))));
}

function fach(main, fachId) {
  const f = FAECHER[fachId];
  if (!f || !speicher.faecher().includes(fachId)) return wiese(main);
  kopf({ titel: f.titel, zurueck: '#/wiese' });
  const themen = themenFuer(fachId);
  if (!themen.length) {
    main.append(el('div', { class: 'kommt-bald' },
      el('img', { class: 'summi gross', src: 'bilder/summi.svg', alt: 'Biene Summi' }),
      el('img', { class: 'fach-bild', src: f.icon, alt: '' }),
      el('p', { text: 'Kommt bald!' })));
    return;
  }
  if (fachId === 'zahlen') main.append(zahlenAuswahl());
  main.append(el('div', { class: 'kacheln' },
    ...themen.map(t => {
      const spiele = spieleFuer(fachId, t);
      const direkt = einzelspiel(spiele);
      const sperre = direkt?.gesperrt?.({ speicher }) || '';
      return kachel({ titel: t, icon: spiele[0].themaIcon || spiele[0].icon, klasse: f.klasse + (sperre ? ' gesperrt' : ''), hinweis: sperre,
        onclick: () => {
          if (sperre) return belohnung.falsch(null);
          location.hash = direkt ? `#/spiel/${direkt.id}` : `#/${fachId}/${encodeURIComponent(t)}`;
        } });
    })));
}

/** Zahlen-Bereich: bis 10 oder bis 20 – gilt für alle Zahlen-Spiele dieses Kindes. */
function zahlenAuswahl() {
  const knoepfe = el('div', { class: 'reihe-knoepfe' });
  const zeichne = () => { for (const k of knoepfe.children) k.setAttribute('aria-pressed', String(Number(k.dataset.bis) === speicher.zahlenBis())); };
  for (const n of [10, 20]) {
    const k = el('button', { class: 'haken zahlen-bis', 'data-bis': String(n), 'aria-label': `bis ${n}`, text: String(n) });
    k.onclick = () => { speicher.setZahlenBis(n); zeichne(); ton.sage([`bis ${zahlWort(n)}`]); };
    knoepfe.append(k);
  }
  zeichne();
  return el('div', { class: 'reihen' }, el('p', { text: 'Bis wohin?' }), knoepfe);
}

function reihenAuswahl(onchange) {
  const box = el('div', { class: 'reihen' }, el('p', { text: 'Welche Reihen übst du?' }));
  const knoepfe = el('div', { class: 'reihe-knoepfe' });
  for (const r of MALREIHEN.reihen) {
    const an = () => speicher.reihen().includes(r);
    const k = el('button', { class: 'haken', 'aria-pressed': String(an()), text: `${r}er` });
    k.onclick = () => {
      const neu = an() ? speicher.reihen().filter(x => x !== r) : [...speicher.reihen(), r];
      speicher.setReihen(MALREIHEN.reihen.filter(x => neu.includes(x)));
      k.setAttribute('aria-pressed', String(an()));
      onchange();
    };
    knoepfe.append(k);
  }
  box.append(knoepfe);
  return box;
}

function thema(main, fachId, themaName) {
  const f = FAECHER[fachId];
  const spiele = spieleFuer(fachId, themaName);
  if (!f || !spiele.length || !speicher.faecher().includes(fachId)) return fach(main, fachId);
  kopf({ titel: themaName, zurueck: `#/${fachId}` });
  const liste = el('div', { class: 'kacheln' });
  const zeichne = () => {
    const leer = speicher.reihen().length === 0;
    liste.replaceChildren(...spiele.map(s => {
      const passtNicht = s.nurReihen && !speicher.reihen().some(r => s.nurReihen.includes(r));
      const gesperrt = s.braucheReihen && (leer || passtNicht);
      const k = kachel({ titel: s.titel, icon: s.icon, klasse: f.klasse + (gesperrt ? ' gesperrt' : ''),
        hinweis: leer ? 'Wähle zuerst eine Reihe' : passtNicht ? `Nur bei der ${s.nurReihen.join('er- und ')}er-Reihe` : '',
        onclick: () => { if (gesperrt) belohnung.falsch(null); else location.hash = `#/spiel/${s.id}`; } });
      return k;
    }));
  };
  if (spiele.some(s => s.braucheReihen)) main.append(reihenAuswahl(zeichne));
  main.append(liste);
  zeichne();
}

function spiel(main, id) {
  const s = spielMitId(id);
  if (!s || !speicher.faecher().includes(s.fach)) { main.className = ''; return wiese(main); } // Spiel gehört nicht zu diesem Kind
  const themaHash = einzelspiel(spieleFuer(s.fach, s.thema)) ? `#/${s.fach}` : `#/${s.fach}/${encodeURIComponent(s.thema)}`;
  if (s.braucheReihen && speicher.reihen().length === 0) { location.hash = themaHash; return; }
  if (s.gesperrt?.({ speicher })) { location.hash = themaHash; return; }
  kopf({ titel: s.titel, zurueck: themaHash });
  const buehne = el('div', { class: 'buehne' });
  main.append(buehne);
  aufraeumen = s.start(buehne, {
    inhalte: { WORTLISTEN, SILBEN, MALREIHEN, BUCHSTABEN },
    speicher,
    reihen: speicher.reihen(),
    bis: speicher.zahlenBis(),
    belohnung,
    zurueck: () => { location.hash = themaHash; },
  }) || null;
}

function zeige() {
  if (aufraeumen) { try { aufraeumen(); } catch { /* egal */ } aufraeumen = null; }
  ton.stopp();
  const main = $('#inhalt');
  main.replaceChildren();
  main.className = '';
  let a, b;
  try { [a, b] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); } catch { a = ''; }
  if (!a) werSpielt(main);
  else if (!kind) { location.replace('#/'); return; }
  else if (a === 'wiese') wiese(main);
  else if (a === 'spiel') { main.className = 'im-spiel'; spiel(main, b); }
  else if (!b) fach(main, a);
  else thema(main, a, b);
  window.scrollTo(0, 0);
}

// ---------- Eltern-Bereich (Zahnrad 1 s gedrückt halten) ----------

// Der Dialog bearbeitet ein Kind (vorgewählt: das aktive, auf der Auswahl das erste).
// Name, Fächer und Buchstaben gelten erst mit „Speichern“, Sterne-Reset sofort nach Rückfrage.
let bearbeitet = null, entwurf = [], entwurfBuchstaben = [];

/** Häkchen-Knöpfe für eine Liste; der letzte gewählte bleibt (wackelt nur). */
function hakenGruppe(ziel, eintraege, holen, setzen) {
  ziel.replaceChildren(...eintraege.map(({ id, titel }) => {
    const k = el('button', { class: 'haken', 'aria-pressed': String(holen().includes(id)), text: titel });
    k.onclick = () => {
      const liste = holen();
      if (liste.includes(id)) {
        if (liste.length === 1) { k.classList.remove('wackeln'); void k.offsetWidth; k.classList.add('wackeln'); return; }
        setzen(liste.filter(x => x !== id));
      } else setzen([...liste, id]);
      k.setAttribute('aria-pressed', String(holen().includes(id)));
    };
    return k;
  }));
}

function elternKind(id) {
  const ks = erstelleSpeicher(undefined, id);
  bearbeitet = id;
  entwurf = ks.faecher();
  entwurfBuchstaben = ks.buchstaben();
  $('#eltern-name').value = ks.name();
  for (const b of $('#eltern-kinder').children) b.setAttribute('aria-pressed', String(b.dataset.kind === id));
  const name = ks.name() || id[0].toUpperCase() + id.slice(1);
  $('#eltern-reset').textContent = `Sterne von ${name} auf 0 setzen`;
  // das letzte Fach bleibt – sonst wäre die Wiese leer
  hakenGruppe($('#eltern-faecher'), Object.entries(FAECHER).map(([id, f]) => ({ id, titel: f.titel })),
    () => entwurf, l => { entwurf = l; zeigeBuchstabenBereich(); });
  hakenGruppe($('#eltern-buchstaben'), BUCHSTABEN.map(x => ({ id: x.b, titel: x.b })),
    () => entwurfBuchstaben, l => { entwurfBuchstaben = l; });
  zeigeBuchstabenBereich();
}
const zeigeBuchstabenBereich = () => { $('#eltern-buchstaben-bereich').hidden = !entwurf.includes('buchstaben'); };

// ---------- Laute aufnehmen (für alle Kinder gleich) ----------
let aufnahme = null; // { b, stopp() } während einer Aufnahme

function zeichneLaute() {
  $('#laute-liste').replaceChildren(...BUCHSTABEN.map(x => {
    const laeuft = aufnahme?.b === x.b;
    const auf = el('button', { class: 'rund' + (laeuft ? ' nimmt-auf' : ''), 'aria-label': laeuft ? `Aufnahme ${x.b} stoppen` : `Laut ${x.b} aufnehmen`, text: laeuft ? '⏹' : '🎤' });
    const hoer = el('button', { class: 'rund', 'aria-label': `Laut ${x.b} anhören`, text: '▶' });
    const weg = el('button', { class: 'rund', 'aria-label': `Laut ${x.b} löschen`, text: '🗑' });
    hoer.disabled = weg.disabled = !ton.hatLaut(x.b) || laeuft;
    auf.onclick = () => (laeuft ? aufnahme.stopp() : nimmLautAuf(x.b));
    hoer.onclick = () => ton.sage([{ laut: x.b }]);
    weg.onclick = async () => { if (confirm(`Aufnahme für ${x.b} löschen?`)) { await ton.loescheLaut(x.b); zeichneLaute(); } };
    return el('div', { class: 'laut-zeile' },
      el('b', { class: 'abc', text: x.b }), el('img', { src: x.bild, alt: x.wort }), auf, hoer, weg);
  }));
}

async function nimmLautAuf(b) {
  if (aufnahme) return;
  const hinweis = $('#laute-hinweis');
  hinweis.hidden = true;
  ton.stopp();
  try {
    const rec = await ton.nimmAuf();
    aufnahme = { b, stopp: () => rec.stopp() };
    zeichneLaute();
    const blob = await rec.fertig;
    if (blob.size) await ton.speichereLaut(b, blob);
  } catch {
    hinweis.textContent = 'Mikrofon nicht erlaubt – bitte in den Browser-Einstellungen freigeben.';
    hinweis.hidden = false;
  }
  aufnahme = null;
  zeichneLaute();
  if (ton.hatLaut(b)) ton.sage([{ laut: b }]);
}

function elternBereich() {
  $('#eltern-kinder').replaceChildren(...KINDER.map(k => {
    const b = el('button', { class: 'haken', 'data-kind': k.id, 'aria-label': k.id },
      el('img', { src: k.zeichen, alt: '' }));
    b.onclick = () => elternKind(k.id);
    return b;
  }));
  elternKind(kind && location.hash.replace(/^#\/?/, '') ? kind.id : KINDER[0].id);
  $('#eltern').showModal();
}
function zahnradEinrichten() {
  const z = $('#zahnrad');
  let t = null;
  const los = () => { z.classList.add('drueckt'); t = setTimeout(() => { z.classList.remove('drueckt'); elternBereich(); }, 1000); };
  const loslassen = () => { clearTimeout(t); z.classList.remove('drueckt'); };
  z.addEventListener('pointerdown', los);
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) z.addEventListener(e, loslassen);
  z.addEventListener('contextmenu', e => e.preventDefault());
  $('#eltern-speichern').onclick = () => {
    const ks = erstelleSpeicher(undefined, bearbeitet);
    ks.setName($('#eltern-name').value);
    ks.setFaecher(entwurf);
    ks.setBuchstaben(entwurfBuchstaben);
    if (kind?.id === bearbeitet) waehleKind(bearbeitet);
    ton.stopp();
    $('#eltern').close();
    zeige();
  };
  $('#eltern-reset').onclick = () => {
    if (!confirm('Wirklich alle Sterne dieses Kindes auf 0 setzen?')) return;
    erstelleSpeicher(undefined, bearbeitet).reset();
    if (kind?.id === bearbeitet) waehleKind(bearbeitet);
  };
  $('#eltern-schliessen').onclick = () => { ton.stopp(); $('#eltern').close(); };
  $('#eltern-ton').onclick = () => {
    const aufnahme = BUCHSTABEN.find(x => ton.hatLaut(x.b));
    ton.sage(['Hallo! So laut bin ich gerade. Drücke jetzt die Tasten am Handy, bis es angenehm ist. Eins, zwei, drei, vier, fünf.',
      ...(aufnahme ? [{ laut: aufnahme.b }] : [])]);
  };
  $('#eltern').addEventListener('close', () => ton.stopp());
  $('#eltern-laute').onclick = () => { zeichneLaute(); $('#laute').showModal(); };
  $('#laute-fertig').onclick = () => $('#laute').close();
  $('#laute').addEventListener('close', () => { aufnahme?.stopp(); ton.stopp(); zeige(); });
}

zahnradEinrichten();
window.addEventListener('hashchange', zeige);
await ton.mitZeitlimit(ton.ladeLaute(), 1500); // hängt der Speicher, startet die App trotzdem
zeige();
