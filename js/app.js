// App-Gerüst: Navigation über location.hash, Kopfzeile, Eltern-Bereich.
//   #/                     Start
//   #/<fach>               Themen eines Fachs
//   #/<fach>/<thema>       Spiele eines Themas (+ Reihen-Auswahl)
//   #/spiel/<id>           ein Spiel
import { WORTLISTEN, SILBEN, MALREIHEN } from '../inhalte.js';
import { erstelleSpeicher } from './speicher.js';
import { erstelleBelohnung } from './belohnung.js';
import { spieleFuer, themenFuer, spielMitId } from './spiele/registry.js';
import './spiele/alle.js';

const speicher = erstelleSpeicher();
const $ = s => document.querySelector(s);
const FAECHER = {
  deutsch: { titel: 'Deutsch', icon: 'bilder/deutsch.svg', klasse: 'deutsch' },
  mathe: { titel: 'Mathe', icon: 'bilder/mathe.svg', klasse: 'mathe' },
};
let aufraeumen = null;

function zeigeSterne(n, huepfen = false) {
  const p = $('#sterne-zahl');
  p.textContent = n;
  if (huepfen) { p.parentElement.classList.remove('hopp'); void p.offsetWidth; p.parentElement.classList.add('hopp'); }
}
const belohnung = erstelleBelohnung(speicher, zeigeSterne);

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

function kopf({ titel = '', zurueck = null, zahnrad = false }) {
  $('#zurueck').hidden = !zurueck;
  $('#zurueck').onclick = () => { location.hash = zurueck; };
  $('#titel').textContent = titel;
  $('#zahnrad').hidden = !zahnrad;
}

/** Ein Thema mit nur einem Spiel (ohne Reihen-Auswahl) öffnet das Spiel direkt. */
const einzelspiel = spiele => (spiele.length === 1 && !spiele[0].braucheReihen ? spiele[0] : null);

// ---------- Bildschirme ----------

function start(main) {
  kopf({ zahnrad: true });
  const name = speicher.name();
  main.append(
    el('div', { class: 'begruessung' },
      el('img', { class: 'summi gross', src: 'bilder/summi.svg', alt: 'Biene Summi' }),
      el('h1', { text: name ? `Hallo ${name}!` : 'Hallo!' }),
      el('p', { text: 'Was möchtest du heute üben?' })),
    el('div', { class: 'kacheln' },
      ...Object.entries(FAECHER).map(([id, f]) =>
        kachel({ titel: f.titel, icon: f.icon, klasse: f.klasse, onclick: () => { location.hash = `#/${id}`; } }))));
}

function fach(main, fachId) {
  const f = FAECHER[fachId];
  if (!f) return start(main);
  kopf({ titel: f.titel, zurueck: '#/' });
  main.append(el('div', { class: 'kacheln' },
    ...themenFuer(fachId).map(t => {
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
  if (!f || !spiele.length) return fach(main, fachId);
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
  if (!s) return start(main);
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
  if (!a) start(main);
  else if (a === 'spiel') { main.className = 'im-spiel'; spiel(main, b); }
  else if (!b) fach(main, a);
  else thema(main, a, b);
  window.scrollTo(0, 0);
}

// ---------- Eltern-Bereich (Zahnrad 1 s gedrückt halten) ----------

function elternBereich() {
  const d = $('#eltern');
  $('#eltern-name').value = speicher.name();
  d.showModal();
}
function zahnradEinrichten() {
  const z = $('#zahnrad');
  let t = null;
  const los = () => { z.classList.add('drueckt'); t = setTimeout(() => { z.classList.remove('drueckt'); elternBereich(); }, 1000); };
  const stopp = () => { clearTimeout(t); z.classList.remove('drueckt'); };
  z.addEventListener('pointerdown', los);
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) z.addEventListener(e, stopp);
  z.addEventListener('contextmenu', e => e.preventDefault());
  $('#eltern-speichern').onclick = () => { speicher.setName($('#eltern-name').value); $('#eltern').close(); zeige(); };
  $('#eltern-reset').onclick = () => {
    if (confirm('Wirklich alle Sterne auf 0 setzen?')) { speicher.reset(); zeigeSterne(0); }
  };
  $('#eltern-schliessen').onclick = () => $('#eltern').close();
}

zeigeSterne(speicher.sterne());
zahnradEinrichten();
window.addEventListener('hashchange', zeige);
zeige();
