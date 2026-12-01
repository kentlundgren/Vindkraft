/* ============================================================================
   natkostnader_ui.js
   ----------------------------------------------------------------------------
   Gränssnittet för nätkostnader och systemkrav i vindkraftskalkylen:
     1. Väljaren "exempelfall" fyller nät-fälten ur natkostnader_exempel.js.
     2. Normalfallet (om Kent har utsett ett) läses in när läget går från
        "ingen" till ett annat läge och alla nät-fält är orörda.
     3. Panelen "Nätkostnader i siffror": engång i kr/MW, löpande i öre/kWh.
     4. Förklaringar vid hovring, fokus och tryck (`.hjalp`).
   Beräkningarna ligger i natkostnader_berakning.js (ren modul). Filen laddas
   före berakningar.js, så att väljaren fylls och lyssnarna kopplas innan de
   generella lyssnarna räknar om.

   PARKVAL PER SIDA (2026-12-01). Utan attributet data-parkval på .nat-verkvaxel (huvudkalkylen) väljer knapparna bara
   antal verk (1 eller 5), och en nätadress utan _Verk_ betyder ett verk. Med data-parkval (andelsägarsidan) väljer varje
   knapp en hel park, både antal verk (data-verk) och effekt per verk (data-effekt). Knappen med data-forval är sidans park:
   en adress utan angiven storlek öppnar den. _Verk_1 och _Verk_5 betyder ett respektive fem verk om 4 MW, och en annan
   storlek skrivs _Park_<antal>x<MW>. Fastighetsskatten räknas om med områdets schablon när parken byts.
   Startar en sådan sida i ett annat läge än Ingen (andelsägarsidan startar i Bas) skrivs Ingen alltid ut i adressen,
   så att omladdning ger Ingen igen. Ingen utan angivet fall fyller i parkens typfall, så att nätkostnaden finns kvar
   när läget slås på igen.
   ============================================================================ */
'use strict';

