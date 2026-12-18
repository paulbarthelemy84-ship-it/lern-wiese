// Mathe: Mal-Memory – Aufgabe (4 · 5) und Ergebnis (20) als Paar finden. Druckbar.
import { registriere } from './registry.js';
import { memorySpiel } from './memory.js';
import { malPaare, malPaareMax } from './mal-memory-paare.js';

registriere({
  id: 'mal-memory',
  fach: 'mathe',
  thema: 'Malreihen',
  titel: 'Mal-Memory',
  icon: 'bilder/karten.svg',
  braucheReihen: true,
  start(container, ctx) {
    const max = malPaareMax(ctx.reihen);
    return memorySpiel(container, ctx, {
      paareFuer: n => malPaare(ctx.reihen, n),
      anzahlOptionen: [6, 8, 10].filter(n => n <= max),
      alle: Math.min(10, max),
      allePaare: () => malPaare(ctx.reihen, max),
    });
  },
});
