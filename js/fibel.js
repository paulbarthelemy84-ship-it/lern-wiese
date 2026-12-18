// Fibel-Darstellung wie in der Schule: Silbenbögen, gelbe Vokale, Artikelfarben.
// Logik übernommen aus Woerter-Memory-Gesamt.html.

/** Vokale, Umlaute, ie/ei/au/eu/äu gelb markieren (u nach q und y vor Vokal nicht). */
export const perl = t =>
  t.replace(/(ie|ei|au|eu|äu|(?<!q)u|[aeioäöü]|y(?![aeiou]))/gi, '<mark>$1</mark>');

/** Wort in Silben mit Bogen darunter; Trennung aus der Silbenliste, sonst eine Silbe. */
export const bogen = (wort, silben = {}) =>
  (silben[wort] || wort).split('-').map(x => `<span class="syl">${perl(x)}</span>`).join('');

/**
 * Kartenvorderseite für einen Listeneintrag [wort, farbe?, frage?].
 * farbe: 'blau' | 'rot' | 'gruen' | 'halb' | 'sie' (→ rot) | 'es' (→ gruen) | ''.
 */
export function karteHTML([wort, farbe, frage], silben = {}) {
  const teile = wort.split(' ');
  const klasse = farbe === 'sie' ? 'rot' : farbe === 'es' ? 'gruen' : farbe || '';
  const lang = Math.max(...teile.map(x => x.length)) >= 8 ? 'lang' : '';
  const text = teile.map((x, i) => {
    const artikel = teile.length > 1 && i === 0; // Artikel/Fürwort ohne Bogen
    return `<span class="wort">${artikel ? perl(x) : bogen(x, silben)}</span>`;
  }).join('');
  return `${frage ? '<i class="q">?</i>' : ''}<b class="${klasse} ${lang}">${text}</b>`;
}
