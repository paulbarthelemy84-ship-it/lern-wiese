// Belohnungen: Sterne-Explosion, Wackeln bei Fehlern, Rundenende-Bildschirm.
const ruhig = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Sterne fliegen aus der Mitte des Elements (aus dem alten Memory übernommen). */
export function sterne(el, anzahl = 14) {
  const r = el.getBoundingClientRect();
  const farben = ['#ffc400', '#ff8a00', '#ffe600', '#8BC34A', '#e8559a'];
  const n = ruhig() ? 4 : anzahl;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = 'stern'; s.textContent = '★'; s.setAttribute('aria-hidden', 'true');
    s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;color:${farben[i % 5]};font-size:${18 + Math.random() * 18}px`;
    document.body.append(s);
    const w = Math.PI * 2 * i / n + Math.random() * .4, d = (ruhig() ? 30 : 60) + Math.random() * 90;
    s.animate([
      { transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(w) * d}px),calc(-50% + ${Math.sin(w) * d - 30}px)) scale(1.2) rotate(180deg)`, opacity: 1, offset: .6 },
      { transform: `translate(calc(-50% + ${Math.cos(w) * d * 1.25}px),calc(-50% + ${Math.sin(w) * d * 1.25 - 70}px)) scale(.6) rotate(320deg)`, opacity: 0 },
    ], { duration: 1200, easing: 'ease-out' }).onfinish = () => s.remove();
  }
}

/** Summi kurz in einen Zustand versetzen: 'freut' oder 'denkt'. */
export function summi(zustand, ms = 900) {
  for (const el of document.querySelectorAll('.summi')) {
    el.classList.remove('freut', 'denkt');
    void el.offsetWidth;
    el.classList.add(zustand);
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove(zustand), ms);
  }
}

/**
 * Erstellt die Belohnungs-Funktionen für ein Spiel.
 * speicher: aus erstelleSpeicher; zeigeSterne(n): aktualisiert den Zähler oben.
 */
export function erstelleBelohnung(speicher, zeigeSterne) {
  return {
    sterne,
    richtig(el, stern = true) {
      if (el) sterne(el);
      summi('freut');
      if (stern) zeigeSterne(speicher.addSterne(1), true);
    },
    falsch(el) {
      summi('denkt');
      if (!el) return;
      el.classList.remove('wackeln');
      void el.offsetWidth;
      el.classList.add('wackeln');
      setTimeout(() => { el.classList.remove('wackeln'); el.classList.add('blass'); }, 400);
    },
    /** Rundenende: „Super gemacht!“ mit Nochmal / Zurück. bilder: große Zeichen statt Text (für Kinder, die nicht lesen). */
    rundeFertig(container, { sterne: anzahl = 0, nochmal, zurueck, bilder = false }) {
      const box = document.createElement('div');
      box.className = 'fertig';
      box.innerHTML = `
        <img class="summi gross" src="bilder/summi.svg" alt="">
        <h2>Super gemacht!</h2>
        <p class="fertig-sterne">${'★'.repeat(Math.min(anzahl, 10))}${anzahl > 10 ? ' …' : ''}</p>
        <p>${anzahl} ${anzahl === 1 ? 'Stern' : 'Sterne'} gesammelt</p>
        <div class="reihe-knoepfe">${bilder
          ? `<button class="knopf haupt bild-knopf" data-a="nochmal" aria-label="Nochmal">↻</button>
          <button class="knopf bild-knopf" data-a="zurueck" aria-label="Zurück">←</button>`
          : `<button class="knopf haupt" data-a="nochmal">Nochmal</button>
          <button class="knopf" data-a="zurueck">Zurück</button>`}
        </div>`;
      container.replaceChildren(box);
      box.querySelector('[data-a=nochmal]').onclick = nochmal;
      box.querySelector('[data-a=zurueck]').onclick = zurueck;
      sterne(box.querySelector('h2'), 24);
      summi('freut', 1500);
    },
  };
}
