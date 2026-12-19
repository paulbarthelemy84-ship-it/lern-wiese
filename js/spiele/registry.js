// Spiele melden sich hier an. Ein Spiel ist:
// { id, fach, thema, titel, icon, braucheReihen?, gesperrt?(ctx) → Hinweis oder '', start(container, ctx) → aufräumen() }
const SPIELE = [];

export function registriere(spiel) {
  if (SPIELE.some(s => s.id === spiel.id)) return;
  SPIELE.push(spiel);
}
export const alleSpiele = () => [...SPIELE];
export const spielMitId = id => SPIELE.find(s => s.id === id);
export const spieleFuer = (fach, thema) => SPIELE.filter(s => s.fach === fach && s.thema === thema);
export const themenFuer = fach => [...new Set(SPIELE.filter(s => s.fach === fach).map(s => s.thema))];
