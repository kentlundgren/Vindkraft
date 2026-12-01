/* ============================================================================
   forvalsknappar.js
   ----------------------------------------------------------------------------
   Huvudkalkylens tre förvalsknappar (PRD_andelsagande.md, avsnitt 12.1, beslut B32), och knappen
   Andelsägarexemplet i fliken Andelsägare (huvudkalkylen och Önnerup). Laddas sist, efter berakningar.js
   och berakningar_andelsagare.js.

     Förval              sidans värden så som de står i HTML-filen.
     Ursprungsvärden     förvalen och därtill värdena i URSPRUNGSVARDEN, så att talen kan jämföras med den
                         ursprungliga kalkylen på kentlundgren.se. Fastighetsskatt och nätkostnad är 0.
     Andelsägarexemplet  förvalen och m = q = 50 %.

   Varje knapp återställer först ALLA indatafält till HTML-filens värden och byter sedan bara sina egna.
   Därför ger en knapp samma tal vad läsaren än har ändrat innan, och förvalen står bara på ett ställe.

   Valet skrivs i adressen (?forval=ursprung eller ?forval=andelsagare), så att det går att länka till.
   En nätadress (#Natkostnad_...) i samma länk tillämpas efter knappens värden.

   Önnerup har egna förval och ingen knapprad (.forval-rad). Där sätter knappen i fliken bara m = q = 50 %.

   Versionsraden delas med berakningar.js.
   ============================================================================ */
'use strict';

/* Det som skiljer från huvudkalkylens förval. Värden som i dag är lika med förvalet står med, så att knappen
   fortsätter att ge ursprungskalkylens tal också om ett förval ändras. */
const URSPRUNGSVARDEN = {
  antalverk: '1', effekt: '4', kapfaktor: '0.37', livslangd: '25', specinv: '12000',
  elomrade: 'SE4', elpris: '0.6', prisfaktor: '1', kalkylranta: '0.1215',
  rorlig: '0.11', fast: '42100', natlage: 'ingen', fskatt1: '0', fskatt2: '0',
  'andel-m': '0', 'andel-q': '0'
};
const KALKYLFORVAL = {
  forval: {},
  ursprung: URSPRUNGSVARDEN,
  andelsagare: { 'andel-m': '50', 'andel-q': '50' }
};

if (typeof module !== 'undefined' && module.exports) module.exports = { URSPRUNGSVARDEN, KALKYLFORVAL };

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  (function () {
    const el = (id) => document.getElementById(id);
    const startHash = location.hash;                       // innan nätadressen skrivs om vid sidstart
    const NATADRESS = /^#Natkostnad_/;
    const harKnapprad = () => !!document.querySelector('.forval-rad');
    const indatafalt = () => Array.prototype.filter.call(document.querySelectorAll('.indata'), e => e.id !== 'natexempel');
    const htmlVarde = (e) => {
      if (e.tagName !== 'SELECT') return e.defaultValue;
      const o = Array.prototype.find.call(e.options, x => x.defaultSelected) || e.options[0];
      return o ? o.value : '';
    };
    const skicka = (id, typ) => { const e = el(id); if (e) e.dispatchEvent(new Event(typ, { bubbles: true })); };

    function adress(namn, hash) {
      const p = new URLSearchParams(location.search);
      if (namn === 'forval') p.delete('forval'); else p.set('forval', namn);
      const q = p.toString();
      try { history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + (hash || '')); } catch (e) { /* t.ex. lokal fil */ }
    }

    function tillampa(namn) {
      const egna = KALKYLFORVAL[namn];
      if (!egna) return;
      const fore = senasteResultat;                        // berakningar.js: raden Tidigare ska visa läget före knappen
      adress(namn);
      indatafalt().forEach(e => { e.value = Object.prototype.hasOwnProperty.call(egna, e.id) ? egna[e.id] : htmlVarde(e); });
      skicka('natengangingar', 'change');
      skicka('antalverk', 'input');
      skicka('effekt', 'input');
      if (typeof window.andelSynka === 'function') window.andelSynka();
      /* Rutan "Välj nätfall efter parkens storlek automatiskt" fyller nätfälten med typfallet och räknar om. */
      const auto = el('natautofall');
      if (auto) { auto.checked = true; skicka('natautofall', 'change'); }
      else skicka('natlage', 'change');
      tidigareResultat = fore;
      ritaJamforelse();
      uppdateraSchablonnotiser();
      markera();
    }

    /* En knapp är markerad när alla indatafält (utom nätfältens belopp) har knappens värden. */
    function stammer(namn) {
      const egna = KALKYLFORVAL[namn];
      return indatafalt().every(e => {
        if (/^nat/.test(e.id) && e.id !== 'natlage' && e.id !== 'natengangingar') return true;
        const mal = Object.prototype.hasOwnProperty.call(egna, e.id) ? egna[e.id] : htmlVarde(e);
        return e.value === mal || (mal !== '' && Number(e.value) === Number(mal));
      });
    }
    function markera() {
      document.querySelectorAll('.forval-rad [data-kalkylforval]').forEach(k => {
        k.setAttribute('aria-pressed', String(stammer(k.getAttribute('data-kalkylforval'))));
      });
    }

    function visaFliken() {
      const k = document.querySelector('.flik-knapp[data-flik="andelsagare"]');
      if (k) k.click();
    }

    document.addEventListener('DOMContentLoaded', () => {
      document.querySelectorAll('.forval-rad [data-kalkylforval]').forEach(k => {
        k.addEventListener('click', () => tillampa(k.getAttribute('data-kalkylforval')));
      });
      const iFliken = el('andel-exempel');
      if (iFliken) iFliken.addEventListener('click', () => {
        if (harKnapprad()) { tillampa('andelsagare'); return; }
        const b = document.querySelector('#andel-snabbval button[data-m="50"][data-q="50"]');
        if (b) b.click();
      });
      ['input', 'change', 'click'].forEach(t => document.addEventListener(t, () => setTimeout(markera, 0)));
    });

    window.addEventListener('load', () => {
      const namn = new URLSearchParams(location.search).get('forval');
      if (!harKnapprad() || !namn || !KALKYLFORVAL[namn] || namn === 'forval') { markera(); return; }
      tillampa(namn);
      if (NATADRESS.test(startHash)) {
        adress(namn, startHash);
        window.dispatchEvent(new HashChangeEvent('hashchange'));     // natkostnader_ui.js läser adressen och räknar om
        if (namn === 'andelsagare') visaFliken();
      } else {
        if (namn === 'andelsagare') visaFliken();
        if (startHash.length > 1) {
          adress(namn, startHash);
          const mal = el(decodeURIComponent(startHash.slice(1)));
          if (mal) {
            const panel = mal.closest('.flik-panel');
            const flik = panel && document.querySelector('.flik-knapp[data-flik="' + panel.id.replace(/^panel-/, '') + '"]');
            if (flik) flik.click();
            mal.scrollIntoView();
          }
        }
      }
      tidigareResultat = null;                               // sidstart: inget tidigare resultat
      ritaJamforelse();
      markera();
    });
  })();
}
