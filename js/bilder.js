// Bilder, die von der Reihe abhängen: ein Sack mit r Äpfeln (für „Teller füllen“).

/** SVG eines Sacks mit r Äpfeln (max. 5 pro Reihe) und der Zahl r auf einem Schild. */
export function sackSVG(r) {
  const proReihe = Math.min(r, 5), reihen = Math.ceil(r / 5);
  let aepfel = '';
  for (let i = 0; i < r; i++) {
    const spalte = i % 5, zeile = Math.floor(i / 5);
    const imReihe = zeile < reihen - 1 ? 5 : r - zeile * 5;
    const x = 60 + (spalte - (imReihe - 1) / 2) * 19;
    const y = (reihen === 1 ? 52 : 44 + zeile * 19);
    aepfel += `<g class="a"><circle cx="${x}" cy="${y}" r="8.5" fill="#E53935" stroke="#B71C1C" stroke-width="1.5"/>`
      + `<path d="M${x} ${y - 8} q1 -4 3 -5" stroke="#5D4037" stroke-width="1.5" fill="none"/>`
      + `<circle cx="${x - 3}" cy="${y - 2}" r="2" fill="#fff" opacity=".5"/></g>`;
  }
  const breite = Math.max(proReihe, 2) * 19 + 22;
  const schild = Math.min(60 + breite / 2 - 2, 104);   // Zahlenschild bleibt im Bild
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 ${reihen === 1 ? 72 : 90}">`
    + `<path d="M${60 - breite / 2} 30 Q${60 - breite / 2 - 6} ${reihen === 1 ? 70 : 88} 60 ${reihen === 1 ? 70 : 88} Q${60 + breite / 2 + 6} ${reihen === 1 ? 70 : 88} ${60 + breite / 2} 30 Z" fill="#FFF3E0" stroke="#A1887F" stroke-width="3"/>`
    + `<path d="M${60 - breite / 2 + 4} 30 L52 14 L68 14 L${60 + breite / 2 - 4} 30" fill="#F3DEC0" stroke="#A1887F" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M50 16 Q60 22 70 16" stroke="#6D4C41" stroke-width="3" fill="none"/>`
    + aepfel
    + `<circle cx="${schild}" cy="20" r="13" fill="#FFD54F" stroke="#F9A825" stroke-width="2.5"/>`
    + `<text x="${schild}" y="26" text-anchor="middle" font-size="17" font-weight="700" font-family="sans-serif" fill="#3E2723">${r}</text>`
    + '</svg>';
}

export const sackURL = r => 'data:image/svg+xml,' + encodeURIComponent(sackSVG(r));
