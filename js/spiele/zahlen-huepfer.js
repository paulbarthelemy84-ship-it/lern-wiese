// Zahlen (Frosch): Zahlen-Hüpfer – 1 bis 10 (oder 20) der Reihe nach antippen, jede Zahl wird gesagt, Summi hüpft mit.
import { registriere } from './registry.js';
import { froschCtx } from './frosch-kopf.js';
import { folgeHuepfer } from './folge-huepfer.js';

const ANSAGE = ['Tippe die Zahlen der Reihe nach. Fang bei eins an.'];

registriere({
  id: 'zahlen-huepfer',
  fach: 'zahlen',
  thema: 'Zahlen-Hüpfer',
  titel: 'Zahlen-Hüpfer',
  icon: 'bilder/stein.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    const folge = Array.from({ length: ctx.bis || 10 }, (_, i) => i + 1);
    return folgeHuepfer(container, ctx, { steine: folge, folge, ansage: ANSAGE });
  },
});