(function () {
  const FALT = NATKOSTNAD.NAT_FALT;
  const el = (id) => document.getElementById(id);
  const satt = (id, v) => { const e = el(id); if (e) e.textContent = v; };

  function hittaFall(id) {
    return NAT_EXEMPEL.find(f => f.id === id) || null;
  }

  function fyllExempel(id) {
    const f = hittaFall(id);
    if (!f) return;
    FALT.forEach(k => {
      const e = el(k);
      if (e) e.value = (f.falt[k] === null || f.falt[k] === undefined) ? '' : String(f.falt[k]);
    });
  }

  /* ---------- Typfall efter parkens effekt ---------- */
  // Rutan "Välj nätfall efter parkens storlek automatiskt" styr om fallet följer parkens storlek.
  const autoPa = () => { const c = el('natautofall'); return !!(c && c.checked); };
  const sattAuto = (v) => { const c = el('natautofall'); if (c) c.checked = v; };

  function parkEffekt() {
    return (parseFloat(el('effekt').value) || 0) * (Math.max(1, Math.round(parseFloat(el('antalverk').value)) || 1));
  }
  function typfallNu() {
    return NATKOSTNAD.typfallForEffekt(parkEffekt(), NAT_TYPFALL);
  }
  function tillampaTypfall() {
    const t = typfallNu();
    el('natexempel').value = t.id;
    fyllExempel(t.id);
    sattAuto(true);
    uppdateraLank();
  }

  function uppdateraForslag(d) {
    const txt = el('nat-forslag-text'), knapp = el('nat-forslag-knapp');
    if (!txt) return;
    const P = d.effekt * d.antalverk;
    const t = NATKOSTNAD.typfallForEffekt(P, NAT_TYPFALL);
    const f = hittaFall(t.id);
    txt.textContent = '';
    const p1 = document.createElement('p');
    p1.textContent = 'Förslag för ' + fmt(P, 1) + ' MW (' + d.antalverk + ' verk): fall ' + t.id + ', ' + f.namn + '. Det här passar vilken parkeffekt:';
    txt.appendChild(p1);
    const ul = document.createElement('ul'); ul.className = 'nat-storlek';
    NAT_TYPFALL.trappa.forEach(st => {
      const li = document.createElement('li');
      const nu = P > st.franMW && P <= st.tillMW;
      li.appendChild(nu ? document.createElement('strong') : document.createTextNode(''));
      const mal = nu ? li.firstChild : li;
      mal.appendChild(document.createTextNode(st.effekt + ': ' + st.text + (nu ? ' (din park)' : '')));
      ul.appendChild(li);
    });
    txt.appendChild(ul);
    const p2 = document.createElement('p');
    p2.appendChild(document.createTextNode('Riktmärkena bygger på en vägledande figur över överföringsförmåga per spänningsnivå och är inte belagda i Vattenfalls tariff. Nätägaren avgör nivån. Fall A, B, I och J är Vattenfalls regionnät, och Ellevio och E.ON är inte genomgångna. ' +
      (t.stamnat ? 'Över cirka ' + NAT_TYPFALL.stamnatMW + ' MW är direktanslutning till stamnätet (fall C–E) ändå inte given: gränsen 100 MW (220 kV) och 300 MW (400 kV) gäller när Svenska kraftnät bygger en ny station, och anslutning sker i första hand via regionnätet. ' : '')));
    const a = document.createElement('a'); a.href = 'natkostnader_exempel.html#normalfall-rubrik'; a.textContent = 'Läs varför';
    p2.appendChild(a); p2.appendChild(document.createTextNode('. '));
    const a2 = document.createElement('a'); a2.href = 'natkostnader_exempel.html#stamnat-rubrik'; a2.textContent = 'Varför kan jag inte välja Svenska kraftnät?';
    p2.appendChild(a2);
    txt.appendChild(p2);
    if (knapp) knapp.hidden = (el('natexempel').value === t.id);
  }

  function allaNatFaltTomma() {
    return FALT.every(k => { const e = el(k); return !e || e.value.trim() === ''; });
  }

  /* ---------- Koppling av väljare ---------- */
  function kopplaNat() {
    const sel = el('natexempel');
    if (!sel) return;
    NAT_EXEMPEL.forEach(f => {
      const o = document.createElement('option');
      o.value = f.id;
      o.textContent = f.id + '. ' + f.namn + (f.belagd ? '' : (f.eget ? '' : ' (ej belagd)')) + (f.typ === 'stamnät direkt' ? ' (direktansluten)' : '');
      sel.appendChild(o);
    });
    sel.value = 'H';

    // Tomma fält visar vad som gäller: ingår i investeringsutgiften (ja) eller ej angivet.
    const ingar = el('natengangingar');
    const ENGANG = ['natavstand', 'natledning', 'natstation', 'natforstark', 'natengangschablon', 'natsyseng'];
    function uppdateraPlatshallare() {
      ENGANG.forEach(k => { const e = el(k); if (e) e.placeholder = (ingar && ingar.value === 'ja') ? 'ingår i investeringsutgiften' : 'ej angivet'; });
    }
    if (ingar) { ingar.addEventListener('change', uppdateraPlatshallare); uppdateraPlatshallare(); }

    sel.addEventListener('change', () => {
      fyllExempel(sel.value);
      // Eget fall: fäll ut fälten så att läsaren kan fylla i egna värden.
      if (sel.value === 'H' && el('nat-detaljer')) el('nat-detaljer').open = true;
    });

    // Typfall efter parkens effekt. Väljs automatiskt när läget går från ingen och användaren inte har
    // valt själv, och följer sedan antal verk och effekt tills användaren väljer eller ändrar ett fält.
    FALT.forEach(k => { const e = el(k); if (e) e.addEventListener('input', () => { sattAuto(false); }); });
    sel.addEventListener('change', () => { sattAuto(false); });
    const ac = el('natautofall');
    if (ac) ac.addEventListener('change', () => {
      if (ac.checked) { tillampaTypfall(); el('natlage').dispatchEvent(new Event('change', { bubbles: true })); }
    });

    let foregLage = el('natlage').value;
    el('natlage').addEventListener('change', () => {
      const ny = el('natlage').value;
      if (foregLage === 'ingen' && ny !== 'ingen' && allaNatFaltTomma() && sel.value === 'H' && autoPa()) {
        if (typeof NAT_NORMALFALL !== 'undefined' && NAT_NORMALFALL && hittaFall(NAT_NORMALFALL)) {
          sel.value = NAT_NORMALFALL;
          fyllExempel(NAT_NORMALFALL);
        } else {
          tillampaTypfall();
        }
      }
      foregLage = ny;
    });
    ['antalverk', 'effekt'].forEach(id => el(id).addEventListener('input', () => {
      if (autoPa() && sel.value !== 'H' && typfallNu().id !== sel.value) tillampaTypfall();
    }));
    const fk = el('nat-forslag-knapp');
    if (fk) fk.addEventListener('click', () => {
      tillampaTypfall();
      el('natlage').dispatchEvent(new Event('change', { bubbles: true }));
    });

    // Ett startläge som inte är ingen (satt i HTML-filen) fyller fälten med typfallet för parkens storlek direkt.
    // Länken skrivs inte här: kopplaLank gör det vid sidstart och lämnar då ett annat ankare i adressen ifred.
    if (el('natlage').value !== 'ingen' && allaNatFaltTomma() && sel.value === 'H' && autoPa()) {
      const t0 = typfallNu();
      sel.value = t0.id;
      fyllExempel(t0.id);
      start = { lage: el('natlage').value, ex: t0.id, ing: el('natengangingar').value, verk: antalVerk() };
    }

    kopplaLank();
    if (typeof window.kopplaHjalp === 'function') window.kopplaHjalp();
  }

  /* ---------- Delbar länk: #Natkostnad_Bas_Exempel_B ----------
     Länken återger läge, exempelfall och om engångskostnaden ingår i
     investeringsutgiften. Värden som ändrats för hand följer inte med.
     Läge skrivs utan å, ä, ö: Ingen, Lag, Bas, Hog. */
  const LAGE_TILL_HASH = { ingen: 'Ingen', lag: 'Lag', bas: 'Bas', hog: 'Hog' };
  const HASH_TILL_LAGE = { Ingen: 'ingen', Lag: 'lag', Bas: 'bas', Hog: 'hog' };
  const HASH_MONSTER = /^#Natkostnad_(Ingen|Lag|Bas|Hog)(?:_Exempel_([A-J])|_(Typfall))?(?:_Engang_(Ja|Nej))?(?:_Verk_(1|5)|_Park_(\d{1,3})x(\d{1,2}(?:\.\d{1,2})?))?$/;

  /* ---------- Parkval per sida ---------- */
  const parkval = () => !!document.querySelector('.nat-verkvaxel[data-parkval]');
  const knappPark = (k) => ({ verk: parseInt(k.getAttribute('data-verk'), 10), effekt: parseFloat(k.getAttribute('data-effekt')) });
  const nuPark = () => ({ verk: antalVerk(), effekt: parseFloat(el('effekt').value) });
  const sammaPark = (a, b) => a.verk === b.verk && Math.abs(a.effekt - b.effekt) < 1e-9;
  const forvaldPark = () => knappPark(document.querySelector('.nat-verkknapp[data-forval]'));

  /* Sätter antal verk och effekt per verk. Byts parken räknas fastighetsskatten om med områdets schablon.
     Returnerar de fält som ändrats, så att anroparen kan låta kalkylens lyssnare räkna om. */
  function sattPark(p) {
    if (sammaPark(p, nuPark())) return [];
    el('antalverk').value = String(p.verk);
    el('effekt').value = String(p.effekt);
    const ut = ['antalverk', 'effekt'];
    if (el('fskatt1') && el('fskatt2') && el('elomrade') && el('kapfaktor')) {
      const sch = fastighetsskattSchablon(p.effekt * 1000, el('elomrade').value, (parseFloat(el('kapfaktor').value) || 0) * 8760);
      el('fskatt1').value = String(Math.round(sch.fskatt1));
      el('fskatt2').value = String(Math.round(sch.fskatt2));
      ut.push('fskatt1', 'fskatt2');
    }
    return ut;
  }

  /* Adressens del om parkens storlek, på en sida med parkval. Sidans egen park skrivs inte. */
  function parkHash() {
    const p = nuPark();
    if (sammaPark(p, forvaldPark()) || !(p.effekt > 0)) return '';
    if (p.effekt === 4 && (p.verk === 1 || p.verk === 5)) return '_Verk_' + p.verk;
    return '_Park_' + p.verk + 'x' + Math.round(p.effekt * 100) / 100;
  }

  function antalVerk() {
    const v = Math.round(parseFloat(el('antalverk').value));
    return Number.isFinite(v) ? v : 1;
  }

  /* Växlaren ett verk / fem verk visar vilket val som gäller. Ett annat antal
     verk (skrivet för hand) markerar ingen knapp. */
  function markeraVerkknappar() {
    const v = antalVerk(), helPark = parkval();
    document.querySelectorAll('.nat-verkknapp').forEach(k => {
      k.setAttribute('aria-pressed', String(helPark ? sammaPark(knappPark(k), nuPark()) : parseInt(k.getAttribute('data-verk'), 10) === v));
    });
  }

  /* Sidans eget startläge (satt i HTML-filen, till exempel Bas i Önnerup) ger en tom länk, så att adressen inte ändras vid sidstart. */
  let start = null;

  function byggHash() {
    const lage = el('natlage').value, ex = el('natexempel').value, ing = el('natengangingar').value;
    const verk = antalVerk();
    const storlek = parkval() ? parkHash() : (verk === 5 ? '_Verk_5' : '');
    const utanVal = lage === 'ingen' && (ex === 'H' || !ex) && ing === 'ja';
    if (utanVal && (parkval() ? (storlek === '' && !start) : verk !== 5)) return '';
    if (start && lage === start.lage && ex === start.ex && ing === start.ing && verk === start.verk && (!parkval() || storlek === '')) return '';
    let h = '#Natkostnad_' + LAGE_TILL_HASH[lage];
    if ((lage !== 'ingen' || parkval()) && autoPa() && ex === typfallNu().id) h += '_Typfall';
    else if (ex && ex !== 'H') h += '_Exempel_' + ex;
    if (ing === 'nej') h += '_Engang_Nej';
    return h + storlek;
  }

  function tillampaHash() {
    const m = HASH_MONSTER.exec(location.hash);
    if (!m) return false;
    el('natlage').value = HASH_TILL_LAGE[m[1]];
    // Storleken styrs av länken bara när sidan har verkväxeln. Andra kalkyler (Önnerup, Långhult) behåller sin park.
    if (parkval()) {
      // Utan angiven storlek gäller sidans egen park.
      if (m[6]) sattPark({ verk: Math.max(1, parseInt(m[6], 10)), effekt: parseFloat(m[7]) || forvaldPark().effekt });
      else if (m[5]) sattPark({ verk: parseInt(m[5], 10), effekt: 4 });
      else sattPark(forvaldPark());
    } else if (document.querySelector('.nat-verkknapp')) {
      // Huvudkalkylen: utan _Verk_ i länken gäller förvalet, ett verk.
      el('antalverk').value = (m[5] === '5') ? '5' : '1';
    }
    markeraVerkknappar();
    if (m[3] === 'Typfall' || (parkval() && m[1] === 'Ingen' && !m[2])) {
      tillampaTypfall();
    } else {
      const ex = m[2] || 'H';
      el('natexempel').value = ex;
      fyllExempel(ex);
      sattAuto(false);
    }
    el('natengangingar').value = (m[4] === 'Nej') ? 'nej' : 'ja';
    el('natengangingar').dispatchEvent(new Event('change'));
    return true;
  }

  let senasteLank = '';

  /* Kopierar text till urklipp, med reservväg när webbläsaren saknar clipboard-API. */
  function kopiera(text, klart) {
    const reserv = () => {
      const t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (e) { /* inget att göra */ }
      document.body.removeChild(t); klart();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(klart, reserv);
    else reserv();
  }

  function uppdateraLank(vid) {
    const h = byggHash();
    // Vid sidstart lämnas en adress med ett annat ankare (till exempel #kalkylsammanstallning) ifred, så att länken fungerar.
    const annatAnkare = location.hash.length > 1 && !HASH_MONSTER.test(location.hash);
    if (!(vid === 'start' && annatAnkare)) {
      try {
        history.replaceState(null, '', location.pathname + location.search + h);
      } catch (e) { /* t.ex. vissa lokala miljöer: länken visas ändå nedan */ }
    }
    senasteLank = location.origin === 'null' || location.protocol === 'file:'
      ? location.href.split('#')[0] + h
      : location.origin + location.pathname + location.search + h;
  }

  function kopplaLank() {
    ['natlage', 'natexempel', 'natengangingar'].forEach(id => el(id).addEventListener('change', uppdateraLank));
    el('antalverk').addEventListener('input', () => { markeraVerkknappar(); uppdateraLank(); });
    if (parkval()) el('effekt').addEventListener('input', () => { markeraVerkknappar(); uppdateraLank(); });
    document.querySelectorAll('.nat-verkknapp').forEach(k => k.addEventListener('click', () => {
      if (parkval()) {
        const andrade = sattPark(knappPark(k));
        if (!andrade.length) return;                     // samma park: inget att räkna om
        markeraVerkknappar();
        andrade.forEach(id => el(id).dispatchEvent(new Event('input', { bubbles: true })));
        el('antalverk').dispatchEvent(new Event('change', { bubbles: true }));   // en gång: Senaste blir Tidigare
        uppdateraLank();
        return;
      }
      el('antalverk').value = k.getAttribute('data-verk');
      markeraVerkknappar();
      // Låt kalkylens vanliga lyssnare räkna om, och uppdatera länken.
      // change behövs också: det är den som flyttar Senaste till Tidigare och ritar om Kalkylsammanställningen.
      el('antalverk').dispatchEvent(new Event('input', { bubbles: true }));
      el('antalverk').dispatchEvent(new Event('change', { bubbles: true }));
    }));
    markeraVerkknappar();
    const knapp = el('nat-kopiera');
    if (knapp) knapp.addEventListener('click', () => {
      kopiera(senasteLank, () => { knapp.textContent = 'Kopierad'; setTimeout(() => { knapp.textContent = 'Kopiera länk till det här valet'; }, 1800); });
    });
    const dk = el('nat-dela-kopiera');
    if (dk) dk.addEventListener('click', () => {
      kopiera(el('nat-dela-falt').value, () => { dk.textContent = 'Kopierad'; setTimeout(() => { dk.textContent = 'Kopiera delningslänk'; }, 1800); });
    });
    window.addEventListener('hashchange', () => {
      if (tillampaHash()) {
        el('natlage').dispatchEvent(new Event('change', { bubbles: true }));
        el('nat-grupp').scrollIntoView();
      }
    });
    if (tillampaHash()) {
      // Räkna om efter att berakningar.js har initierat och visa gruppen.
      window.addEventListener('load', () => { el('nat-grupp').scrollIntoView(); });
    }
    uppdateraLank('start');
  }

  /* ---------- Panelen "Nätkostnader i siffror" ---------- */
  const LAGE_TEXT = { ingen: 'ingen', lag: 'låg', bas: 'bas', hog: 'hög' };

  // En post visas som "–" (ej angiven) om alla dess fält är tomma.
  function post(tomma, ids, varde, dec, suffix) {
    const ejAngiven = ids.every(id => tomma[id]);
    return ejAngiven ? '–' : fmt(varde, dec, suffix);
  }

  function skrivUtNat(res, d) {
    const np = res.natPanel;
    const t = d.natTomma || {};
    const pe = np.engangPerMW, lo = np.lopandeOre;
    const ingen = d.natlage === 'ingen';

    // Engång, kr per MW
    satt('nat-e-ledning', post(t, ['natavstand', 'natledning'], pe.ledning, 0, ' kr/MW'));
    satt('nat-e-station', post(t, ['natstation'], pe.station, 0, ' kr/MW'));
    satt('nat-e-forstark', post(t, ['natforstark'], pe.forstarkning, 0, ' kr/MW'));
    satt('nat-e-utredning', post(t, ['natutredning'], pe.utredning, 0, ' kr/MW'));
    satt('nat-e-system', post(t, ['natsyseng'], pe.system, 0, ' kr/MW'));
    satt('nat-e-schablon', post(t, ['natengangschablon'], pe.schablon, 0, ' kr/MW'));
    satt('nat-e-summa', fmt(pe.summa, 0, ' kr/MW'));
    const inv_per_mw = d.specinv * 1000;
    satt('nat-e-procent', inv_per_mw > 0
      ? fmt(pe.summa / inv_per_mw * 100, 1, ' % av ' + fmt(d.specinv, 0, ' kkr/MW'))
      : '–');

    // Löpande, öre per kWh
    satt('nat-l-fast', post(t, ['natfast'], lo.fast, 2, ' öre/kWh'));
    satt('nat-l-effekt', post(t, ['nateffekt'], lo.effekt, 2, ' öre/kWh'));
    satt('nat-l-avstand', post(t, ['natavstavg', 'natavstavstand'], lo.avstand, 2, ' öre/kWh'));
    satt('nat-l-system', post(t, ['natsyslop'], lo.system, 2, ' öre/kWh'));
    satt('nat-l-fastsumma', fmt(lo.fastSumma, 2, ' öre/kWh'));
    satt('nat-l-energi', post(t, ['natenergi'], lo.energi, 2, ' öre/kWh'));
    satt('nat-l-summa', fmt(lo.summa, 2, ' öre/kWh'));
    satt('nat-l-permwar', fmt(np.lopandePerMWAr, 0, ' kr'));

    // Sekundära nyckeltal (bara när nätkostnaderna ingår i resultaten)
    const livs = ingen ? '–' : fmt(res.natPerkWhLivs * 100, 2, ' öre/kWh');
    const andel = (ingen || !Number.isFinite(res.natAndelLcoe)) ? '–' : fmt(res.natAndelLcoe * 100, 1, ' %');
    satt('nat-s-livs', livs);
    satt('nat-s-andel', andel);
    satt('inv-nat-livs', livs);
    satt('inv-nat-andel', andel);

    // Informationsrad
    const info = ingen
      ? 'Läget är ingen: nätkostnaderna ingår inte i resultaten, som därför är desamma som utan nätkostnader. Panelen visar vad fältens värden motsvarar i läget bas.'
      : 'Läget är ' + LAGE_TEXT[d.natlage] + ': nätkostnaderna ingår i investeringsutgiften, driftkostnaden och alla nyckeltal.';
    const tillagg = d.natengangingar === 'nej'
      ? ' Engångskostnaderna läggs till investeringsutgiften.'
      : ' Engångskostnaderna antas ingå i investeringsutgiften (' + fmt(d.specinv, 0, ' kkr/MW') + ') och läggs därför inte till. Antagandet är inte belagt i någon källa.';
    satt('nat-info', info + tillagg);

    uppdateraKronor(res, d);
    uppdateraTopp(res, d);
    uppdateraForslag(d);
    uppdateraExempelInfo(res, d);
    uppdateraSammanfattning(res, d);
  }

  /* Det som syns när panelen är hopfälld: summa löpande kostnader i öre/kWh och i kronor år 1. */
  function uppdateraTopp(res, d) {
    const np = res.natPanel;
    const n = Math.max(1, d.antalverk);
    const ingen = d.natlage === 'ingen';
    // Läget ingen: nätkostnaden ingår inte i resultaten och rutorna visar därför 0. Vad den skulle vara i läget bas
    // (panelen räknar alltid fram det) står i noten under rutorna.
    satt('nat-t-ore', ingen ? '0 öre/kWh' : fmt(np.lopandeOre.summa, 2, ' öre/kWh'));
    const park = np.lopande.summa;
    // Huvudvärdet står på en rad och uppdelningen per verk på en rad under, så att långa texter inte spiller över rutan.
    const kr = el('nat-t-kr');
    if (kr) {
      kr.textContent = ingen ? '0 kr/år' : fmt(park, 0, ' kr/år');
      if (n > 1 && !ingen) {
        const del = document.createElement('span');
        del.className = 'nat-t-del';
        del.textContent = 'för parken (' + fmt(park / n, 0, ' kr/år') + ' per verk)';
        kr.appendChild(del);
      }
    }
    const t = d.natTomma || {};
    const saknas = ['natavstand', 'natledning', 'natstation', 'natforstark', 'natutredning', 'natengangschablon', 'natsyseng', 'natsyslop', 'natsysbortfall'].every(k => t[k]);
    const lage = ingen ? 'Läge ingen: nätkostnaden räknas inte in, så den är 0 kr i resultaten. Med läge bas skulle den vara ' +
      fmt(np.lopandeOre.summa, 2, ' öre/kWh') + ' (' + fmt(park, 0, ' kr/år') + ' för parken)'
      : 'Läge ' + LAGE_TEXT[d.natlage];
    // Engångskostnaden: visas bara när något är ifyllt. Annars står den som saknad i raden Ingår inte.
    const engangFalt = ['natavstand', 'natledning', 'natstation', 'natforstark', 'natutredning', 'natengangschablon', 'natsyseng'];
    const engangSaknas = engangFalt.every(k => t[k]);
    const pe = np.engangPerMW;
    const inv = d.specinv * 1000;
    const eng = el('nat-t-engang');
    if (eng) {
      eng.hidden = engangSaknas;
      eng.textContent = engangSaknas ? '' : ingen ? 'Engångskostnad: 0 kr/MW i resultaten (läge ingen). Med läge bas: ' + fmt(pe.summa, 0, ' kr/MW') + '.' : 'Engångskostnad: ' + fmt(pe.summa, 0, ' kr/MW') +
        (inv > 0 ? ' (' + fmt(pe.summa / inv * 100, 1, ' % av investeringsutgiften per MW') + ')' : '') +
        (d.natengangingar === 'ja' ? ', antas ingå i investeringsutgiften.' : ', läggs till investeringsutgiften.');
    }
    satt('nat-t-not', lage + ', ' + n + (n === 1 ? ' verk' : ' verk') + ' om ' + fmt(d.effekt, 1) + ' MW. ' +
      (saknas ? 'Ingår inte: anslutningskostnader och nya systemkrav saknar belopp, så totalbilden är högre. ' : '') +
      (!ingen && np.lopandeOre.summa < 0 ? 'Ett negativt belopp är en ersättning till parken, inte en kostnad (förklaring finns vid raden Nätkostnad, löpande i jämförelsetabellen). ' : '') +
      'Alla poster finns under "Visa alla nätkostnader i siffror".');
  }

  /* Nättabell 1 (panelen): löpande nätkostnad i kronor, per verk och för parken.
     Kolumnen per verk är parkens belopp delat med antalet verk. En fast årsavgift
     gäller anslutningen, så uppdelningen per verk är en fördelning. Med ett verk
     är kolumnerna lika, och då visas bara en. */
  function uppdateraKronor(res, d) {
    const np = res.natPanel, lo = np.lopande;
    const t = d.natTomma || {};
    const n = Math.max(1, d.antalverk);
    const ett = n === 1;
    const kr = (x) => (Number.isFinite(x) ? fmt(x, 0) : '–');
    const rad = (id, parkVarde, ejAngiven) => {
      satt('nat-k-' + id + '-park', ejAngiven ? '–' : kr(parkVarde));
      satt('nat-k-' + id + '-verk', ejAngiven ? '–' : kr(parkVarde / n));
    };
    rad('prod', np.produktionAr1, false);
    rad('fast', lo.fast, t.natfast);
    rad('effekt', lo.effekt, t.nateffekt);
    rad('avstand', lo.avstand, t.natavstavg && t.natavstavstand ? true : (t.natavstavg || t.natavstavstand));
    rad('system', lo.system, t.natsyslop);
    rad('fastsumma', lo.fastSumma, false);
    rad('energi', lo.energi, t.natenergi);
    rad('summa', lo.summa, false);
    rad('livs', res.natLivsKr, false);
    document.querySelectorAll('#nat-kronor-tabell .kol-verk').forEach(c => { c.hidden = ett; });
    satt('nat-kol-park', ett ? 'Ett verk (hela parken)' : 'Hela parken (' + n + ' verk)');
    const vilket = d.natlage === 'ingen' ? 'läget bas (som om nätkostnaderna togs med)' : 'läget ' + LAGE_TEXT[d.natlage];
    satt('nat-kronor-info', 'Räknat på ' + vilket + ', ' + n + (ett ? ' verk' : ' verk') + ' om ' + fmt(d.effekt, 1) + ' MW. ' +
      (ett ? '' : 'Per verk är parkens belopp delat med antalet verk: en fast årsavgift gäller anslutningen och inte det enskilda verket. ') +
      'Fast del är oberoende av produktionen. Rörlig del är energiavgiften gånger produktionen och är negativ när den är en ersättning. Nuvärdet räknas med kalkylräntan över livslängden.');
  }

  /* Sammanfattning som alltid syns, öre/kWh vid varje löpande fält och
     varning när värden ändrats för hand (de följer inte med i länken). */
  function uppdateraSammanfattning(res, d) {
    const np = res.natPanel, lo = np.lopandeOre, pe = np.engangPerMW;
    const t = d.natTomma || {};
    const ingen = d.natlage === 'ingen';
    const lagetext = ingen ? 'Om nätkostnaderna togs med (läge bas)' : 'Med läget ' + LAGE_TEXT[d.natlage];
    satt('nat-sam-lopande', lagetext + ': löpande nätkostnader ' + fmt(lo.summa, 2, ' öre/kWh') +
      ' (fast del ' + fmt(lo.fastSumma, 2) + ' och rörlig del ' + fmt(lo.energi, 2) + ' öre/kWh).');
    const inv = d.specinv * 1000;
    satt('nat-sam-engang', 'Engångskostnad: ' + fmt(pe.summa, 0, ' kr/MW') +
      (inv > 0 ? ' (' + fmt(pe.summa / inv * 100, 1, ' % av investeringsutgiften per MW') + ')' : '') +
      (d.natengangingar === 'ja' ? ', antas ingå i investeringsutgiften.' : ', läggs till investeringsutgiften.'));

    // Det som inte ingår: anslutningskostnader och systemkrav utan belopp.
    const saknas = ['natavstand', 'natledning', 'natstation', 'natforstark', 'natutredning', 'natengangschablon', 'natsyseng', 'natsyslop', 'natsysbortfall'];
    const alltTomt = saknas.every(k => t[k]);
    satt('nat-sam-saknas', alltTomt
      ? 'Ingår inte: anslutningskostnader och nya systemkrav saknar belopp i källorna och är tomma. Det är två av de tre kostnadsslag som ledaren (Denli, 2026) pekar ut. Totalbilden är därför högre än siffrorna ovan.'
      : '');
    const sk = el('nat-sam-saknas'); if (sk) sk.hidden = !alltTomt;

    // Öre/kWh per löpande fält, räknat på fältets eget värde (faktor 1).
    const P = d.effekt * d.antalverk;
    const bas = NATKOSTNAD.beraknaNat(d, 1, P, NATKOSTNAD.bruttoKWh(d, P));
    const o = bas.lopandeOre;
    const visa = (id, ids, v) => {
      const e = el('nat-ore-' + id);
      if (e) e.textContent = ids.every(k => t[k]) ? '' : '= ' + fmt(v, 2, ' öre/kWh');
    };
    visa('natfast', ['natfast'], o.fast);
    visa('nateffekt', ['nateffekt'], o.effekt);
    visa('natavstavg', ['natavstavg', 'natavstavstand'], o.avstand);
    visa('natsyslop', ['natsyslop'], o.system);
    const summaNat = o.fast + o.effekt + o.avstand + o.energi;
    satt('nat-ore-summa', fmt(summaNat, 2, ' öre/kWh'));

    // Avvikelse mot valt exempelfall: värden ändrade för hand följer inte med i länken.
    const f = hittaFall(d.natexempel);
    const varn = el('nat-lank-varning');
    if (varn) {
      let avviker = false;
      if (f && !f.eget) {
        avviker = FALT.some(k => {
          const e = el(k); const v = e ? e.value.trim() : '';
          const fv = (f.falt[k] === null || f.falt[k] === undefined) ? '' : String(f.falt[k]);
          return v !== fv;
        });
      } else {
        avviker = !allaNatFaltTomma();
      }
      varn.hidden = !avviker;
    }
  }

  /* Rad om valt exempelfall: värde, spridning över belagda fall och regelverk. */
  function uppdateraExempelInfo(res, d) {
    const rad = el('nat-exempel-info');
    if (!rad) return;
    rad.textContent = '';
    const f = hittaFall(d.natexempel);
    if (!f || f.eget) {
      rad.textContent = 'Inget exempelfall valt. Välj ett fall ovan eller fyll i egna värden. Alla fall och källor finns på sidan ';
      const a = document.createElement('a'); a.href = 'natkostnader_exempel.html'; a.textContent = 'Exempelfall och källor';
      rad.appendChild(a); rad.appendChild(document.createTextNode('.'));
      return;
    }
    const P = d.effekt * d.antalverk;
    const brutto = NATKOSTNAD.bruttoKWh(d, P);
    const orePerFall = (fall) => {
      const x = {};
      FALT.forEach(k => { const v = fall.falt[k]; x[k] = (v === null || v === undefined) ? 0 : v; });
      return NATKOSTNAD.beraknaNat(x, 1, P, brutto).lopandeOre.summa;
    };
    const belagda = NAT_EXEMPEL.filter(x => x.belagd && !x.sarfall);
    const varden = belagda.map(orePerFall);
    const mn = Math.min.apply(null, varden), mx = Math.max.apply(null, varden);
    const detta = orePerFall(f);

    let txt = 'Fall ' + f.id + ' (' + f.typ + ', ' + (f.ar || '') + '): löpande ' + fmt(detta, 2, ' öre/kWh') + ' vid dina effekt- och produktionsvärden. ';
    if (f.belagd) {
      txt += 'Spridning över belagda, representativa fall: ' + fmt(mn, 2) + ' till ' + fmt(mx, 2, ' öre/kWh') + '. ';
    } else {
      txt += 'Fallet är inte belagt i en källa och ingår inte i spridningen (' + fmt(mn, 2) + ' till ' + fmt(mx, 2, ' öre/kWh') + '). ';
    }
    if (f.sarfall) txt += 'Fallet är ett särfall och inte representativt. ';
    if (d.antalverk === 1 && f.falt.natfast !== null && f.falt.natfast !== undefined) {
      txt += 'Obs: fallet har en fast årsavgift per anslutning. För ett enskilt verk skulle nätägaren troligen anvisa en lägre spänningsnivå med en annan fast avgift, så öre per kWh är här ett räkneexempel och inte en belagd kostnad för ett ensamt verk. ';
    }
    if (f.typ === 'stamnät direkt') {
      txt += 'Obs: fallet gäller en direktansluten anläggning, normalt en stor. En park på 4 eller 20 MW ansluts i regel via regionnätet, så fallet är inte ett alternativ för den och inte jämförbart med A och B. Engångskostnaden för en egen anslutning saknas. ';
    }
    rad.appendChild(document.createTextNode(txt));

    const regl = (f.regelverk || []).map(id => NAT_REGELVERK.find(r => r.id === id)).filter(Boolean);
    if (regl.length) {
      const utkast = regl.filter(r => r.status === 'remissutkast');
      rad.appendChild(document.createTextNode('Regelverk: ' + regl.map(r => (r.kort || r.titel) + ' (' + r.status + ')').join('; ') + '. '));
      if (utkast.length) {
        const varn = document.createElement('strong');
        varn.textContent = 'Obs: ' + utkast.length + ' av regelverken är remissutkast och kan ändras. ';
        rad.appendChild(varn);
      }
    }
    const a = document.createElement('a'); a.href = 'natkostnader_exempel.html#regelverk'; a.textContent = 'Se regelverk, källor och antaganden';
    rad.appendChild(a); rad.appendChild(document.createTextNode('.'));
  }

  window.skrivUtNat = skrivUtNat;
  document.addEventListener('DOMContentLoaded', kopplaNat);
})();
