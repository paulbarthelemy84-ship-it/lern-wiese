// App-Gerüst: Navigation über location.hash, Kopfzeile, Eltern-Bereich.
//   #/                     „Wer spielt heute?“ (Auswahl des Kindes)
//   #/wiese                Wiese des gewählten Kindes
//   #/<fach>               Themen eines Fachs
//   #/<fach>/<thema>       Spiele eines Themas (+ Reihen-Auswahl)
//   #/spiel/<id>           ein Spiel
// Das gewählte Kind gilt nur bis zum Neuladen – danach kommt wieder die Auswahl.
import { WORTLISTEN, SILBEN, MALREIHEN, KINDER } from '../inhalte.js';
import { erstelleSpeicher } from './speicher.js';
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
  main.append(el('div', { class: 'kacheln' },
    ...themen.map(t => {
      const spiele = spieleFuer(fachId, t);
      const direkt = einzelspiel(spiele);
      return kachel({ titel: t, icon: spiele[0].themaIcon || spiele[0].icon, klasse: f.klasse,
        onclick: () => { location.hash = direkt ? `#/spiel/${direkt.id}` : `#/${fachId}/${encodeURIComponent(t)}`; } });
    })));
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
  kopf({ titel: s.titel, zurueck: themaHash });
  const buehne = el('div', { class: 'buehne' });
  main.append(buehne);
  aufraeumen = s.start(buehne, {
    inhalte: { WORTLISTEN, SILBEN, MALREIHEN },
    speicher,
    reihen: speicher.reihen(),
    belohnung,
    zurueck: () => { location.hash = themaHash; },
  }) || null;
}

function zeige() {
  if (aufraeumen) { try { aufraeumen(); } catch { /* egal */ } aufraeumen = null; }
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
// Name und Fächer gelten erst mit „Speichern“, Sterne-Reset sofort nach Rückfrage.
let bearbeitet = null, entwurf = [];

function elternKind(id) {
  const ks = erstelleSpeicher(undefined, id);
  bearbeitet = id;
  entwurf = ks.faecher();
  $('#eltern-name').value = ks.name();
  for (const b of $('#eltern-kinder').children) b.setAttribute('aria-pressed', String(b.dataset.kind === id));
  const name = ks.name() || id[0].toUpperCase() + id.slice(1);
  $('#eltern-reset').textContent = `Sterne von ${name} auf 0 setzen`;
  zeichneFaecher();
}

function zeichneFaecher() {
  $('#eltern-faecher').replaceChildren(...Object.entries(FAECHER).map(([id, f]) => {
    const k = el('button', { class: 'haken', 'aria-pressed': String(entwurf.includes(id)), text: f.titel });
    k.onclick = () => {
      if (entwurf.includes(id)) {
        if (entwurf.length === 1) { // das letzte Fach bleibt – sonst wäre die Wiese leer
          k.classList.remove('wackeln'); void k.offsetWidth; k.classList.add('wackeln');
          return;
        }
        entwurf = entwurf.filter(x => x !== id);
      } else entwurf = [...entwurf, id];
      k.setAttribute('aria-pressed', String(entwurf.includes(id)));
    };
    return k;
  }));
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
  const stopp = () => { clearTimeout(t); z.classList.remove('drueckt'); };
  z.addEventListener('pointerdown', los);
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) z.addEventListener(e, stopp);
  z.addEventListener('contextmenu', e => e.preventDefault());
  $('#eltern-speichern').onclick = () => {
    const ks = erstelleSpeicher(undefined, bearbeitet);
    ks.setName($('#eltern-name').value);
    ks.setFaecher(entwurf);
    if (kind?.id === bearbeitet) waehleKind(bearbeitet);
    $('#eltern').close();
    zeige();
  };
  $('#eltern-reset').onclick = () => {
    if (!confirm('Wirklich alle Sterne dieses Kindes auf 0 setzen?')) return;
    erstelleSpeicher(undefined, bearbeitet).reset();
    if (kind?.id === bearbeitet) waehleKind(bearbeitet);
  };
  $('#eltern-schliessen').onclick = () => $('#eltern').close();
}

zahnradEinrichten();
window.addEventListener('hashchange', zeige);
zeige();
