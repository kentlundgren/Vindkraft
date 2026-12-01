/* ============================================================================
   berakningar_andelsagare.js
   ----------------------------------------------------------------------------
   Andelsägarfliken i huvudkalkylen (vindkraftskalkyl.html) och Önnerup (vindkraftskalkyl_Onnerup.html),
   första delen enligt PRD_andelsagande.md avsnitt 12 och flytten i avsnitt 12.1. Modellen finns bara här.

   Sidorna laddar kalkylkarna.js och berakningar.js och sedan den här filen.
   Parkens tal (produktion, drift, fastighetsskatt, arrende, närboende) räknas
   av huvudkalkylens beraknaAllt(). Den här filen lägger till modellen med en
   förening som äger hela parken (form C): en medlemsdel (andelen q av parken)
   och en marknadsdel (resten). Med m = q = 0 (förvalet) finns inga andelsägare: då visar fliken en kort
   förklaring och andelsägarraderna i sammanställningen döljs. Investerarens tal beror aldrig på m eller q.

   DEL 1 är ren räkning utan sidan, och testas av test_andelsagare.js.
   DEL 2 är gränssnittet.

   Filen har ingen egen version: den delar versionsraden med berakningar.js (VERSION och VERSIONSDATUM).
   UPPDATERING 2026-12-01 (flytten): filen används nu av huvudkalkylen och Önnerup. Rättat efter granskning: förbehåll
   om att medlemselen kan kosta mer att köpa in än föreningen får för sin el, och om vad procenttalet utelämnar;
   varningen vid q större än m följer medlemsräntan; raden om återbetalningen kallas inte längre förnyelseavsättning;
   uttagsskatt, prisförklaring och jämförelserad i gränsfallen; värden utanför 0–100 skrivs tillbaka i fältet.
   Huvudkalkylens och Önnerups version 2.0.
   UPPDATERING 2026-11-30: första versionen. Insats, pris på andelsel med sina delar, medlemmens avkastning
   (formeln i PRD 6.12, B23), jämförelsen mot spotpriset, marknadsdelen mot avkastningskravet och varningar. Version 1.0.
   UPPDATERING 2026-12-01: Tabell 7 jämför m = q med m = 100 % vid valt q (insats, summa första året, avkastning och skillnaden),
   med uträkningen i aktuella tal vid hovring, fokus och tryck. Version 1.1.
   UPPDATERING 2026-12-01 (senare): i förklaringarna till Tabell 7 står parentes bara runt negativa tal. Version 1.2.
   UPPDATERING 2026-12-01 (senare igen): förklaringar på alla rader i sammanställningen (pris på andelsel med bryggan från
   kostnad per kWh), jämförelsepriset i klartext och Tabell 8 med SCB:s statistik, valt elområde markerat. Version 1.3.
   UPPDATERING 2026-12-01 (spotpriser): Tabell 9 (spotpris) och Tabell 10 (kundpris minus spot) med valt elområde markerat.
   Antaganden och beräkningar är oförändrade. Version 1.4.
   UPPDATERING 2026-12-01 (parkval): den löpande nätkostnaden är en egen post (poster.nat) skild från driften, i Tabell 3 och 6
   och i förklaringarna, och nätens engångstillägg visas när det är skilt från 0. Summorna är oförändrade. Version 1.5.
   UPPDATERING 2026-12-01 (nätläge Bas): sidan startar i nätläget Bas med parkens typfall. Förbehåll vid nätvalet och
   resultatet (anslutningen saknar belopp, fallets område och antaganden, nettot som skillnad mellan två belopp), och en
   saknad engångskostnad visas som uppgift saknas, inte som 0. Version 1.6.
   ============================================================================ */
