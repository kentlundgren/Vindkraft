/* ============================================================================
   berakningar_andelsagare.js
   ----------------------------------------------------------------------------
   Andelsägarsidan (vindkraftskalkyl_andelsagare.html), första delen enligt
   PRD_andelsagande.md avsnitt 12, med besluten B1–B24 (tabell 1).

   Sidan laddar kalkylkarna.js och berakningar.js och sedan den här filen.
   Parkens tal (produktion, drift, fastighetsskatt, arrende, närboende) räknas
   av huvudkalkylens beraknaAllt(). Den här filen lägger till modellen med en
   förening som äger hela parken (form C): en medlemsdel (andelen q av parken)
   och en marknadsdel (resten). Huvudkalkylen ändras inte.

   DEL 1 är ren räkning utan sidan, och testas av test_andelsagare.js.
   DEL 2 är gränssnittet.

   Versionsraden längst ned. Höj versionen och datumet i samma ändring som innehållet ändras.
   UPPDATERING 2026-11-30: första versionen. Insats, pris på andelsel med sina delar, medlemmens avkastning
   (formeln i PRD 6.12, B23), jämförelsen mot spotpriset, marknadsdelen mot avkastningskravet och varningar. Version 1.0.
   UPPDATERING 2026-12-01: Tabell 7 jämför m = q med m = 100 % vid valt q (insats, summa första året, avkastning och skillnaden),
   med uträkningen i aktuella tal vid hovring, fokus och tryck. Version 1.1.
   UPPDATERING 2026-12-01 (senare): i förklaringarna till Tabell 7 står parentes bara runt negativa tal. Version 1.2.
   ============================================================================ */
'use strict';

const ANDEL_VERSION = '1.2';
const ANDEL_VERSIONSDATUM = '2026-12-01';

/* ============================================================================
   DEL 1 – RÄKNING
   ============================================================================ */

/** Statlig inkomstskatt för juridiska personer (IL 65 kap. 10 §), för räkneexemplet om uttagsskatt (PRD avsnitt 8). */
const UTTAGSSKATT_SATS = 0.206;

/** Typhushållet i PRD avsnitt 1: förbrukning och andelsel i kWh per år (antagande). */
const TYPHUSHALL = { forbrukning: 5000, andel: 2500 };

/** Snabbvalen i PRD tabell 22. m och q i procent. */
const ANDEL_SNABBVAL = [
  { id: 'halften', m: 50, q: 50, namn: 'Hälften var' },
  { id: 'allt-halften', m: 100, q: 50, namn: 'Andelsägarna betalar allt, hälften säljs' },
  { id: 'allt', m: 100, q: 100, namn: 'Allt är medlemsel' },
  { id: 'utan', m: 0, q: 0, namn: 'Utan andelsägare' }
];

const EPS = 1e-9;

/** Annuiteten ur den gemensamma kärnan: global i webbläsaren, hämtad med require i Node. */
function andelAnnuitet(kapital, ranta, ar) {
  const f = typeof annuitet === 'function' ? annuitet : require('./kalkylkarna.js').annuitet;
  return f(kapital, ranta, ar);
}

/**
 * Räknar andelsmodellen för år 1.
 * @param {object} d    indata ur lasIndata(): elpris, kalkylranta (marknadsdelens), livslangd, antalverk, effekt,
 *                      nedmontering, driftpaslag (administration, öre/kWh), elhandelspaslag, energiskatt, momssats
 * @param {object} res  resultat ur beraknaAllt(d)
 * @param {object} val  { m, q, medlemsranta }, alla som andelar 0–1
 * @returns {object}    priser i kr/kWh, belopp i kronor, per 1 000 kWh medlemsel där det står "per1000"
 */
