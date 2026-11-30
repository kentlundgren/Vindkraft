/* ============================================================================
   natkostnader_hjalp.js
   Förklaringsrutor vid hovring, fokus och tryck för element med klassen
   `hjalp` och attributet `data-hjalp`, och för hela tabellrader med attributet `data-hjalp-rad`. Används av kalkylen och läsarsidan.
   Händelserna delegeras från dokumentet, så element som skapas senare (till
   exempel när läsarsidan byggs om) fungerar också.
   Klick och tryck visar alltid rutan (fokus har redan öppnat den, så ett klick får inte slå av den). Den stängs med Escape,
   med ett tryck utanför och när fokus lämnar. Öppnad med bara pekaren stängs den när pekaren lämnar. En lång förklaring får en bredare ruta, och läggs ovanför
   markören när den inte får plats under.
   ============================================================================ */
'use strict';

(function () {
  function kopplaHjalp() {
    if (window.__hjalpKopplad) return;
    window.__hjalpKopplad = true;

    const ruta = document.createElement('div');
    ruta.className = 'hjalp-ruta';
    ruta.setAttribute('role', 'tooltip');
    ruta.hidden = true;
    document.body.appendChild(ruta);

    const hitta = (t) => (t && t.closest) ? t.closest('.hjalp[data-hjalp], [data-hjalp-rad]') : null;

    function visa(e) {
      ruta.textContent = e.getAttribute('data-hjalp') || e.getAttribute('data-hjalp-rad');
      ruta.hidden = false;
      const r = e.getBoundingClientRect();
      const lang = ruta.textContent.length > 320;
      const bredd = Math.min(ruta.textContent.length > 900 ? 620 : (lang ? 480 : 320), window.innerWidth - 24);
      ruta.style.maxWidth = bredd + 'px';
      let left = r.left + window.scrollX;
      left = Math.min(left, window.scrollX + window.innerWidth - bredd - 12);
      ruta.style.left = Math.max(window.scrollX + 8, left) + 'px';
      ruta.style.width = lang ? bredd + 'px' : '';
      const hojd = ruta.offsetHeight;
      const underFar = r.bottom + 6 + hojd <= window.innerHeight;
      const overFar = r.top - 6 - hojd >= 0;
      ruta.style.top = ((!underFar && overFar ? r.top - 6 - hojd : r.bottom + 6) + window.scrollY) + 'px';
    }
    function dolj() { ruta.hidden = true; }

    document.addEventListener('mouseover', (ev) => { const e = hitta(ev.target); if (e) visa(e); });
    // Har elementet fokus (efter klick, tryck eller tangentbord) ligger rutan kvar, så att man kan rulla och läsa en lång text.
    document.addEventListener('mouseout', (ev) => { const e = hitta(ev.target); if (e && document.activeElement !== e) dolj(); });
    document.addEventListener('focusin', (ev) => { const e = hitta(ev.target); if (e) visa(e); });
    document.addEventListener('focusout', (ev) => { if (hitta(ev.target)) dolj(); });
    document.addEventListener('click', (ev) => {
      const e = hitta(ev.target);
      if (e) { ev.preventDefault(); visa(e); }
      else dolj();
    });
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') dolj(); });
  }
  window.kopplaHjalp = kopplaHjalp;
})();