'use strict';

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
  const natLopandeAr1 = res.nat ? res.nat.lopandeAr1 : 0;                    // 0 i nätläget ingen
  const poster = {
    drift:      perkWh(res.driftkostnadAr1 - natLopandeAr1),
    nat:        perkWh(natLopandeAr1),                                         // löpande nätkostnad, negativ vid ersättning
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
  const pris = poster.drift + poster.nat + kapitalMedlem + ovriga;

  /* Marknadsdelen mot avkastningskravet, per kWh (PRD tabell 34). */
  const intakt = res.realPris_ar1;                     // spotpris × prisfaktor
  const kapitalMarknad = perkWh(andelAnnuitet(I, r, n));
  const krav = poster.drift + poster.nat + kapitalMarknad + ovriga;
  const overKrav = intakt - krav;
  const marknadEl = (1 - q) * E;
  const overKravKr = overKrav * marknadEl;

  /* Verklig real avkastning för kapitalet i en såld kWh över livslängden, om priser och produktion står stilla. */
  const nettoAr = (intakt - poster.drift - poster.nat - ovriga) * E;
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
    const marknadResultatKr = (intakt - poster.drift - poster.nat - ovriga) * marknadEl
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

  /* Nätens engångstillägg ligger i investeringen (0 när engångskostnaden antas ingå eller nätläget är ingen). */
  const natEngang = res.natEngangTillagg || 0;

  return {
    natEngang, natEngangMedlem: perkWh(andelAnnuitet(natEngang, rm, n)), natEngangMarknad: perkWh(andelAnnuitet(natEngang, r, n)),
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
    const resultat = x.intakt - x.poster.drift - x.poster.nat - x.ovriga - kostnad;
    const medNat = Math.abs(x.poster.nat) > 5e-6;
    return 'Lägre elpris: spotpris ' + ore(x.spot) + ' + påslag ' + ore(x.paslag) + ' − pris på andelsel ' + ore(x.pris) + ' = ' + ore(x.lagre) +
      ' öre/kWh, med ' + tal1(d.momssats * 100) + ' % moms ' + ore(x.lagreMedMoms) + ' öre: ' + kr(x.per1000.lagreKr) + '.\n' +
      'Marknadsdelen per såld kWh: intäkt ' + ore(x.intakt) + (medNat ? ' − drift, löpande nätkostnad och övriga poster ' : ' − drift och övriga poster ') + ore(x.poster.drift + x.poster.nat + x.ovriga) + ' − ' +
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

/* ---------- Förklaringar till raderna i sammanställningen (jämförelsetabellen) ---------- */

/** Tillägg på andelsägarsidan till raderna om parken (investerarens tal). */
const OBEROENDE_AV_ANDELAR = 'På den här sidan beror talet inte på m, q eller medlemsdelens ränta. Kalkylräntan är marknadsdelens.';

function andelsTal() {
  const f = typeof fmt === 'function' ? fmt : require('./kalkylkarna.js').fmt;
  const tal1 = (v, dec = 0) => f(v, dec).replace(/^-/, '−');
  return {
    tal: tal1,
    kr: (v) => tal1(v) + ' kr',
    ore: (krPerKWh) => tal1(krPerKWh * 100, 1),
    pct: (andel, dec = 1) => tal1(andel * 100, dec) + ' %',
    mkr: (v, dec = 1) => tal1(v / 1e6, dec) + ' Mkr'
  };
}

/**
 * Vad kostar en kWh? Bryggan från parkens kostnad per kWh till priset på andelsel.
 * @param {object} a    resultat ur beraknaAndelsagare
 * @param {object} res  resultat ur beraknaAllt
 */
function forklaraPrisBrygga(a, res) {
  const t = andelsTal(), p = a.poster;
  const skillnad = a.kapitalMarknad - a.kapitalMedlem;
  let text = 'Vad kostar en kWh år 1?\n' +
    'Kostnad per kWh: ' + t.ore(res.kostnadPerkWh) + ' öre (drift ' + t.ore(p.drift) + (Math.abs(p.nat) > 5e-6 ? ' + löpande nätkostnad ' + t.ore(p.nat) : '') +
    ' + kapital med ' + t.pct(a.kalkylranta) + ' ' + t.ore(a.kapitalMarknad) + ').\n' +
    'Plus administration ' + t.ore(p.admin) + ', nedmontering ' + t.ore(p.nedm) + ', fastighetsskatt ' + t.ore(p.fskatt) + ', bygdemedel ' + t.ore(p.bygde) +
    ', arrende ' + t.ore(p.arrende) + ' och närboendeersättning ' + t.ore(p.narboende) + ', tillsammans ' + t.ore(a.ovriga) + ' öre.\n' +
    '= ' + t.ore(a.krav) + ' öre: hela kostnaden med ' + t.pct(a.kalkylranta) + ' på allt kapital. Det är marknadsdelens krav, och priset på andelsel om medlemsdelens ränta vore ' + t.pct(a.kalkylranta) + '.\n' +
    'Pris på andelsel: ' + t.ore(a.pris) + ' öre. Samma poster, men kapitalet kostar ' + t.ore(a.kapitalMedlem) + ' i stället för ' + t.ore(a.kapitalMarknad) +
    (a.medlemsranta > 0 ? ' (medlemsdelens ränta ' + t.pct(a.medlemsranta) + ').' : ' (bara tillbaka, utan ränta).');
  if (skillnad > 5e-6) {
    text += '\nSkillnaden ' + t.ore(skillnad) + ' öre är ränta som inte tas ut.';
    if (a.m <= EPS) {
      text += a.lanIMedlem > 0.5
        ? ' Medlemmarna har inga egna pengar här (m = 0): ' + t.mkr(a.lanIMedlem) + ' av medlemsdelen är lånade, och lånets ränta måste täckas på annat sätt.'
        : ' Medlemmarna har inga egna pengar här (m = 0).';
    } else {
      text += ' På medlemmarnas egna pengar är det avkastning som medlemmarna avstår';
      text += a.lanIMedlem > 0.5
        ? ', men här är ' + t.mkr(a.lanIMedlem) + ' av medlemsdelen lånade, och lånets ränta måste täckas på annat sätt.'
        : '. Är en del av medlemsdelen lånad måste lånets ränta täckas på annat sätt.';
    }
  } else if (skillnad < -5e-6) {
    text += '\nMedlemsdelens ränta är högre än marknadsdelens, så priset ligger ' + t.ore(-skillnad) + ' öre över.';
  }
  text += '\nIngår inte i något av talen: energiskatt, elnätsavgift och moms. Buffert, startkostnader och uttagsskatt saknas. Räknat på oavrundade tal.';
  return text;
}

function forklaraSumma(a) {
  const t = andelsTal();
  if (!Number.isFinite(a.per1000.summaKr)) return 'Med q = 0 finns ingen medlemsel, så det finns ingen summa per 1 000 kWh medlemsel.';
  const marknad = Math.round(a.per1000.marknadKr);
  let text = 'Per 1 000 kWh medlemsel, första året: lägre elpris plus marknadsdelens resultat för medlemmarna.\n' +
    'Lägre elpris: spotpris ' + t.ore(a.spot) + ' + påslag ' + t.ore(a.paslag) + ' − pris på andelsel ' + t.ore(a.pris) + ' = ' + t.ore(a.lagre) +
    ' öre/kWh, med moms ' + t.ore(a.lagreMedMoms) + ' öre: ' + t.kr(a.per1000.lagreKr) + '.\n' +
    'Marknadsdelen: intäkt minus drift' + (Math.abs(a.poster.nat) > 5e-6 ? ', löpande nätkostnad' : '') + ' och övriga poster, minus ' + t.mkr(a.lanIMarknad) + ' lån som kostar annuiteten vid ' + t.pct(a.kalkylranta) +
    ' och ' + t.mkr(a.egnaIMarknad) + ' egna pengar som bara räknas med återbetalningen, delat per 1 000 kWh medlemsel: ' + t.kr(a.per1000.marknadKr) + '.\n' +
    'Summa: ' + t.kr(a.per1000.lagreKr) + (marknad < 0 ? ' − ' + t.kr(-a.per1000.marknadKr) : ' + ' + t.kr(a.per1000.marknadKr)) + ' = ' + t.kr(a.per1000.summaKr) +
    ' (m / q = ' + t.tal(a.m * 100) + ' / ' + t.tal(a.q * 100) + ').\n' +
    'Förutsätter att överskott når, och underskott bärs av, medlemmen. Det är inte pengar som säkert betalas ut.';
  if (a.varningar.uttagOverAgande) text += '\nVarning: q är större än m. En del av medlemsdelen är lånad, och vid 0 % medlemsränta är summan för hög.';
  return text;
}

function forklaraMarknad(a) {
  const t = andelsTal();
  if (a.q >= 1 - EPS) return 'Med q = 100 % säljs ingen el, så det finns ingen marknadsdel.';
  const medNat = Math.abs(a.poster.nat) > 5e-6;
  return 'Marknadsdelen är den el som säljs, ' + t.tal(a.marknadEl / 1000) + ' MWh år 1.\n' +
    '(Intäkt ' + t.ore(a.intakt) + ' − krav ' + t.ore(a.krav) + ') = ' + t.ore(a.overKrav) + ' öre/kWh × ' + t.tal(a.marknadEl / 1000) + ' MWh = ' +
    (a.overKravKr > 0 ? '+' : '') + t.mkr(a.overKravKr, 2) + ' per år.\n' +
    'Kravet är drift, ' + (medNat ? 'löpande nätkostnad (' + t.ore(a.poster.nat) + ' öre), ' : '') + 'kapitalkostnaden med ' + t.pct(a.kalkylranta) + ' real och samma övriga poster som i priset.\n' +
    '0 betyder att delen precis ger ' + t.pct(a.kalkylranta) + '. Plus är mer än så. Minus betyder att kravet inte nås. Det är inte i sig samma sak som en kontant förlust, ' +
    'eftersom kravet innehåller avkastning på kapitalet och sidan inte kontrollerar kassan.\nÅr 1 med dagens antagna priser.';
}

/**
 * Jämförelsepriset i klartext: vad el antas kosta hushållet utan andelar.
 * @returns {string}
 */
function jamforelsepristext(d) {
  const t = andelsTal();
  const o = (krPerKWh) => { const v = Math.round(krPerKWh * 1000) / 10; return t.tal(v, v % 1 ? 1 : 0); };
  const rent = d.elpris + d.elhandelspaslag;
  return 'Jämförelsepris i ' + d.elomrade + ': spotpris ' + o(d.elpris) + ' + påslag ' + o(d.elhandelspaslag) + ' = ' + o(rent) +
    ' öre/kWh utan energiskatt, moms och nätavgift. Med energiskatt ' + o(d.energiskatt) + ' och moms ' + t.tal(d.momssats * 100) + ' %: ' +
    o((rent + d.energiskatt) * (1 + d.momssats)) + ' öre/kWh.';
}

/* ---------- Förbehåll vid medlemmens avkastning ---------- */

/**
 * Vad det kostar om medlemmarnas el måste köpas in dyrare än föreningen får för sin egen (PRD avsnitt 7.5).
 * Räkneexemplet köper in elen för spotpriset och säljer för spotpris × prisfaktor. Modellen räknar inte med skillnaden.
 * @param {object} a  resultat ur beraknaAndelsagare
 * @returns {{kr:number, krMedMoms:number, text:string}}  belopp per 1 000 kWh medlemsel
 */
function forbehallInkop(a, momssats) {
  const t = andelsTal();
  const glapp = a.spot - a.intakt;                       // kr/kWh
  const kr = glapp * 1000, krMedMoms = kr * (1 + momssats);
  let text = 'Kalkylen utgår från att medlemmarna får sin el till vad den kostar att producera. I verkligheten säljer föreningen när verken producerar ' +
    'och köper in när medlemmarna använder elen, och kan få betala mer än den får. Den skillnaden finns inte med.';
  if (glapp > 5e-6) {
    text += ' Räkneexempel: säljs elen för ' + t.ore(a.intakt) + ' öre/kWh (spotpris × prisfaktor) och köps in för spotpriset ' + t.ore(a.spot) +
      ' öre försvinner ' + t.tal(kr) + ' kr per 1 000 kWh medlemsel, eller ' + t.tal(krMedMoms) + ' kr om det läggs i priset med moms.';
    if (Number.isFinite(a.per1000.summaKr)) text += ' Summan här är ' + t.kr(a.per1000.summaKr) + '.';
  }
  return { kr, krMedMoms, text };
}

/**
 * Vad procenttalet utelämnar och varför det skiljer sig från att äga allt. Tom text när ingen procent visas.
 * @param {object} a  resultat ur beraknaAndelsagare för läsarens val
 */
function forbehallProcent(a, d, res) {
  if (a.procentSaknas) return '';
  const t = andelsTal();
  const delar = ['Insatsen är bara medlemmarnas andel av investeringen. Buffert och startkostnader saknas: läggs de i insatsen blir procenttalet lägre.'];
  const harLanIMarknad = a.lanIMarknad > 0.5;
  if (harLanIMarknad) {
    const alla = beraknaAndelsagare(d, res, { m: 1, q: a.q, medlemsranta: a.medlemsranta });
    const x = a.procent.summa, y = alla.procent.summa;
    if (Number.isFinite(y) && Math.abs(x - y) > 0.05) {
      delar.push('Marknadsdelen är delvis lånefinansierad. Äger medlemmarna allt vid samma uttag blir talet ' + t.tal(y, 1) + ' % i stället för ' + t.tal(x, 1) + ' %. ' +
        (x > y ? 'Lånet höjer talet här' : 'Lånet sänker talet här') + ', och det förstärker utslaget åt båda håll: går marknadsdelen sämre slår det hårdare med lån.');
    }
  }
  return delar.join(' ');
}

/** Texten i varningen när q är större än m. Den följer medlemsdelens kalkylränta. */
function uttagsvarningText(a) {
  const t = andelsTal();
  const bas = 'Valet är ' + t.tal(a.m * 100) + ' / ' + t.tal(a.q * 100) + ': ' + t.tal(a.lanIMedlem / 1e6, 1) + ' miljoner kronor av medlemsdelen är lånade.';
  return bas + (a.medlemsranta > 0
    ? ' Medlemsdelens kalkylränta är ' + t.pct(a.medlemsranta) + '. Den måste täcka bankräntan på den lånade andelen. Gör den inte det är kronsumman för hög.'
    : ' Medlemsdelens kalkylränta är 0 %, så lånets ränta finns inte med, och kronsumman är därför för hög.');
}

/** Sant när sidan räknar utan andelsägare (m = q = 0). */
const utanAndelsagare = (a) => !a || (a.m <= EPS && a.q <= EPS);

/* ---------- Förbehållen om nätkostnaden ---------- */

const NAT_ENGANGSFALT = ['natavstand', 'natledning', 'natstation', 'natforstark', 'natutredning', 'natengangschablon', 'natsyseng'];
const NAT_SYSTEMFALT = ['natsyseng', 'natsyslop', 'natsysbortfall'];

/** Ja när engångskostnaden för nätet inte har något belopp: alla fält för engångsposter är tomma. */
function natEngangSaknas(d) {
  const t = d.natTomma || {};
  return NAT_ENGANGSFALT.every(k => t[k]);
}

/**
 * Förbehållen vid nätvalet och vid resultatet, för det valda nätfallet.
 * @param {object} d    indata ur lasIndata()
 * @param {object} res  resultat ur beraknaAllt(d)
 * @returns {{visa:boolean, kort:string, fall:string, omrade:string, netto:string}}  visa är falskt i läget Ingen
 */
function natForbehall(d, res) {
  const tomt = { visa: false, kort: '', mer: '', fall: '', omrade: '', netto: '' };
  if (d.natlage === 'ingen') return tomt;
  const data = typeof NAT_EXEMPEL !== 'undefined' ? NAT_EXEMPEL : require('./natkostnader_exempel.js').NAT_EXEMPEL;
  const fall = data.find(x => x.id === d.natexempel) || null;
  const t = andelsTal();
  const tn = d.natTomma || {};

  /* 1. Anslutningen saknas. Visas bara när det är sant: fallet har ingen engångsdel och inget belopp är ifyllt. */
  const delar = [];                                   // förklaringarna under den korta varningen
  let kort = '';
  if (!(fall && fall.komplett && fall.komplett.engang) && natEngangSaknas(d)) {
    kort = 'Bara löpande nätkostnad. Anslutningen ingår inte, eftersom beloppet saknas.';
    delar.push('Det betyder inte att anslutningen är gratis.');
    if (d.natengangingar === 'ja') {
      delar.push('Fältet ”Ingår engångskostnaden redan i investeringsutgiften?” står på ja: sidan antar att anslutningen ryms i ' + t.tal(d.specinv) +
        ' kkr/MW. Det antagandet är inte belagt, och inget belopp läggs till.');
    }
  }
  if (NAT_SYSTEMFALT.every(k => tn[k])) delar.push('Nya systemkrav saknar också belopp.');

  /* 2. Vilket fall, var det gäller och vilka antaganden det bygger på. Texten kommer ur datafilen och följer valt fall. */
  let falltext = '', omradestext = '';
  if (fall && !fall.eget) {
    falltext = 'Nätfall ' + fall.id + ': ' + fall.namn + '.' + (fall.belagd ? '' : ' Fallet är inte belagt i en källa.') +
      ((fall.antaganden || []).length ? ' Antaganden: ' + fall.antaganden.join(' ') : '');
    const soder = /södra Sverige|i söder/.test(fall.namn), norr = /i norr/.test(fall.namn);
    if (soder && d.elomrade !== 'SE4') {
      omradestext = 'Du har valt ' + d.elomrade + ', men nätfallet gäller södra Sverige och byts inte när du byter elområde. Det visar inte vad nätet kostar i ' + d.elomrade + '.' +
        (d.elomrade === 'SE1' || d.elomrade === 'SE2' ? ' I norra Sverige är Svenska kraftnäts avgift för inmatning positiv, inte en ersättning.' : '');
    } else if (norr && d.elomrade !== 'SE1') {
      omradestext = 'Du har valt ' + d.elomrade + ', men nätfallet gäller en anslutning i norra Sverige. Det visar inte vad nätet kostar i ' + d.elomrade + '.';
    }
  } else {
    falltext = 'Eget fall: beloppen är dina egna.';
  }

  /* 3. Nettot som skillnaden mellan avgifter och ersättning, år 1, ur aktuella tal. */
  let netto = '';
  const l = res.nat && res.nat.lopande;
  if (l) {
    const P = d.effekt * d.antalverk * 1000;                   // kW
    const E = res.nat.produktionAr1;                           // kWh år 1
    const avgifter = l.fast + l.effekt + l.avstand + l.system;
    if (Math.abs(avgifter) > 0.5 || Math.abs(l.energi) > 0.5) {
      const rader = ['Fast avgift ' + t.kr(l.fast),
        'effektavgift (' + t.tal(d.nateffekt, 1) + ' kr/kW × ' + t.tal(P) + ' kW) ' + t.kr(l.effekt),
        'avståndsavgift (' + t.tal(d.natavstavg, 2) + ' kr/kW och km × ' + t.tal(d.natavstavstand) + ' km × ' + t.tal(P) + ' kW) ' + t.kr(l.avstand)];
      if (Math.abs(l.system) > 0.5) rader.push('systemkrav ' + t.kr(l.system));
      netto = 'År 1. ' + rader.join(' + ') + ' = avgifter ' + t.kr(avgifter) + '.\n' +
        (d.natlage === 'bas' ? '' : 'I läget ' + (d.natlage === 'lag' ? 'låg' : 'hög') + ' är avgifterna, men inte energiavgiften, multiplicerade med lägets faktor.\n');
      if (l.energi < 0) {
        const ersattning = -l.energi;
        netto += 'Minus inmatningsersättningen (' + t.tal(-d.natenergi, 2) + ' öre/kWh × ' + t.tal(E) + ' kWh) ' + t.kr(ersattning) + '.\n' +
          'Netto: ' + t.kr(l.summa) + ' per år, ' + t.tal(l.summa / E * 100, 2) + ' öre/kWh.\n' +
          'Nettot är skillnaden mellan två stora belopp och därför känsligt: med 10 % lägre ersättning blir det cirka ' + t.tal(Math.round((avgifter - 0.9 * ersattning) / 1000) * 1000) + ' kr per år. ' +
          'Ersättningen gäller bara om inmatningen minskar förlusterna i nätet.';
      } else {
        netto += (l.energi > 0 ? 'Plus energiavgiften ' + t.kr(l.energi) + '.\n' : '') + 'Netto: ' + t.kr(l.summa) + ' per år, ' + t.tal(l.summa / E * 100, 2) + ' öre/kWh.';
      }
    }
  }
  return { visa: true, kort, mer: delar.join(' '), fall: falltext, omrade: omradestext, netto };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { UTTAGSSKATT_SATS, TYPHUSHALL, ANDEL_SNABBVAL, beraknaAndelsagare, jamforAgande, forklaraJamforelse,
    OBEROENDE_AV_ANDELAR, forbehallInkop, forbehallProcent, uttagsvarningText, utanAndelsagare, forklaraPrisBrygga, forklaraSumma, forklaraMarknad, jamforelsepristext, natForbehall, natEngangSaknas };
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
    let senasteRes = null;                              // parkens resultat, för förbehållet om procenttalet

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
      /* Ett värde utanför gränserna skrivs tillbaka när fältet lämnas, så att fältet visar det som räknas. */
      [mf, qf, el('medlemsranta')].forEach(e => e.addEventListener('change', () => {
        const v = parseFloat(e.value);
        const tak = e === el('medlemsranta') ? Infinity : 100;
        const rattad = Number.isFinite(v) ? Math.min(tak, Math.max(0, v)) : 0;
        if (rattad !== v) e.value = String(rattad);
      }, true));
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
      window.andelSynka = () => { qFoljerM = tal('andel-m') === tal('andel-q'); visaFoljer(); };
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

      /* ---- Utan andelsägare visas en kort förklaring i stället för resultaten ---- */
      visa('andel-tom', utanAndelsagare(a));
      visa('andel-resultat', !utanAndelsagare(a));

      /* ---- Förbehåll vid avkastningen ---- */
      visa('a-inkop', a.q > EPS, forbehallInkop(a, d.momssats).text);
      const forbehall = forbehallProcent(a, d, senasteRes);
      visa('a-procent-forbehall', !!forbehall, forbehall);

      /* ---- Varningar ---- */
      visa('v-uttag', a.varningar.uttagOverAgande);
      satt('v-uttag-tal', uttagsvarningText(a));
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

      visa('a-natengang', Math.abs(a.natEngang) > 0.5, 'Nätens engångstillägg, ' + fmt(a.natEngang / 1e6, 2) + ' miljoner kronor, ingår i investeringen och därmed i insats och lån. Av kapitalkostnaden är det ' +
        ore(a.natEngangMedlem, 2) + ' öre/kWh i priset på andelsel och ' + ore(a.natEngangMarknad, 2) + ' öre/kWh i marknadsdelens krav.');

      /* ---- Tabell 3: pris på andelsel ---- */
      tom('t3-kropp');
      const delarna = [
        ['Drift', a.poster.drift],
        ['Löpande nätkostnad' + (a.poster.nat < 0 ? ' (minus: en ersättning till parken)' : ''), a.poster.nat],
        [a.medlemsranta > 0 ? 'Kapitalet tillbaka med medlemsdelens ränta (annuitet)' : 'Kapitalet tillbaka (annuitet vid 0 %, utan ränta)', a.kapitalMedlem],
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
      rad('t6-kropp', ['Krav: löpande nätkostnad', ore(a.poster.nat), mkr(a.poster.nat)]);
      rad('t6-kropp', ['Krav: kapitalkostnad med ' + fmt(a.kalkylranta * 100, 1) + ' % real', ore(a.kapitalMarknad), mkr(a.kapitalMarknad)]);
      rad('t6-kropp', ['Krav: samma övriga poster som i priset', ore(a.ovriga), mkr(a.ovriga)]);
      rad('t6-kropp', ['Krav sammanlagt', ore(a.krav), mkr(a.krav)]);
      rad('t6-kropp', ['Över eller under kravet', tecken(a.overKrav * 100, 1), ingenMarknad ? '–' : tecken(a.overKravKr / 1e6, 1)], 'summa');
      visa('a-ingen-marknad', ingenMarknad, 'Med q = 100 % finns ingen marknadsdel. Öretalen visar vad en såld kWh skulle ha gett.');
      satt('a-irr', Number.isFinite(a.marknadIrr) ? 'cirka ' + fmt(a.marknadIrr * 100, 1, ' %') : 'noll eller negativ');
      satt('a-uttagsskatt', a.q > EPS ? ore(a.uttagsskattPerkWh) + ' öre/kWh medlemsel, ' + fmt(a.uttagsskattPerkWh * a.q * a.E / 1e6, 1, ' Mkr per år') : 'ingen medlemsel (q = 0)');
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

    /* ---- Jämförelsepriset i klartext och markeringen av valt elområde i Tabell 8–10 ---- */
    function ritaJamforpris(d) {
      satt('jamforpris-text', jamforelsepristext(d));
      document.querySelectorAll('#Tabell8 [data-omrade], #Tabell9 [data-omrade], #Tabell10 [data-omrade]').forEach(c => {
        c.classList.toggle('valt-omrade', c.getAttribute('data-omrade') === d.elomrade);
      });
      document.querySelectorAll('#t8-sidan [data-omrade]').forEach(c => {
        const o = c.getAttribute('data-omrade');
        const spot = o === d.elomrade ? d.elpris : ELOMRADE_PRIS[o];
        c.textContent = fmt((spot + d.elhandelspaslag) * 100, 1);
      });
      /* Sista raden i Tabell 9 och 10 visar sidans antaganden som de står nu: spotpris per område och elhandelspåslaget. */
      document.querySelectorAll('#t9-sidan [data-omrade]').forEach(c => {
        const o = c.getAttribute('data-omrade');
        c.textContent = fmt((o === d.elomrade ? d.elpris : ELOMRADE_PRIS[o]) * 100, 1);
      });
      document.querySelectorAll('#t10-sidan [data-omrade]').forEach(c => { c.textContent = fmt(d.elhandelspaslag * 100, 1); });
      satt('t8-valt', 'Valt elområde, ' + d.elomrade + ', är markerat. För de andra områdena räknar sista raden med områdets schablonspotpris och ditt påslag.');
    }

    /* ---- Förbehållen om nätkostnaden, vid nätvalet och vid resultatet ---- */
    function ritaNatForbehall(d, res) {
      const f = natForbehall(d, res);
      ['nat-forbehall', 'a-nat-forbehall'].forEach(id => {
        const ruta = el(id);
        if (!ruta) return;
        ruta.hidden = !f.visa;
        const delar = { kort: f.kort, mer: f.mer, fall: f.fall, omrade: f.omrade, netto: f.netto };
        Object.keys(delar).forEach(k => {
          const e = ruta.querySelector('[data-del="' + k + '"]');
          if (!e) return;
          e.textContent = delar[k];
          (e.closest('details') || e).hidden = !delar[k];
        });
      });
      /* En saknad engångskostnad får inte läsas som gratis: panelen säger att beloppet saknas. */
      if (natEngangSaknas(d)) {
        satt('nat-e-summa', 'belopp saknas');
        satt('nat-e-procent', '–');
      }
    }

    /* I sammanställningen visas en saknad engångskostnad som ett streck med förklaring, inte som 0. */
    JAMFOR_NYCKELTAL.forEach((nt, i) => {
      if (!/^Nätkostnad, engång/.test(nt.etikett)) return;
      const saknas = (x) => x.natlage !== 'ingen' && natEngangSaknas(x.underlag.indata);
      JAMFOR_NYCKELTAL[i] = Object.assign({}, nt, {
        hamta: x => (saknas(x) ? NaN : nt.hamta(x)),
        visa: x => (saknas(x) ? 'Belopp saknas (–). Anslutningen räknas inte, men den är inte gratis.' : '')
      });
    });

    /* Raderna om parken (investerarens tal) får tillägget att de inte beror på andelsvalen, och LCOE får bryggan till priset. */
    JAMFOR_NYCKELTAL.forEach((nt, i) => {
      if (!nt.forklara || /^Nätkostnad/.test(nt.etikett)) return;
      const grund = nt.forklara;
      const arLcoe = /^LCOE/.test(nt.etikett);
      JAMFOR_NYCKELTAL[i] = Object.assign({}, nt, {
        forklara: x => grund(x) + (utanAndelsagare(x.andel) ? '' : '\n' + OBEROENDE_AV_ANDELAR + (arLcoe ? '\n\n' + forklaraPrisBrygga(x.andel, x) : ''))
      });
    });

    /* Andelsägarraderna i jämförelsetabellen (Senaste, Tidigare, Förändring). Utan andelsägare döljs de (dolj). */
    const medAndel = (x, hamta) => (utanAndelsagare(x.andel) ? NaN : hamta(x.andel));
    const doljAndel = (x) => utanAndelsagare(x.andel);
    JAMFOR_NYCKELTAL.push(
      { etikett: 'Pris på andelsel (öre/kWh)', hamta: x => medAndel(x, a => a.pris * 100), dec: 1, suffix: '', dolj: doljAndel, forklara: x => forklaraPrisBrygga(x.andel, x) },
      { etikett: 'Medlemmens summa per 1 000 kWh medlemsel (kr)', hamta: x => medAndel(x, a => a.per1000.summaKr), dec: 0, suffix: '', dolj: doljAndel, forklara: x => forklaraSumma(x.andel) },
      { etikett: 'Marknadsdelen över eller under kravet (Mkr/år)', hamta: x => medAndel(x, a => (a.q >= 1 - EPS ? NaN : a.overKravKr / 1e6)), dec: 1, suffix: '', dolj: doljAndel, forklara: x => forklaraMarknad(x.andel) }
    );

    const grundSkrivUt = skrivUt;
    window.skrivUt = function (res, d) {
      grundSkrivUt(res, d);
      const val = lasAndelVal();
      res.andel = beraknaAndelsagare(d, res, val);
      senasteRes = res;
      ritaAndel(res.andel, d);
      ritaAgandeJamforelse(jamforAgande(d, res, val), d);
      ritaJamforpris(d);
      ritaNatForbehall(d, res);
    };

    document.addEventListener('DOMContentLoaded', () => {
      kopplaAndelVal();
      if (typeof window.kopplaHjalp === 'function') window.kopplaHjalp();   // förklaringsrutorna i Tabell 7
    });
  })();
}