function beraknaAndelsagare(d, res, val) {
  const m = val.m, q = val.q;
  const rm = val.medlemsranta;
  const r = d.kalkylranta;
  const n = d.livslangd;
  const E = res.produktionMWh_ar1 * 1000;              // kWh år 1, hela parken
  const I = res.investering;                           // kr, med nätens engångstillägg om det valts
  const perkWh = (kr) => (E > 0 ? kr / E : NaN);

  /* Poster som delas efter delarnas storlek, kr/kWh. Arrende och närboendeersättning räknas av beraknaAllt på
     spotpris × prisfaktor år 1, alltså på startpriset (B15, B20). */
  const poster = {
    drift:      perkWh(res.driftkostnadAr1),
    admin:      d.driftpaslag / 100,
    nedm:       perkWh(d.nedmontering * 1000 * d.effekt * d.antalverk / n),   // fördelat på livslängden, utan ränta
    fskatt:     perkWh(res.fskattAr1),
    bygde:      perkWh(res.bygdeAr1),
    arrende:    perkWh(res.arrendeAr1),
    narboende:  perkWh(res.narboendeTotalAr1)
  };
  const ovriga = poster.admin + poster.nedm + poster.fskatt + poster.bygde + poster.arrende + poster.narboende;

  /* Medlemsdelen: pris på andelsel (stabilt pris, B9). */
  const kapitalMedlem = perkWh(andelAnnuitet(I, rm, n));
  const kapitalAter = perkWh(andelAnnuitet(I, 0, n));
  const pris = poster.drift + kapitalMedlem + ovriga;

  /* Marknadsdelen mot avkastningskravet, per kWh (PRD tabell 34). */
  const intakt = res.realPris_ar1;                     // spotpris × prisfaktor
  const kapitalMarknad = perkWh(andelAnnuitet(I, r, n));
  const krav = poster.drift + kapitalMarknad + ovriga;
  const overKrav = intakt - krav;
  const marknadEl = (1 - q) * E;
  const overKravKr = overKrav * marknadEl;

  /* Verklig real avkastning för kapitalet i en såld kWh över livslängden, om priser och produktion står stilla. */
  const nettoAr = (intakt - poster.drift - ovriga) * E;
  let marknadIrr = NaN;
  if (I > 0 && nettoAr * n > I) {                      // annars är avkastningen negativ eller noll
    let lo = 0, hi = 1;
    for (let i = 0; i < 100; i++) {
      const mitt = (lo + hi) / 2;
      if (andelAnnuitet(I, mitt, n) > nettoAr) hi = mitt; else lo = mitt;
    }
    marknadIrr = (lo + hi) / 2;
  }

  /* Uttagsskatt på skillnaden mellan marknadsvärde och pris (PRD avsnitt 8). Ingår inte i priset eller summan. */
  const uttagsskattPerkWh = Math.max(0, intakt - pris) * UTTAGSSKATT_SATS;

  /* Kapitalet: medlemsinsatser och lån, och var de ligger. Insatserna används först till medlemsdelen (6.8). */
  const insatser = m * I;
  const lan = (1 - m) * I;
  const egnaIMarknad = Math.max(0, m - q) * I;
  const lanIMarknad = Math.max(0, (1 - q) * I - egnaIMarknad);
  const lanIMedlem = Math.max(0, q - m) * I;

  /* Medlemmen. */
  const jamforPris = d.elpris + d.elhandelspaslag;     // spotpris och påslag, utan skatt och moms
  const lagre = jamforPris - pris;                     // kr/kWh exkl. moms
  const lagreMedMoms = lagre * (1 + d.momssats);
  const harMedlemsel = q > EPS && E > 0;
  const per1000 = {
    insats: NaN, lagreKr: NaN, marknadKr: NaN, summaKr: NaN
  };
  if (harMedlemsel) {
    per1000.insats = m * I / (q * E) * 1000;
    per1000.lagreKr = lagreMedMoms * 1000;
    /* B23: intäkt − drift och övriga − lånets annuitet vid r − egna pengarnas återbetalning 1/n, per 1 000 kWh medlemsel. */
    const marknadResultatKr = (intakt - poster.drift - ovriga) * marknadEl
      - andelAnnuitet(lanIMarknad, r, n) - andelAnnuitet(egnaIMarknad, 0, n);
    per1000.marknadKr = marknadResultatKr / (q * E) * 1000;
    per1000.summaKr = per1000.lagreKr + per1000.marknadKr;
  }

  /* Procent visas bara när m är minst lika med q och m är över 0 (B23). */
  let procentSaknas = '';
  if (!harMedlemsel) procentSaknas = 'ingen-medlemsel';
  else if (m <= EPS) procentSaknas = 'ingen-insats';
  else if (q > m + EPS) procentSaknas = 'uttag-over-agande';
  const procent = (kr) => (procentSaknas ? NaN : kr / per1000.insats * 100);

  /* Antal hushåll och ett typhushålls belopp. */
  const faktorHushall = TYPHUSHALL.andel / 1000;
  const antalHushall = harMedlemsel ? q * E / TYPHUSHALL.andel : NaN;

  const trefall = [[0.5, 0.5], [1, 0.5], [1, 1]].some(([a, b]) => Math.abs(m - a) < 1e-6 && Math.abs(q - b) < 1e-6);

  return {
    m, q, medlemsranta: rm, kalkylranta: r, livslangd: n,
    E, I, insatser, lan, lanIMedlem, lanIMarknad, egnaIMarknad,
    poster, ovriga, kapitalMedlem, kapitalAter, rantedelIPris: kapitalMedlem - kapitalAter, pris,
    spot: d.elpris, paslag: d.elhandelspaslag, jamforPris, lagre, lagreMedMoms,
    prisMotSpot: d.elpris - pris,
    slutAndel: (pris + d.energiskatt) * (1 + d.momssats),
    slutUtan: (jamforPris + d.energiskatt) * (1 + d.momssats),
    slutSpot: (d.elpris + d.energiskatt) * (1 + d.momssats),
    intakt, kapitalMarknad, krav, overKrav, marknadEl, overKravKr, marknadIrr, uttagsskattPerkWh,
    per1000,
    procent: { lagre: procent(per1000.lagreKr), marknad: procent(per1000.marknadKr), summa: procent(per1000.summaKr) },
    procentSaknas,
    oreSumma: per1000.summaKr / 10,                    // kr per 1 000 kWh → öre/kWh
    typ: {
      andel: TYPHUSHALL.andel,
      insats: per1000.insats * faktorHushall,
      lagreKr: per1000.lagreKr * faktorHushall,
      marknadKr: per1000.marknadKr * faktorHushall,
      summaKr: per1000.summaKr * faktorHushall
    },
    antalHushall,
    trefall,
    varningar: {
      underKrav: q < 1 - EPS && overKrav < 0,
      uttagOverAgande: q > m + EPS,
      lanIMedlem: lanIMedlem > 0.5,
      lanIMarknad: lanIMarknad > 0.5
    }
  };
}

