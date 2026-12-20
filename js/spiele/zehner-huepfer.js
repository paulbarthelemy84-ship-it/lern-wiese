// Zahlen (Frosch): 10er-Hüpfer – in Zehnerschritten zählen: 10 bis 50 (Auswahl „10“) oder bis 100 (Auswahl „20“).
import { registriere } from './registry.js';
import { froschCtx } from './frosch-kopf.js';
import { folgeHuepfer } from './folge-huepfer.js';
import { zehnerFolge } from '../zahlen.js';

const ANSAGE = ['Zähle in Zehnerschritten. Fang bei zehn an.'];

registriere({
  id: 'zehner-huepfer',
  fach: 'zahlen',
  thema: '10er-Hüpfer',
  titel: '10er-Hüpfer',
  icon: 'bilder/zehner.svg',
  start(container, ctxEltern) {
    const ctx = froschCtx(ctxEltern);
    const folge = zehnerFolge(ctx.bis || 10);
    return folgeHuepfer(container, ctx, { steine: folge, folge, ansage: ANSAGE });
  },
});
