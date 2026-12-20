// Zahlen (Frosch): 2er-Hüpfer – in Zweierschritten vorwärts oder rückwärts zählen.
// Ablauf: Richtung wählen (⬆/⬇) → Start wählen (1/2 bzw. 10/9 oder 20/19, oder 👆 selbst aussuchen) → Steine antippen.
import { registriere } from './registry.js';
import { froschKopf, froschCtx } from './frosch-kopf.js';
import { folgeHuepfer } from './folge-huepfer.js';
import { zahlWort, zweierFolge, ZWEIER_MIN } from '../zahlen.js';
import { sage } from '../ton.js';

/** Bildschirm mit großen Wahl-Knöpfen; jeder Knopf: { label, aria, wert }. */
function wahl(container, ansage, knoepfe, gewaehlt) {
  const liste = document.createElement('div');
  liste.className = 'antworten zweier-wahl';
  liste.style.gridTemplateColumns = `repeat(${knoepfe.length}, 1fr)`;
  for (const k of knoepfe) {
    const b = document.createElement('button');
    b.className = 'antwort';
    b.textContent = k.label;
    b.setAttribute('aria-label', k.aria);
    b.onclick = () => gewaehlt(k.wert);
    liste.append(b);
  }
  container.replaceChildren(froschKopf(ansage, '<img class="zweier-bild" src="bilder/zweier.svg" alt="">'), liste);
  sage(ansage);
}

registriere({
  id: 'zweier-huepfer',
  fach: 'zahlen',
  thema: '2er-Hüpfer',
  titel: '2er-Hüpfer',
  icon: 'bilder/zweier.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    const bis = ctx.bis || 10;
    const steine = Array.from({ length: bis }, (_, i) => i + 1);
    let aufraeumen = null;

    const richtungWaehlen = () => {
      if (aufraeumen) { aufraeumen(); aufraeumen = null; }
      wahl(container, ['Vorwärts oder rückwärts?'], [
        { label: '⬆', aria: 'Vorwärts', wert: 'vor' },
        { label: '⬇', aria: 'Rückwärts', wert: 'zurueck' },
      ], r => startWaehlen(r));
    };

    const startWaehlen = richtung => {
      const vor = richtung === 'vor';
      const feste = vor ? [1, 2] : [bis, bis - 1];
      wahl(container, [vor ? 'Vorwärts.' : 'Rückwärts.', 'Wo fängst du an?'], [
        ...feste.map(n => ({ label: String(n), aria: `bei ${n}`, wert: n })),
        { label: '👆', aria: 'Selbst aussuchen', wert: null },
      ], start => spielen(richtung, start));
    };

    const spielen = (richtung, start) => {
      const vor = richtung === 'vor';
      const gemeinsam = { steine, nochmal: richtungWaehlen };
      if (start != null) {
        aufraeumen = folgeHuepfer(container, ctx, {
          ...gemeinsam,
          folge: zweierFolge(start, richtung, bis),
          start,
          ansage: [`Zähle in Zweierschritten ${vor ? 'vorwärts' : 'rückwärts'}. Du bist bei ${zahlWort(start)}.`],
        });
        return;
      }
      let gewaehlt = false;
      aufraeumen = folgeHuepfer(container, ctx, {
        ...gemeinsam,
        folge: z => zweierFolge(z, richtung, bis),
        // nach der Startwahl wiederholt 🔊 die neue Aufgabe statt „Tippe die Zahl …“
        ansage: () => (gewaehlt ? [`Zähle in Zweierschritten ${vor ? 'vorwärts' : 'rückwärts'} weiter.`] : ['Tippe die Zahl, bei der du anfängst.']),
        vorher(z) {
          if (zweierFolge(z, richtung, bis).length >= ZWEIER_MIN) {
            gewaehlt = true;
            sage([zahlWort(z), `Jetzt in Zweierschritten ${vor ? 'vorwärts' : 'rückwärts'}.`]);
            return true;
          }
          sage([vor ? 'Such dir eine kleinere Zahl.' : 'Such dir eine größere Zahl.']);
          return false;
        },
        beimRichtig(z, i) { if (i > 0) sage([zahlWort(z)]); },
      });
    };

    richtungWaehlen();
    return () => { if (aufraeumen) aufraeumen(); };
  },
});
