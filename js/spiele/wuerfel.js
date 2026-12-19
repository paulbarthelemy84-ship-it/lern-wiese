// Würfelbild als HTML (3×3-Raster mit Punkten) – passt sich der Größe des umgebenden Elements an.
import { WUERFEL_PUNKTE } from '../zahlen.js';

export function wuerfelHtml(n) {
  const punkte = WUERFEL_PUNKTE[n].map(([s, z]) => `<i style="grid-column:${s + 1};grid-row:${z + 1}"></i>`).join('');
  return `<span class="wuerfel" role="img" aria-label="Würfel ${n}">${punkte}</span>`;
}
