// Deutsch: Wörter-Memory mit den Wortlisten aus inhalte.js.
import { registriere } from './registry.js';
import { memorySpiel } from './memory.js';
import { karteHTML } from '../fibel.js';
import { mische } from '../aufgaben.js';

registriere({
  id: 'woerter-memory',
  fach: 'deutsch',
  thema: 'Wörter-Memory',
  titel: 'Wörter-Memory',
  icon: 'bilder/karten.svg',
  start(container, ctx) {
    let aufraeumen = null;
    const { WORTLISTEN, SILBEN } = ctx.inhalte;

    const waehle = () => {
      aufraeumen?.();
      container.innerHTML = '<p class="frage">Welche Wörter übst du?</p><div class="kacheln"></div>';
      const k = container.querySelector('.kacheln');
      for (const liste of WORTLISTEN) {
        const b = document.createElement('button');
        b.className = 'kachel deutsch';
        b.innerHTML = '<img src="bilder/karten.svg" alt=""><span class="kachel-text"><span></span><small></small></span>';
        b.querySelector('span span').textContent = liste.titel;
        b.querySelector('small').textContent = `${liste.woerter.length} Wörter`;
        b.onclick = () => spiele(liste);
        k.append(b);
      }
    };

    const spiele = liste => {
      const zuPaar = w => { const h = karteHTML(w, SILBEN); return { id: w[0], a: h, b: h }; };
      container.innerHTML = '';
      const titel = document.createElement('p');
      titel.className = 'frage';
      titel.textContent = liste.titel;
      const flaeche = document.createElement('div');
      container.append(titel, flaeche);
      aufraeumen = memorySpiel(flaeche, ctx, {
        paareFuer: n => mische(liste.woerter).slice(0, n).map(zuPaar),
        anzahlOptionen: [6, 8, 12],
        alle: liste.woerter.length,
        allePaare: () => liste.woerter.map(zuPaar),
      });
    };

    waehle();
    return () => aufraeumen?.();
  },
});