/**
 * Jämförelsen i Tabell 7: m = q mot m = 100 % vid samma q (PRD 6.12, beslut B25). Kolumnerna följer valt q, inte valt m.
 * @returns {{status:'ok'|'lika'|'ingen', q:number, a?:object, b?:object, extra?:{insats:number, summa:number, procent:number}}}
 */
function jamforAgande(d, res, val) {
  const q = val.q;
  if (!(q > EPS)) return { status: 'ingen', q };
  if (q > 1 - EPS) return { status: 'lika', q };
  const a = beraknaAndelsagare(d, res, { m: q, q, medlemsranta: val.medlemsranta });
  const b = beraknaAndelsagare(d, res, { m: 1, q, medlemsranta: val.medlemsranta });
  const insats = b.per1000.insats - a.per1000.insats;
  const summa = b.per1000.summaKr - a.per1000.summaKr;
  return { status: 'ok', q, a, b, extra: { insats, summa, procent: summa / insats * 100 } };
}

/**
 * Förklaringstexterna till Tabell 7, byggda ur samma resultat som tabellen. Inga tal står fast i texten.
 * @param {object} j  resultat ur jamforAgande med status 'ok'
 * @param {object} d  indata ur lasIndata()
 * @returns {{begrepp:object, varden:{insats:string[], summa:string[], avkastning:string[]}}}  varden: [m = q, m = 100 %, skillnad]
 */
function forklaraJamforelse(j, d) {
  const f = typeof fmt === 'function' ? fmt : require('./kalkylkarna.js').fmt;
  const tal1 = (v, dec = 0) => f(v, dec).replace(/^-/, '−');
  const kr = (v) => tal1(v) + ' kr';
  const medTecken = (v) => (Math.round(v) < 0 ? ' − ' + kr(-v) : ' + ' + kr(v));     // led i en summa
  const iParentes = (v) => (Math.round(v) < 0 ? '(' + kr(v) + ')' : kr(v));             // det som dras av
  const ore = (v) => tal1(v * 100, 1);
  const pct = (v, dec = 1) => tal1(v * 100, dec) + ' %';
  const mkr = (v) => tal1(v / 1e6, 1) + ' Mkr';
  const a = j.a, b = j.b, q = j.q;
  const r = a.kalkylranta, n = a.livslangd;
  const omvandling = '10 × (100 − ' + tal1(q * 100) + ') / ' + tal1(q * 100);
  const ranta = a.medlemsranta > 0
    ? '\nMedlemsdelens ränta ' + pct(a.medlemsranta) + ' ingår i priset i båda kolumnerna. Ränta som senare kan betalas tillbaka på insatsen räknas inte med.'
    : '';
  const avrundat = '\nRäknat på oavrundade tal, så sista siffran kan skilja.';

  const insats = (x) => 'm × investeringen: ' + pct(x.m, 0) + ' × ' + mkr(x.I) + ' = ' + mkr(x.insatser) + '.\n' +
    'Delat med medlemselen, ' + tal1(x.q * x.E / 1000) + ' MWh, gånger 1 000 kWh: ' + kr(x.per1000.insats) + '.' + avrundat;

  const summa = (x, egna) => {
    const kostnad = egna ? x.kapitalAter : x.kapitalMarknad;
    const resultat = x.intakt - x.poster.drift - x.ovriga - kostnad;
    return 'Lägre elpris: spotpris ' + ore(x.spot) + ' + påslag ' + ore(x.paslag) + ' − pris på andelsel ' + ore(x.pris) + ' = ' + ore(x.lagre) +
      ' öre/kWh, med ' + tal1(d.momssats * 100) + ' % moms ' + ore(x.lagreMedMoms) + ' öre: ' + kr(x.per1000.lagreKr) + '.\n' +
      'Marknadsdelen per såld kWh: intäkt ' + ore(x.intakt) + ' − drift och övriga poster ' + ore(x.poster.drift + x.ovriga) + ' − ' +
      (egna ? 'egna pengar tillbaka, 1/' + n + ' per år, ' : 'lånets annuitet vid ' + pct(r) + ' ') + ore(kostnad) + ' = ' + ore(resultat) + ' öre.\n' +
      'Per 1 000 kWh medlemsel: ' + ore(resultat) + ' öre × ' + omvandling + ' = ' + kr(x.per1000.marknadKr) + '.\n' +
      'Summa: ' + kr(x.per1000.lagreKr) + medTecken(x.per1000.marknadKr) + ' = ' + kr(x.per1000.summaKr) + '.' + avrundat + ranta;
  };

  const avkastning = (x) => 'Summa första året delad med insatsen: ' + kr(x.per1000.summaKr) + ' / ' + kr(x.per1000.insats) + ' = ' + tal1(x.procent.summa, 1) + ' %.\n' +
    'Förutsätter att insatsen behåller sitt värde och att överskott når, och underskott bärs av, medlemmen. Inte garanterad.' + ranta;

  const ranteskillnad = a.kapitalMarknad - a.kapitalAter;
  const extraSumma = 'Extra summa: ' + kr(b.per1000.summaKr) + ' − ' + iParentes(a.per1000.summaKr) + ' = ' + kr(j.extra.summa) + '.\n' +
    'Pris på andelsel och det lägre elpriset är desamma i båda kolumnerna. Skillnaden ligger i marknadsdelen: lånet kostar annuiteten vid ' + pct(r) + ', ' +
    ore(a.kapitalMarknad) + ' öre per såld kWh, men egna pengar räknas bara med återbetalningen, ' + ore(a.kapitalAter) + ' öre.\n' +
    'Mellanskillnaden ' + ore(ranteskillnad) + ' öre är lånets ränta, som föreningen slipper: ' + ore(ranteskillnad) + ' öre × ' + omvandling + ' = ' + kr(j.extra.summa) + '.' + avrundat;

  const annuitetsandel = andelAnnuitet(1, r, n);
  let extraProcent = 'Avkastning på den extra insatsen: extra summa / extra insats = ' + kr(j.extra.summa) + ' / ' + kr(j.extra.insats) + ' = ' + tal1(j.extra.procent, 1) + ' %.\n' +
    'Samma sak: annuiteten på 1 krona vid ' + pct(r) + ' i ' + n + ' år minus 1/' + n + ': ' + pct(annuitetsandel, 2) + ' − ' + pct(1 / n, 2) + ' = ' + pct(annuitetsandel - 1 / n, 2) + '.\n';
  if (r > 0) {
    extraProcent += 'Varför inte ' + pct(r) + '? Räntan betalas på en skuld som minskar: ' + pct(r) + ' gäller det som återstår, första året hela lånet. ' +
      'Jämnt utslagen över ' + n + ' år blir räntan i snitt ' + pct(annuitetsandel - 1 / n) + ' av det ursprungliga lånet per år, och kalkylen använder det snittet också första året.\n' +
      'Talet bygger på att lånet kostar ' + pct(r) + ' realt. Tar banken mindre blir vinsten av att slippa lånet mindre. Tar banken mer blir den större, men då täcker kalkylräntan inte lånet.\n';
  } else {
    extraProcent += 'Med 0 % ränta på marknadsdelen kostar lånet bara återbetalningen, så den extra insatsen ger ingenting.\n';
  }
  extraProcent += 'Talet beror bara på marknadsdelens ränta och livslängden, inte på q, elområdet, elpriset eller medlemsdelens ränta. Det säger inte att helheten går ihop.';

  return {
    begrepp: {
      insats: 'Insats: pengarna medlemmarna satsar för varje 1 000 kWh medlemsel per år.\nm × investeringen / medlemselen i kWh × 1 000.',
      summa: 'Summa första året: lägre elpris (med moms) plus marknadsdelens resultat för medlemmarna, per 1 000 kWh medlemsel.\n' +
        'Lånade pengar i marknadsdelen kostar annuiteten vid ' + pct(r) + ', medlemmarnas egna bara återbetalningen, 1/' + n + ' per år. Det är inte pengar som säkert betalas ut.',
      avkastning: 'Avkastning: summa första året delad med insatsen. För skillnaden: extra summa delad med extra insats.\nEtt tal för första året, inte en utlovad ränta.',
      skillnad: 'Skillnad: vad som ändras när ägarandelen höjs från m = q till 100 % vid samma uttag.\n' +
        'Pris på andelsel är detsamma i båda kolumnerna, så hela skillnaden kommer från marknadsdelen.'
    },
    varden: {
      insats: [insats(a), insats(b), 'Extra insats: ' + kr(b.per1000.insats) + ' − ' + kr(a.per1000.insats) + ' = ' + kr(j.extra.insats) +
        ' per 1 000 kWh medlemsel. Pengarna tar lånets plats i marknadsdelen.' + avrundat],
      summa: [summa(a, false), summa(b, true), extraSumma],
      avkastning: [avkastning(a), avkastning(b), extraProcent]
    }
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ANDEL_VERSION, ANDEL_VERSIONSDATUM, UTTAGSSKATT_SATS, TYPHUSHALL, ANDEL_SNABBVAL, beraknaAndelsagare, jamforAgande, forklaraJamforelse };
}

/* ============================================================================
   DEL 2 – GRÄNSSNITT
   Körs bara i webbläsaren, efter berakningar.js. Vid varje omräkning anropar
   huvudkalkylen skrivUt(). Den funktionen utökas här, så att andelsägarens
   resultat räknas om i samma steg, också när nätkostnaderna räknar om.
   ============================================================================ */
if (typeof window !== 'undefined' && typeof document !== 'undefined' && typeof skrivUt === 'function') {
  (function () {
    const el = (id) => document.getElementById(id);
    const satt = (id, v) => { const e = el(id); if (e) e.textContent = v; };
    const visa = (id, villkor, tx) => {
      const e = el(id);
      if (!e) return;
      e.hidden = !villkor;
      if (tx !== undefined) e.textContent = tx;
    };
    const ore = (krPerkWh, dec = 1) => fmt(krPerkWh * 100, dec);
    const kr = (v) => fmt(v, 0, ' kr');
    const tecken = (v, dec = 0, suffix = '') => (Number.isFinite(v) ? (Math.round(v * 10 ** dec) > 0 ? '+' : '') + fmt(v, dec, suffix).replace(/^-/, '−') : '–');
    const procentText = (v) => (Number.isFinite(v) ? fmt(v, 1, ' %') : '–');

    let qFoljerM = true;                                // B10: q följer m tills läsaren ändrar q

    const procentFalt = (id) => {
      const v = tal(id);
      return Math.min(100, Math.max(0, v)) / 100;
    };

    function lasAndelVal() {
      return { m: procentFalt('andel-m'), q: procentFalt('andel-q'), medlemsranta: Math.max(0, tal('medlemsranta')) };
    }

    function visaFoljer() {
      satt('andel-q-foljer', qFoljerM ? 'q följer m tills du ändrar q.' : 'q är vald för sig och följer inte längre m. Snabbval med lika m och q kopplar ihop dem igen.');
      const m = tal('andel-m'), q = tal('andel-q');
      document.querySelectorAll('#andel-snabbval button').forEach(b => {
        b.setAttribute('aria-pressed', String(+b.dataset.m === m && +b.dataset.q === q));
      });
    }

    /* Lyssnarna för m och q körs i capture-fasen, alltså före huvudkalkylens omräkning. */
    function kopplaAndelVal() {
      const mf = el('andel-m'), qf = el('andel-q');
      ['input', 'change'].forEach(typ => {
        mf.addEventListener(typ, () => { if (qFoljerM) qf.value = mf.value; visaFoljer(); }, true);
        qf.addEventListener(typ, (ev) => { if (ev.isTrusted) qFoljerM = false; visaFoljer(); }, true);
      });
      document.querySelectorAll('#andel-snabbval button').forEach(b => {
        b.addEventListener('click', () => {
          mf.value = b.dataset.m;
          qf.value = b.dataset.q;
          qFoljerM = b.dataset.m === b.dataset.q;
          visaFoljer();
          // change på q: huvudkalkylens lyssnare räknar om och flyttar Senaste till Tidigare.
          qf.dispatchEvent(new Event('change', { bubbles: true }));
        });
      });
      visaFoljer();
    }

    function rad(kroppId, celler, klass) {
      const k = el(kroppId);
      if (!k) return;
      const tr = document.createElement('tr');
      if (klass) tr.className = klass;
      celler.forEach((c, i) => {
        const td = document.createElement(i === 0 ? 'th' : 'td');
        if (i === 0) td.scope = 'row'; else td.className = 'tal';
        td.textContent = c;
        tr.appendChild(td);
      });
      k.appendChild(tr);
    }
    const tom = (id) => { const k = el(id); if (k) k.innerHTML = ''; };

    const PROCENT_FORKLARING = {
      'ingen-medlemsel': 'Med q = 0 finns ingen medlemsel. Därför visas inga tal per 1 000 kWh medlemsel.',
      'ingen-insats': 'Procent visas inte: m är 0, så det finns ingen insats att räkna procent på.',
      'uttag-over-agande': 'Procent visas inte när q är större än m: en del av medlemsdelen är lånad, så en procent på insatsen skulle överskatta avkastningen.'
    };

    function ritaAndel(a, d) {
      const omrade = d.elomrade || '';
      const fall = fmt(a.m * 100, 0) + ' / ' + fmt(a.q * 100, 0);

      /* ---- Sammanfattning ---- */
      satt('a-val', 'm / q = ' + fall + ' i ' + omrade);
      satt('a-pris', ore(a.pris) + ' öre/kWh');
      satt('a-insats1000', Number.isFinite(a.per1000.insats) ? kr(a.per1000.insats) : '–');
      satt('a-insatstyp', Number.isFinite(a.typ.insats) ? kr(a.typ.insats) : '–');
      satt('a-insatser', fmt(a.insatser / 1e6, 1, ' Mkr'));
      satt('a-lan', fmt(a.lan / 1e6, 1, ' Mkr') + (a.lan > 0.5 ? ' (' + fmt(a.lanIMedlem / 1e6, 1) + ' i medlemsdelen, ' + fmt(a.lanIMarknad / 1e6, 1) + ' i marknadsdelen)' : ''));
      satt('a-hushall', Number.isFinite(a.antalHushall) ? 'cirka ' + fmt(Math.round(a.antalHushall / 10) * 10, 0) : '–');
      satt('a-summa-kr', Number.isFinite(a.per1000.summaKr) ? tecken(a.per1000.summaKr, 0, ' kr per år') : '–');
      satt('a-summa-ore', Number.isFinite(a.oreSumma) ? tecken(a.oreSumma, 1, ' öre/kWh') : '–');
      satt('a-summa-procent', a.procentSaknas ? 'visas inte' : procentText(a.procent.summa));

      /* ---- Varningar ---- */
      visa('v-uttag', a.varningar.uttagOverAgande);
      satt('v-uttag-tal', 'Valet är ' + fall + ': ' + fmt(a.lanIMedlem / 1e6, 1) + ' miljoner kronor av medlemsdelen är lånade.' +
        (a.medlemsranta === 0 ? ' Medlemsdelens kalkylränta är 0 %, så lånets ränta finns inte med.' : ' Kontrollera att medlemsdelens kalkylränta täcker bankräntan på den lånade andelen.'));
      visa('v-krav', a.varningar.underKrav, 'Marknadsdelen når inte sitt avkastningskrav: intäkten är ' + ore(a.intakt) + ' öre/kWh och kravet ' + ore(a.krav) +
        ' öre/kWh, alltså ' + fmt(-a.overKravKr / 1e6, 1) + ' miljoner kronor för lite år 1. Det lägre elpriset visar därför inte att helheten går ihop.');
      const delar = [];
      if (a.varningar.lanIMedlem) delar.push('medlemsdelen (' + fmt(a.lanIMedlem / 1e6, 1) + ' Mkr)');
      if (a.varningar.lanIMarknad) delar.push('marknadsdelen (' + fmt(a.lanIMarknad / 1e6, 1) + ' Mkr)');
      visa('v-lan', delar.length > 0, 'Banklån i ' + delar.join(' och ') + '. Delen har banklån. Kalkylräntan måste minst täcka bankräntan på den lånade andelen. 0 % räcker inte när banken tar ränta.');

      /* ---- Förklaringar till summan ---- */
      visa('a-procent-forklaring', !!a.procentSaknas, PROCENT_FORKLARING[a.procentSaknas] || '');
      visa('a-utvidgning', !a.trefall && a.q > 0, 'Valet ' + fall + ' är inte ett av de tre fallen i PRD:ns tabell 35. Summan är räknad med samma formel, som en utvidgning av tabellen.');
      visa('a-ranta', a.medlemsranta > 0, 'Medlemsdelens kalkylränta är ' + fmt(a.medlemsranta * 100, 1) + ' %. Räntan ingår i priset med ' + ore(a.rantedelIPris) +
        ' öre/kWh, som ett genomsnitt över livslängden. Ränta som senare kan betalas tillbaka på insatsen räknas inte med i summan, och momsen på räntedelen kommer inte tillbaka.');

      /* ---- Tabell 3: pris på andelsel ---- */
      tom('t3-kropp');
      const delarna = [
        ['Drift', a.poster.drift],
        [a.medlemsranta > 0 ? 'Kapitalet tillbaka med medlemsdelens ränta (annuitet)' : 'Kapitalet tillbaka (annuitet vid 0 %, förnyelseavsättningen)', a.kapitalMedlem],
        ['Administration (föreningens driftpåslag)', a.poster.admin],
        ['Nedmontering, fördelad på livslängden utan ränta', a.poster.nedm],
        ['Fastighetsskatt år 1', a.poster.fskatt],
        ['Bygdemedel', a.poster.bygde],
        ['Arrende, på startpriset', a.poster.arrende],
        ['Närboendeersättning, på startpriset', a.poster.narboende]
      ];
      delarna.forEach(([namn, v]) => rad('t3-kropp', [namn, ore(v), fmt(v * 1000, 0)]));
      rad('t3-kropp', ['Pris på andelsel (rent elpris)', ore(a.pris), fmt(a.pris * 1000, 0)], 'summa');

      /* ---- Tabell 4: jämförelsen mot spotpriset ---- */
      tom('t4-kropp');
      const moms = 1 + d.momssats;
      rad('t4-kropp', ['Pris på andelsel', ore(a.pris), ore(a.pris * moms), ore(a.slutAndel)], 'summa');
      rad('t4-kropp', ['Spotpris i ' + omrade + ' (antaget årsmedel)', ore(a.spot), ore(a.spot * moms), ore(a.slutSpot)]);
      rad('t4-kropp', ['Utan andelar: spotpris och elhandelspåslag', ore(a.jamforPris), ore(a.jamforPris * moms), ore(a.slutUtan)]);
      rad('t4-kropp', ['Lägre pris med andelar, mot spotpris och påslag', tecken(a.lagre * 100, 1), tecken(a.lagreMedMoms * 100, 1), tecken((a.slutUtan - a.slutAndel) * 100, 1)]);
      rad('t4-kropp', ['Lägre pris med andelar, mot spotpriset utan påslag', tecken(a.prisMotSpot * 100, 1), tecken(a.prisMotSpot * moms * 100, 1), tecken((a.slutSpot - a.slutAndel) * 100, 1)]);

      /* ---- Tabell 5: medlemmens avkastning ---- */
      tom('t5-kropp');
      const p = (v) => (a.procentSaknas ? 'visas inte' : procentText(v));
      const radTal = (namn, per, typ, proc, klass) => rad('t5-kropp', [namn, tecken(per, 0), Number.isFinite(per) ? tecken(per / 10, 1) : '–', p(proc), tecken(typ, 0)], klass);
      radTal('Lägre elpris, med moms', a.per1000.lagreKr, a.typ.lagreKr, a.procent.lagre);
      radTal('Marknadsdelens resultat för medlemmarna', a.per1000.marknadKr, a.typ.marknadKr, a.procent.marknad);
      radTal('Summa första året', a.per1000.summaKr, a.typ.summaKr, a.procent.summa, 'summa');

      /* ---- Tabell 6: marknadsdelen ---- */
      tom('t6-kropp');
      const ingenMarknad = a.q >= 1 - EPS;
      const mkr = (v) => (ingenMarknad ? '–' : fmt(v * a.marknadEl / 1e6, 1));
      rad('t6-kropp', ['Intäkt: spotpris × prisfaktor', ore(a.intakt), mkr(a.intakt)]);
      rad('t6-kropp', ['Krav: drift', ore(a.poster.drift), mkr(a.poster.drift)]);
      rad('t6-kropp', ['Krav: kapitalkostnad med ' + fmt(a.kalkylranta * 100, 1) + ' % real', ore(a.kapitalMarknad), mkr(a.kapitalMarknad)]);
      rad('t6-kropp', ['Krav: samma övriga poster som i priset', ore(a.ovriga), mkr(a.ovriga)]);
      rad('t6-kropp', ['Krav sammanlagt', ore(a.krav), mkr(a.krav)]);
      rad('t6-kropp', ['Över eller under kravet', tecken(a.overKrav * 100, 1), ingenMarknad ? '–' : tecken(a.overKravKr / 1e6, 1)], 'summa');
      visa('a-ingen-marknad', ingenMarknad, 'Med q = 100 % finns ingen marknadsdel. Öretalen visar vad en såld kWh skulle ha gett.');
      satt('a-irr', Number.isFinite(a.marknadIrr) ? 'cirka ' + fmt(a.marknadIrr * 100, 1, ' %') : 'noll eller negativ');
      satt('a-uttagsskatt', ore(a.uttagsskattPerkWh) + ' öre/kWh medlemsel' + (a.q > 0 ? ', ' + fmt(a.uttagsskattPerkWh * a.q * a.E / 1e6, 1, ' Mkr per år') : ''));
    }

    /* Ett ord eller tal med förklaring vid hovring, fokus och tryck (natkostnader_hjalp.js). */
    function forklarad(text, forklaring) {
      const s = document.createElement('span');
      s.className = 'hjalp hjalp-term';
      s.tabIndex = 0;
      s.setAttribute('data-hjalp', forklaring);
      s.textContent = text;
      return s;
    }
    function fyll(cell, text, forklaring) {
      cell.textContent = '';
      cell.appendChild(forklaring ? forklarad(text, forklaring) : document.createTextNode(text));
    }

    /* ---- Tabell 7: m = q mot m = 100 % vid valt q ---- */
    function ritaAgandeJamforelse(j, d) {
      const kropp = el('t7-kropp');
      if (!kropp) return;
      kropp.innerHTML = '';
      const kolA = el('t7-kol-a'), kolB = el('t7-kol-b'), kolS = el('t7-kol-skillnad');
      const proc = fmt(j.q * 100, 0);
      if (j.status !== 'ok') {
        [kolA, kolB, kolS].forEach(c => { c.textContent = '–'; });
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 4;
        td.textContent = j.status === 'ingen'
          ? 'Vid q = 0 finns ingen medlemsel, så det finns inget att jämföra.'
          : 'Vid q = 100 % är m = q samma sak som m = 100 %. Kolumnerna blir lika och det finns ingen extra insats, så jämförelsen visas inte.';
        tr.appendChild(td);
        kropp.appendChild(tr);
        visa('t7-not', false);
        return;
      }
      const t = forklaraJamforelse(j, d);
      kolA.textContent = 'm / q = ' + proc + ' / ' + proc;
      kolB.textContent = 'm / q = 100 / ' + proc;
      fyll(kolS, 'Skillnad', t.begrepp.skillnad);
      const procentT = (v) => fmt(v, 1, ' %').replace(/^-/, '−');
      [
        ['Insats', t.begrepp.insats, t.varden.insats, [kr(j.a.per1000.insats), kr(j.b.per1000.insats), tecken(j.extra.insats, 0, ' kr') + ' extra insats']],
        ['Summa första året', t.begrepp.summa, t.varden.summa, [tecken(j.a.per1000.summaKr, 0, ' kr'), tecken(j.b.per1000.summaKr, 0, ' kr'), tecken(j.extra.summa, 0, ' kr') + ' extra summa']],
        ['Avkastning', t.begrepp.avkastning, t.varden.avkastning, [procentT(j.a.procent.summa), procentT(j.b.procent.summa), procentT(j.extra.procent) + ' på den extra insatsen']]
      ].forEach(([namn, begrepp, forklaringar, varden]) => {
        const tr = document.createElement('tr');
        const th = document.createElement('th');
        th.scope = 'row';
        fyll(th, namn, begrepp);
        tr.appendChild(th);
        varden.forEach((v, i) => {
          const td = document.createElement('td');
          td.className = 'tal';
          fyll(td, v, forklaringar[i]);
          tr.appendChild(td);
        });
        kropp.appendChild(tr);
      });
      visa('t7-not', true, 'Den extra insatsens avkastning, ' + procentT(j.extra.procent) + ', beror bara på marknadsdelens kalkylränta och livslängden. Den är densamma vid alla q och i alla elområden, och den säger inte att helheten går ihop.' +
        (j.b.per1000.summaKr < 0 ? ' Här är summan negativ också när medlemmarna äger allt.' : (j.a.per1000.summaKr < 0 ? ' Här är summan negativ vid m = q.' : '')));
    }

    /* Rader i jämförelsetabellen (Senaste, Tidigare, Förändring). */
    JAMFOR_NYCKELTAL.push(
      { etikett: 'Pris på andelsel (öre/kWh)', hamta: x => x.andel ? x.andel.pris * 100 : NaN, dec: 1, suffix: '' },
      { etikett: 'Medlemmens summa per 1 000 kWh medlemsel (kr)', hamta: x => x.andel ? x.andel.per1000.summaKr : NaN, dec: 0, suffix: '' },
      { etikett: 'Marknadsdelen över eller under kravet (Mkr/år)', hamta: x => x.andel ? x.andel.overKravKr / 1e6 : NaN, dec: 1, suffix: '' }
    );

    const grundSkrivUt = skrivUt;
    window.skrivUt = function (res, d) {
      grundSkrivUt(res, d);
      const val = lasAndelVal();
      res.andel = beraknaAndelsagare(d, res, val);
      ritaAndel(res.andel, d);
      ritaAgandeJamforelse(jamforAgande(d, res, val), d);
    };

    document.addEventListener('DOMContentLoaded', () => {
      kopplaAndelVal();
      if (typeof window.kopplaHjalp === 'function') window.kopplaHjalp();   // förklaringsrutorna i Tabell 7
      /* Klick och tryck i Tabell 7: fokus öppnar rutan. Klicket stoppas före dokumentets lyssnare i natkostnader_hjalp.js,
         som annars slår av den direkt igen. Rutan stängs med Escape eller ett tryck utanför. */
      const t7 = el('Tabell7');
      if (t7) t7.addEventListener('click', (ev) => {
        const m = ev.target.closest('.hjalp');
        if (!m) return;
        ev.preventDefault();
        ev.stopPropagation();
        m.blur();
        m.focus();
      });
      // Sidan har en egen versionsnumrering, skild från huvudkalkylens (berakningar.js).
      visaVersionsrad(ANDEL_VERSION, ANDEL_VERSIONSDATUM);
    });
  })();
}
