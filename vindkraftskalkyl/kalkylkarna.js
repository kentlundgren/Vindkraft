/* ============================================================================
   kalkylkarna.js
   ----------------------------------------------------------------------------
   Gemensam kärna för alla vindkraftskalkyler i den här mappen
   (vindkraftskalkyl.html och vindkraftskalkyl_langhult.html, senare fler).
   Det som ska räknas lika i alla kalkyler ligger här. Ändras ett räknesätt här
   får det genomslag i samtliga kalkyler. Det som är specifikt för en kalkyl
   (till exempel Långhults produktion, viktning och närboendezoner) ligger kvar
   i den kalkylens egen fil (berakningar.js, berakningar_langhult.js).

   Innehåll:
     1. Läsa och formatera värden: tal, text, fmt.
     2. Finansiella funktioner: annuitet, npv, irr, payback, lcoeAvKassaflode.
     3. Nätkostnader och systemkrav, den del som hör ihop med investerarens
        kalkyl: radataNat, lasNatIndata, natPaverkan, natSammanfattning.
        (Själva nätmodellen finns i natkostnader_berakning.js, global NATKOSTNAD.)
     4. Närboendeersättning (vindkraftsersättning): två metoder, en aktiv.
        NARBOENDE_METOD väljer vilken. Aktiv är 'zoner' (SFS 2026:1113, 12–14 §§).
        Metoden 'schablon' är den äldre förenklingen (linjär avtrappning 5–9 verkshöjder).
        Den är kvar men inaktiv, så att ett byte av metod görs på ett ställe.
     5. Pris: realiserat pris = spotpris × prisfaktor (realiseratPris).
     6. Kommunposter: fastighetsskatt och bygdemedel (projektkostnader) och kommunstöd (statligt).

   Filen laddas före respektive kalkyls egen fil. Funktionerna är globala i
   webbläsaren och exporteras som module.exports i Node, där test_kalkylkarna.js
   kör dem.

   Version 1.17 (2026-12-01): förklaringen till överskott per år säger att nedmontering och restvärde inte räknas med.
   Version 1.15 (2026-11-23): blänkaren om riktvärdet hänvisar med Lundgren (år och bokstav) i stället för en etikett. Version 1.14: riktvärde för kapacitetsfaktorn (37 %, KAPACITETSFAKTOR_RIKTVARDE) som blänkare under fältet Kapacitetsfaktor. Version 1.13: raden 50 öre/kWh i tabellen över taket är markerad och har en förklaring vid hovring. Version 1.12: storleksordningen på närboendeersättningen i öre per kWh (narboendeStorleksordning, skrivNarboendeStorleksordning). Version 1.11: raderna om nätkostnad i sammanställningen (JAMFOR_NAT) räknas på valt läge och har kort text direkt och förklaring vid hovring, bland annat om negativ nätkostnad. Version 1.10: visaVersionsrad för versionsraden i sidfoten. Version 1.9: totala effekten visas under Effekt per verk (visaTotalEffekt) och fälten i första gruppen har fast ordning (INDATAORDNING_ANLAGGNING). Version 1.8: realiserat pris räknas ut och uppdateras (realpristext). Version 1.7: uträkningsmarkering och förklaringar i sammanställningen, och arrendeförklaring. Version 1.6: raderna JAMFOR_OVERSKOTT för sammanställningen. Version 1.5: tabell över extra bostäder under taket, förklaring per zon och länkar till dolda flikar. Version 1.4: fastighetsskatt som första åren + därefter (fskatt2) och uppgift om när närboendetaket nås. Version 1.3: kommunposter (fastighetsskatt, bygdemedel, kommunstöd). Version 1.2: fastställda grupprubriker (INDATAGRUPPER). Version 1.1: närboendeersättning och prisfaktor. Version 1.0: skapad. Funktionerna flyttades oförändrade ur
   berakningar.js och berakningar_langhult.js.
   ============================================================================ */
'use strict';

const KARNA_VERSION = '1.17';

/**
 * Indatagrupperna i alla vindkraftskalkyler: rubrikerna och deras ordning är fastställda här, så att kalkylerna ser
 * likadana ut och en ny kalkyl får samma. Ordningen följer flikarna i resultatet (investerare, markägare, kommun,
 * andelsägare, närboende). Projektspecifika fält läggs INOM en befintlig grupp (till exempel fastighetsskatt under
 * Kommun & samhälle), inte som en ny grupp med eget namn. test_kalkylkarna.js kontrollerar rubrikerna i varje kalkylsida.
 */
const INDATAGRUPPER = [
  'Anläggning & investering',
  'Drift & livscykel',
  'Nät och systemkrav',
  'Markägare (arrende)',
  'Kommun & samhälle',
  'Andelsägare (kooperativ)',
  'Närboende (vindkraftsersättning, SFS 2026:1113)'
];

/**
 * Ordningen på fälten i den första gruppen (Anläggning & investering) i alla vindkraftskalkyler. Samma ordning gör att man
 * kan läsa två kalkyler bredvid varandra och jämföra värdena rad för rad. Totala effekten (id total-effekt) är en beräknad
 * rad som visas direkt under Effekt per verk. Ett fält som en kalkyl saknar hoppas över, men de som finns står i denna ordning.
 * Ett nytt fält läggs in här och i varje kalkylsida. test_kalkylkarna.js kontrollerar ordningen i varje sida.
 */
const INDATAORDNING_ANLAGGNING = [
  'antalverk', 'effekt', 'total-effekt', 'kapfaktor', 'verkshojd', 'livslangd',
  'elomrade', 'elpris', 'prisfaktor', 'elprisforandring', 'degradering', 'specinv', 'kalkylranta'
];

/* ============================================================================
   1. LÄSA OCH FORMATERA VÄRDEN
   ============================================================================ */

/**
 * Hämtar det numeriska värdet ur ett indatafält via dess id.
 * Returnerar 0 om fältet saknas eller inte innehåller ett tal, så att
 * beräkningarna aldrig kraschar på tomma fält.
 */
function tal(id) {
  const el = document.getElementById(id);
  if (!el) return 0;
  const v = parseFloat(el.value);
  return Number.isFinite(v) ? v : 0;
}

/** Hämtar textvärdet (t.ex. för select) via id. */
function text(id) {
  const el = document.getElementById(id);
  return el ? el.value : '';
}

/**
 * Formaterar ett tal med svenska tusentalsavgränsare (toLocaleString('sv-SE')).
 * @param {number} v      talet
 * @param {number} dec    antal decimaler (default 0)
 * @param {string} suffix enhet som läggs efter, t.ex. " kr/år"
 */
function fmt(v, dec = 0, suffix = '') {
  if (!Number.isFinite(v)) return '–';
  const str = v.toLocaleString('sv-SE', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec
  });
  return str + suffix;
}

/**
 * Texten för det realiserade priset: spotpris × prisfaktor = realiserat pris. Visas i elementet realpris-visning och uppdateras
 * när spotpris eller prisfaktor ändras (skrivUt anropar visaRealiseratPris vid varje omräkning).
 */
function realpristext(spot, prisfaktor) {
  const tal3 = (v) => v.toLocaleString('sv-SE', { minimumFractionDigits: 0, maximumFractionDigits: 4 });
  if (!Number.isFinite(spot) || !Number.isFinite(prisfaktor)) return '–';
  return tal3(spot) + ' kr/kWh × ' + tal3(prisfaktor) + ' = ' + tal3(spot * prisfaktor) + ' kr/kWh';
}

function visaRealiseratPris(spot, prisfaktor) {
  const e = document.getElementById('realpris-visning');
  if (e) e.textContent = realpristext(spot, prisfaktor);
}

/**
 * Versionsraden längst ned på sidan ("Version 1.23 · 2026-11-23 · Kent Lundgren"). Varje kalkyl har konstanterna VERSION och
 * VERSIONSDATUM överst i sin egen fil och anropar visaVersionsrad(VERSION, VERSIONSDATUM) vid sidstart. Sidan har elementen
 * versionsrad-nr och versionsrad-datum i sidfoten. Båda höjs i samma ändring som innehållet (test_kalkylkarna.js kontrollerar att de finns).
 */
function visaVersionsrad(version, datum) {
  const nr = document.getElementById('versionsrad-nr');
  const dat = document.getElementById('versionsrad-datum');
  if (nr) nr.textContent = version;
  if (dat) dat.textContent = datum;
}

/**
 * Storleksordningen på närboendeersättningen i öre per kWh och som andel av intäkten och överskottet. Taket (högst 2 % av intäkten,
 * 14 § intäktsdelningslagen (2026:1113)) räknas på intäkten, alltså på realiserat pris. Resultatobjektet ska ha nar { cap, fore, utbetalt,
 * snitt, antal, taketNas }, intaktAr1, overskott, produktionMWh_ar1 och realPris_ar1 (kr/kWh). Returnerar null om produktionen saknas.
 */
function narboendeStorleksordning(r) {
  const n = r && r.nar;
  const kWh = r ? r.produktionMWh_ar1 * 1000 : 0;
  if (!n || !(kWh > 0) || !(r.intaktAr1 > 0)) return null;
  const ore = (kr) => (Number.isFinite(kr) ? kr / kWh * 100 : NaN);
  return {
    realOre: r.realPris_ar1 * 100,
    takProcent: Number.isFinite(n.cap) ? n.cap / r.intaktAr1 * 100 : NaN,
    takOre: ore(n.cap),
    foreOre: ore(n.fore),
    utbetaltOre: ore(n.utbetalt),
    andelIntakt: n.utbetalt / r.intaktAr1 * 100,
    andelOverskott: r.overskott > 0 ? n.utbetalt / r.overskott * 100 : NaN,
    snitt: n.snitt,
    antal: n.antal,
    taketNas: !!n.taketNas
  };
}

/** Taket (procent av intäkten) i öre per kWh vid ett realiserat pris i öre per kWh. 2 % av 50 öre/kWh är 1 öre/kWh. */
function takOrePerKWh(realOre, takProcent) {
  return realOre * takProcent / 100;
}

/** Realiserade priser (öre/kWh) som visas i tabellen över taket vid olika priser. */
const TAK_PRISER_ORE = [30, 40, 50, 60, 75, 100];

/** Raden som markeras i tabellen över taket (2 % av 50 öre/kWh är 1 öre/kWh) och förklaringen vid hovring. */
const TAK_MARKERAD_ORE = 50;
const TAK_MARKERAD_FORKLARING = 'Det poängrika: 2 % av 50 öre/kWh är 1 öre/kWh. Taket följer det realiserade priset, så ett lägre pris ger ett lägre tak (vid 37,5 öre/kWh blir det 0,75 öre/kWh). ' +
  'Ungefär 1 öre/kWh är den storleksordning som BO (2026) uppskattar i en tråd på X, med ett capture price (realiserat pris) på 50 öre/kWh, och frågar om det räcker. ' +
  'Ersättningen är högst så mycket, och betalas fullt ut bara om tillräckligt många bostäder ligger nära verken (Tabell 8).';

/** Skriver sektionen Storleksordning (Tabell 8 och 9), om sidan har den. */
function skrivNarboendeStorleksordning(r) {
  const s = narboendeStorleksordning(r);
  const satt = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
  if (!document.getElementById('so-real')) return;
  const ok = (v, dec, suffix) => (Number.isFinite(v) ? fmt(v, dec, suffix) : '–');
  if (!s) { ['so-real', 'so-tak', 'so-fore', 'so-utbet', 'so-andel', 'so-overskott', 'so-snitt', 'so-nas'].forEach(id => satt(id, '–')); return; }
  satt('so-real', ok(s.realOre, 1, ' öre/kWh'));
  satt('so-tak', ok(s.takOre, 2, ' öre/kWh'));
  satt('so-tak-etikett', Number.isFinite(s.takProcent) ? 'Taket (' + fmt(s.takProcent, 1) + ' % av intäkten)' : 'Taket');
  satt('so-fore', ok(s.foreOre, 2, ' öre/kWh'));
  satt('so-utbet', ok(s.utbetaltOre, 2, ' öre/kWh'));
  satt('so-andel', ok(s.andelIntakt, 1, ' %'));
  satt('so-overskott', ok(s.andelOverskott, 1, ' %'));
  satt('so-snitt', ok(s.snitt, 0, ' kr/år') + ' (' + fmt(s.antal, 0) + ' bostäder)');
  satt('so-nas', s.taketNas ? 'Ja: summan före tak är större än taket, så alla ersättningar sätts ned i proportion.' : 'Nej: summan före tak ryms under taket.');
  const kropp = document.getElementById('so-pris-kropp');
  if (kropp && Number.isFinite(s.takProcent)) {
    kropp.innerHTML = '';
    TAK_PRISER_ORE.forEach(p => {
      const tr = document.createElement('tr');
      [fmt(p, 0, ' öre/kWh'), fmt(takOrePerKWh(p, s.takProcent), 2, ' öre/kWh')].forEach((t, i) => {
        const td = document.createElement('td'); td.textContent = t; if (i) td.className = 'tal'; tr.appendChild(td);
      });
      if (p === TAK_MARKERAD_ORE) {
        tr.className = 'rak-markerad';
        tr.tabIndex = 0;
        tr.setAttribute('data-hjalp-rad', TAK_MARKERAD_FORKLARING);
        const q = document.createElement('span');
        q.className = 'hjalp'; q.tabIndex = 0; q.textContent = '?'; q.setAttribute('data-hjalp', TAK_MARKERAD_FORKLARING);
        tr.cells[0].appendChild(document.createTextNode(' '));
        tr.cells[0].appendChild(q);
      }
      kropp.appendChild(tr);
    });
  }
}

/**
 * Texten för totala effekten: antal verk × effekt per verk = total effekt, till exempel "20 × 6,6 MW = 132 MW".
 * Visas i elementet total-effekt-visning och uppdateras vid varje omräkning (skrivUt anropar visaTotalEffekt).
 */
function totalEffektText(effekt, antalverk) {
  const t = (v) => v.toLocaleString('sv-SE', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  if (!Number.isFinite(effekt) || !Number.isFinite(antalverk)) return '–';
  return t(antalverk) + ' × ' + t(effekt) + ' MW = ' + t(antalverk * effekt) + ' MW';
}

function visaTotalEffekt(effekt, antalverk) {
  const e = document.getElementById('total-effekt-visning');
  if (e) e.textContent = totalEffektText(effekt, antalverk);
}

/**
 * Riktvärde för kapacitetsfaktorn i nya projekt: medelvärdet av medianen och det effektviktade medelvärdet för kandidaterna utan avvikare
 * i projektkandidater/kandidater.md (beräknad produktion i Vindbrukskollen). Värdena ska vara desamma som i projektkandidater/riktvarden.json,
 * som skriptet hamta_vindbrukskollen.py skriver. test_kalkylkarna.js kontrollerar det, och en ny körning av skriptet kräver att värdena här uppdateras.
 * Förvalen i kalkylerna ändras inte av riktvärdet: det visas bara som en orientering under fältet Kapacitetsfaktor.
 */
const KAPACITETSFAKTOR_RIKTVARDE = {
  procent: 37, fullasttimmar: 3241, lag: 33.9, hog: 38.1, antal: 22, hamtad: '2026-11-23',
  kalla: 'https://ext-webbgis.lansstyrelsen.se/vbk/',
  berakning: 'https://github.com/kentlundgren/Vindkraft/blob/main/projektkandidater/kandidater.md'
};

/** Kort jämförelse mellan kalkylens kapacitetsfaktor och riktvärdet, till exempel "Här: 41,2 %, 4,2 procentenheter över riktvärdet." */
function jamforMedRiktvarde(kapfaktor) {
  if (!Number.isFinite(kapfaktor) || kapfaktor <= 0) return '';
  const pp = kapfaktor * 100 - KAPACITETSFAKTOR_RIKTVARDE.procent;
  const eget = fmt(kapfaktor * 100, 1);
  if (Math.abs(pp) < 0.05) return 'Här: ' + eget + ' %, i nivå med riktvärdet.';
  return 'Här: ' + eget + ' %, ' + fmt(Math.abs(pp), 1) + ' procentenheter ' + (pp > 0 ? 'över' : 'under') + ' riktvärdet.';
}

/** Skriver blänkaren om riktvärdet i elementet kf-riktvarde, om det finns. */
function visaKapacitetsRiktvarde(kapfaktor) {
  const e = document.getElementById('kf-riktvarde');
  if (!e) return;
  const R = KAPACITETSFAKTOR_RIKTVARDE;
  const lank = (url, text) => { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = text; return a; };
  e.textContent = '';
  e.appendChild(document.createTextNode('Riktvärde för nya projekt: ' + R.procent + ' % = ' + fmt(R.fullasttimmar, 0) + ' fullasttimmar per år (spann cirka ' +
    Math.round(R.lag) + '–' + Math.round(R.hog) + ' %), räknat på beräknad produktion i ' + R.antal + ' projekt i '));
  e.appendChild(lank(R.kalla, 'Vindbrukskollen (Länsstyrelserna, 2026)'));
  e.appendChild(document.createTextNode(', sammanställda i '));
  // Bokstaven (2026, 2026b, 2026c) skiljer sig mellan sidorna eftersom Lundgren har olika många poster i sidans källförteckning.
  e.appendChild(lank(R.berakning, 'Lundgren (' + (e.getAttribute('data-berakning-ar') || '2026') + ')'));
  e.appendChild(document.createTextNode('. ' + jamforMedRiktvarde(kapfaktor)));
}

/**
 * Visar fullasttimmar (kapacitetsfaktor × 8 760 h) i elementet kf-timmar, om det finns. Kapacitetsfaktorn är det
 * som anges och räknas med. Timmarna är bara en omräkning, till exempel för jämförelse med en källa.
 */
function visaFullasttimmar(kapfaktor) {
  const e = document.getElementById('kf-timmar');
  if (e) e.textContent = '= ' + fmt(kapfaktor * 8760, 0, ' fullasttimmar per år (kapacitetsfaktor × 8 760 h)');
  visaKapacitetsRiktvarde(kapfaktor);
}

/**
 * Förklaring av hur arrendet räknas, med resultatets egna tal. Modellen är antingen procent av bruttointäkten eller kr per MW och år.
 * Resultatobjektet ska ha arrendeInfo { modell, procent, krmw }, arrendeAr1, intaktAr1, produktionMWh_ar1, realPris_ar1, antalverk och P_tot.
 */
function arrendeForklaring(r) {
  const a = r.arrendeInfo;
  if (!a) return '';
  if (a.modell === 'procent') {
    const perVerk = r.arrendeAr1 / Math.max(1, r.antalverk);
    return 'Arrendet är ' + fmt(a.procent * 100, 1) + ' % av bruttointäkten. Bruttointäkten år 1 är ' + fmt(r.intaktAr1, 0) + ' kr (' +
      fmt(r.produktionMWh_ar1, 0) + ' MWh × ' + fmt(r.realPris_ar1, 3) + ' kr/kWh), och ' + fmt(a.procent * 100, 1) + ' % av den är ' +
      fmt(r.arrendeAr1, 0) + ' kr per år' +
      (r.antalverk > 1 ? ', alltså ' + fmt(perVerk, 0) + ' kr per verk × ' + r.antalverk + ' verk' : '') +
      '. Arrendet följer intäkten: dubbelt så många verk ger dubbelt så stor intäkt och dubbelt så stort arrende.';
  }
  return 'Arrendet är ' + fmt(a.krmw, 0) + ' kr per MW och år × ' + fmt(r.P_tot, 1) + ' MW = ' + fmt(r.arrendeAr1, 0) + ' kr per år. Det beror på effekten och inte på intäkten.';
}

/** Skriver arrendeförklaringen i elementet mark-arrende-forklaring och tonar ned det arrendefält som inte används. */
function visaArrendeForklaring(r) {
  const e = document.getElementById('mark-arrende-forklaring');
  if (e) e.textContent = arrendeForklaring(r);
  const modell = r.arrendeInfo ? r.arrendeInfo.modell : '';
  [['arrendeprocent', 'procent'], ['arrendekrmw', 'krmw']].forEach(([id, m]) => {
    const f = document.getElementById(id), lab = f && f.closest ? f.closest('label') : null;
    if (lab) lab.classList.toggle('oanvand', modell !== '' && modell !== m);
  });
}

/** Nedmontering minus restvärde i slutet av livslängden, fördelad som ett lika stort belopp per år med kalkylräntan.
 *  Används bara i förklaringen: överskottet per år räknar inte med posterna. */
function nedmonteringArligt(nedmonteringTot, restvardeTot, r, n) {
  return n > 0 ? annuitet((nedmonteringTot - restvardeTot) / Math.pow(1 + r, n), r, n) : 0;
}

/** Texten om nedmonteringen vid överskottet per år. */
function nedmonteringNot(res) {
  const v = res.nedmArligt;
  let t = ' Överskottet per år räknar inte med nedmontering och restvärde i slutet av livslängden. De ingår i LCOE, nuvärde och internränta.';
  if (Number.isFinite(v) && Math.round(v) > 0) t += ' Fördelade på livslängden med kalkylräntan skulle de sänka överskottet med ' + fmt(v, 0) + ' kr per år.';
  if (Number.isFinite(v) && Math.round(v) < 0) t += ' Fördelade på livslängden med kalkylräntan skulle de höja överskottet med ' + fmt(-v, 0) + ' kr per år.';
  return t;
}

/**
 * Raderna i sammanställningen (jämförelsetabellen) som visar hur överskottet räknas fram, i samma ordning i alla kalkyler:
 * överskott före lokala poster (intäkt − drift − kapitalkostnad), därefter det som dras av (arrende, fastighetsskatt, bygdemedel och
 * ersättning till närboende), och till sist överskott efter lokala poster. NPV och IRR räknas efter de lokala posterna, och LCOE före dem.
 * Resultatobjektet ska ha overskott, intaktAr1, driftkostnadAr1, kapitalkostnad, arrendeAr1, fskattAr1, bygdeAr1, antalverk, nar,
 * narboendeAr1 (eller narboendeTotalAr1) och overskottNetto. `klass` markerar raden som en del av uträkningen (start, avdrag, summa)
 * och `forklara` ger texten i förklaringsrutan vid raden.
 */
const JAMFOR_OVERSKOTT = [
  { etikett: 'Överskott/år före lokala poster (kr)', klass: 'rak-start', dec: 0, hamta: r => r.overskott,
    forklara: r => 'Intäkt ' + fmt(r.intaktAr1, 0) + ' − drift ' + fmt(r.driftkostnadAr1, 0) + ' − kapitalkostnad ' + fmt(r.kapitalkostnad, 0) + ' kr per år. Därefter dras de lokala posterna av.' + nedmonteringNot(r) },
  { etikett: 'Dras av: arrende (kr/år)', klass: 'rak-avdrag', dec: 0, hamta: r => 0 - r.arrendeAr1,
    forklara: r => arrendeForklaring(r) },
  { etikett: 'Dras av: fastighetsskatt (kr/år)', klass: 'rak-avdrag', dec: 0, hamta: r => 0 - r.fskattAr1,
    forklara: r => r.fskattAr1 > 0
      ? 'Fastighetsskatt per verk år 1 × antal verk: ' + fmt(r.fskattAr1 / Math.max(1, r.antalverk), 0) + ' × ' + r.antalverk + ' = ' + fmt(r.fskattAr1, 0) + ' kr per år. Skatten går till staten.'
      : 'Fastighetsskatt saknar belopp (0 kr). Fyll i den i gruppen Kommun & samhälle.' },
  { etikett: 'Dras av: bygdemedel (kr/år)', klass: 'rak-avdrag', dec: 0, hamta: r => 0 - r.bygdeAr1,
    forklara: r => r.bygdeAr1 > 0
      ? 'Bygdemedel för hela parken: ' + fmt(r.bygdeAr1, 0) + ' kr per år. Frivilligt, och inte reglerat av intäktsdelningslagen.'
      : 'Bygdemedel saknar belopp (0 kr). Fyll i det i gruppen Kommun & samhälle.' },
  { etikett: 'Dras av: närboendeersättning (kr/år)', klass: 'rak-avdrag', dec: 0,
    hamta: r => 0 - (r.narboendeAr1 !== undefined ? r.narboendeAr1 : r.narboendeTotalAr1),
    forklara: r => r.nar && r.nar.metod === 'zoner'
      ? 'Ersättningen per zon summerar till ' + fmt(r.nar.fore, 0) + ' kr före tak. Taket är 2 % av intäkten, ' + fmt(r.nar.cap, 0) + ' kr, och utbetalt blir ' + fmt(r.nar.utbetalt, 0) + ' kr per år. Se tabellen över närboende i fliken Närboende.'
      : 'Ersättning till närboende enligt vald metod.' },
  { etikett: 'Överskott/år efter lokala poster (kr)', klass: 'rak-summa', dec: 0, hamta: r => r.overskottNetto,
    forklara: r => 'Överskott före lokala poster − arrende − fastighetsskatt − bygdemedel − närboendeersättning = ' + fmt(r.overskottNetto, 0) + ' kr per år.' + nedmonteringNot(r) }
];

/**
 * Förklaringarna till raderna om parken i sammanställningen (jämförelsetabellen), med uträkningen i aktuella tal. Delas av
 * alla kalkyler. Resultatobjektet ska ha underlag { indata, lcoe }, där indata är lasIndata() och lcoe resultatet ur
 * lcoeAvKassaflode(). Förklaringarna läser bara resultatet och räknar inte om något i kalkylen.
 */
const HELA_PARKEN = 'Gäller hela parken, som om all el säljs till det realiserade priset.';

function forklaringsTal() {
  const tal1 = (v, dec = 0) => fmt(v, dec).replace(/^-/, '−');
  return {
    tal: tal1,
    kr: (v) => tal1(v) + ' kr',
    mkr: (v) => tal1(v / 1e6, 1) + ' Mkr',
    ore: (krPerKWh) => tal1(krPerKWh * 100, 1),
    pct: (andel, dec = 1) => tal1(andel * 100, dec) + ' %',
    ranta: (andel) => tal1(andel * 100, Math.abs(andel * 1000 - Math.round(andel * 1000)) > 1e-9 ? 2 : 1) + ' %',   // 5,2 % men 12,15 %
    kvot: (v) => fmt(v, Math.abs(v * 100 - Math.round(v * 100)) > 1e-9 ? 4 : 2)     // två decimaler, fyra när det behövs
  };
}

const JAMFOR_FORKLARING = {
  produktion(r) {
    const f = forklaringsTal(), d = r.underlag.indata;
    const bortfall = r.nat && r.nat.bortfall > 0 ? ' × (1 − bortfall ' + f.pct(r.nat.bortfall) + ' från nätens systemkrav)' : '';
    return 'Effekt ' + f.tal(d.effekt * d.antalverk, 1) + ' MW × 8 760 timmar × kapacitetsfaktor ' + f.kvot(d.kapfaktor) + bortfall +
      ' = ' + f.tal(r.produktionMWh_ar1) + ' MWh år 1.\nSenare år minskar den med degraderingen, ' + f.pct(d.degradering) + ' per år.';
  },
  intakt(r) {
    const f = forklaringsTal(), d = r.underlag.indata;
    return 'Produktion ' + f.tal(r.produktionMWh_ar1 * 1000) + ' kWh × realiserat pris ' + f.kvot(r.realPris_ar1) + ' kr/kWh = ' + f.kr(r.intaktAr1) + ' år 1.\n' +
      'Realiserat pris = spotpris ' + fmt(d.elpris, 2) + ' × prisfaktor ' + fmt(d.prisfaktor, 2) + '.\n' + HELA_PARKEN;
  },
  investering(r) {
    const f = forklaringsTal(), d = r.underlag.indata;
    const grund = d.specinv * 1000 * d.effekt * d.antalverk;
    const tillagg = r.investering - grund;
    return 'Specifik investeringskostnad ' + f.tal(d.specinv) + ' kkr/MW × 1 000 × ' + f.tal(d.effekt * d.antalverk, 1) + ' MW = ' + f.kr(grund) + '.' +
      (tillagg > 0.5 ? '\nPlus nätens engångskostnad ' + f.kr(tillagg) + ' = ' + f.kr(r.investering) + '.' : '') +
      '\nBetalas vid start. Gäller hela parken.';
  },
  kapitalkostnad(r) {
    const f = forklaringsTal(), d = r.underlag.indata;
    return 'Annuiteten: lika stort belopp varje år som ger tillbaka investeringen ' + f.kr(r.investering) + ' och kalkylräntan ' + f.ranta(d.kalkylranta) +
      ' på det som återstår, i ' + d.livslangd + ' år: ' + f.kr(r.kapitalkostnad) + ' per år.\nVid 0 % ränta vore den ' + f.kr(r.investering / d.livslangd) +
      ' per år. Det är en räknad kostnad, inte en betalningsplan för ett lån.';
  },
  kostnadPerkWh(r) {
    const f = forklaringsTal();
    const kWh = r.produktionMWh_ar1 * 1000;
    return '(drift ' + f.kr(r.driftkostnadAr1) + ' + kapitalkostnad ' + f.kr(r.kapitalkostnad) + ') / ' + f.tal(kWh) + ' kWh = ' + fmt(r.kostnadPerkWh, 3) + ' kr, alltså ' +
      f.ore(r.kostnadPerkWh) + ' öre per kWh år 1: drift ' + f.ore(r.driftkostnadAr1 / kWh) + ' + kapital ' + f.ore(r.kapitalkostnad / kWh) + ' öre.\n' +
      'Ingår inte: arrende, fastighetsskatt, bygdemedel och närboendeersättning, och inte elköparens energiskatt, elnätsavgift och moms.\n' + HELA_PARKEN;
  },
  lcoe(r) {
    const f = forklaringsTal(), d = r.underlag.indata, l = r.underlag.lcoe;
    const e = l.disEnergi;
    const kostnad = l.disInvestering + l.disDrift + l.disNedmontering - l.disRestvarde;
    return 'LCOE är den jämna kostnaden per kWh över hela livslängden: nuvärdet av kostnaderna delat med nuvärdet av elen, båda med kalkylräntan ' + f.ranta(d.kalkylranta) + '.\n' +
      'Kostnader: investering ' + f.mkr(l.disInvestering) + ' + drift ' + f.mkr(l.disDrift) + ' + nedmontering ' + f.mkr(l.disNedmontering) + ' − restvärde ' + f.mkr(l.disRestvarde) + ' = ' + f.mkr(kostnad) + '.\n' +
      'El i nuvärde: ' + f.tal(e / 1000) + ' MWh. ' + f.mkr(kostnad) + ' / ' + f.tal(e / 1000) + ' MWh = ' + fmt(r.lcoe, 3) + ' kr/kWh.\n' +
      'I öre: investering ' + f.ore(l.disInvestering / e) + ' + drift ' + f.ore(l.disDrift / e) + ' + nedmontering minus restvärde ' + f.ore((l.disNedmontering - l.disRestvarde) / e) + ' = ' + f.ore(r.lcoe) + ' öre.\n' +
      'Kostnad per kWh år 1 är ' + f.ore(r.kostnadPerkWh) + ' öre. Skillnaden kommer av det som händer senare: degraderingen ' + f.pct(d.degradering) +
      ' per år (mindre el att dela på), nedmontering och restvärde, och driftkostnader som ändras.\n' +
      'Ingår inte: arrende, fastighetsskatt, bygdemedel och närboendeersättning.\n' + HELA_PARKEN;
  },
  npv(r) {
    const f = forklaringsTal(), d = r.underlag.indata;
    return 'Nuvärdet av parkens kassaflöden med kalkylräntan ' + f.ranta(d.kalkylranta) + ': investeringen vid start, −' + f.mkr(r.investering) + ', och sedan i ' + d.livslangd +
      ' år intäkt − drift − arrende − fastighetsskatt − bygdemedel − närboendeersättning (år 1: ' + f.mkr(r.cf[1]) + '). Sista året tillkommer nedmontering och restvärde.\n' +
      'Summan i nuvärde: ' + f.mkr(r.npvInvest) + '. Över 0 betyder att parken ger mer än kalkylräntan, 0 att den ger precis den och under 0 att den inte når den.\n' +
      'Före inkomstskatt. ' + HELA_PARKEN;
  },
  irr(r) {
    const f = forklaringsTal(), d = r.underlag.indata;
    return 'Internräntan är den ränta där nuvärdet av samma kassaflöden som i NPV blir 0. ' +
      (Number.isFinite(r.irrInvest)
        ? 'Här ' + f.pct(r.irrInvest) + ', ' + (r.irrInvest > d.kalkylranta ? 'över' : 'under') + ' kalkylräntan ' + f.ranta(d.kalkylranta) + ', så NPV är ' + (r.npvInvest > 0 ? 'positivt' : 'negativt') + '.'
        : 'Här går den inte att räkna ut (kassaflödena ger ingen ränta mellan −90 och 100 %).') +
      '\nDet finns ingen formel: räntan söks fram genom prövning.\nFöre inkomstskatt. ' + HELA_PARKEN;
  },
  narboendeSnitt(r) {
    const f = forklaringsTal(), n = r.nar;
    return n.antal > 0
      ? 'Utbetald närboendeersättning år 1, ' + f.kr(n.utbetalt) + ', delat på ' + f.tal(n.antal) + ' bostäder = ' + f.kr(n.snitt) + ' per bostad och år.' +
        (n.taketNas ? '\nTaket på 2 % av intäkten har nåtts, så beloppen är nedsatta.' : '') + '\nBostäder nära verket får mer än snittet. Se tabellen i fliken Närboende.'
      : 'Inga bostäder är angivna, så det finns inget snitt.';
  }
};

/**
 * Raderna om nätkostnad i sammanställningen (jämförelsetabellen). Värdena gäller det valda läget: ingen = 0, annars det som ingår i resultaten.
 * Radens förklaring visas både direkt (kort, under radens namn) och vid hovring över ? (utförlig). Resultatobjektet ska ha natlage och nat.
 */
function natLopandeNot(r) {
  if (!r.nat) return '';
  if (r.natlage === 'ingen') return 'Läge ingen: nätkostnaden räknas inte in och är 0.';
  const s = r.nat.lopandeOre.summa;
  if (s < 0) return 'Negativt tal = en ersättning (kredit) till parken, inte en kostnad. Förklaring vid ?.';
  if (s > 0) return 'Positivt tal = en kostnad för parken.';
  return '';
}

function natLopandeForklaring(r) {
  if (!r.nat) return '';
  const o = r.nat.lopandeOre;
  if (r.natlage === 'ingen') {
    return 'Läget är ingen: nätkostnaden ingår inte i resultaten och står därför som 0. Välj läge bas i gruppen Nät och systemkrav för att räkna in den.';
  }
  const fast = fmt(o.fastSumma, 2), en = fmt(o.energi, 2), sum = fmt(o.summa, 2);
  const delar = 'Summan är den fasta delen (fast årsavgift, effektavgift och avståndsavgift) ' + fast + ' öre/kWh plus energiavgiften ' + en + ' öre/kWh = ' + sum + ' öre/kWh. ';
  if (o.summa < 0) {
    return 'Negativ nätkostnad är en ersättning (kredit) som parken får, inte en kostnad. ' + delar +
      'Energiavgiften är negativ och större än den fasta delen. Så kan det bli: Vattenfall lämnar en negativ överföringsavgift för inmatning som minskar förlusterna i regionnätet (Vattenfall 2026, avsnitt 5.3), ' +
      'och Svenska kraftnät har i södra Sverige en negativ överföringsavgift för inmatning (−1,5 öre/kWh 2026), eftersom el som produceras nära förbrukningen minskar förlusterna i stamnätet. Kalkylen antar att båda gäller och läggs ihop. ' +
      'Ersättningen gäller bara om inmatningen faktiskt minskar förlusterna. Ökar den dem tar nätägaren i stället ut en avgift (avsnitt 5.4), och i norra Sverige är Svenska kraftnäts avgift positiv. ' +
      'Utan ersättningen vore nätkostnaden ' + fast + ' öre/kWh. Detta är bara de löpande avgifterna: anslutningsavgiften (ledning, station) och nya systemkrav saknar belopp och ingår inte, så den verkliga nätkostnaden är högre.';
  }
  if (o.summa > 0) {
    return 'Positiv nätkostnad: en kostnad för parken. ' + delar + 'Detta är bara de löpande avgifterna: anslutningsavgiften och nya systemkrav saknar belopp och ingår inte.';
  }
  return 'Nätkostnaden är 0 öre/kWh. ' + delar + 'Anslutningsavgiften och nya systemkrav saknar belopp och ingår inte.';
}

function natEngangForklaring(r) {
  if (!r.nat) return '';
  if (r.natlage === 'ingen') return 'Läget är ingen: engångskostnaden för nätet ingår inte och står som 0.';
  return 'Engångskostnad för nätet i kr per MW (till exempel ledning, station och förstärkning), enligt de fält som är ifyllda i gruppen Nät och systemkrav. Står den som 0 är inga belopp ifyllda: anslutningsavgiften bestäms av en förstudie hos nätägaren och är inte känd här.';
}

const JAMFOR_NAT = [
  { etikett: 'Nätkostnad, engång (kr/MW)', hamta: r => r.nat.engangPerMW.summa, dec: 0, suffix: '', forklara: natEngangForklaring },
  { etikett: 'Nätkostnad, löpande (öre/kWh)', hamta: r => r.nat.lopandeOre.summa, dec: 2, suffix: '', forklara: natLopandeForklaring, visa: natLopandeNot }
];

/**
 * Markerar en rad i sammanställningen som en del av uträkningen (klassen) och lägger en förklaringsruta vid radens namn.
 * @param {HTMLElement} tr      raden
 * @param {HTMLElement} tdNamn  cellen med radens namn
 * @param {object} nt           radens definition (klass, forklara)
 * @param {object} res          senaste resultatet, eller null
 */
function jamforRadExtras(tr, tdNamn, nt, res) {
  if (nt.klass) tr.className = nt.klass;
  if (nt.forklara && res) {
    const s = document.createElement('span');
    s.className = 'hjalp'; s.tabIndex = 0; s.textContent = '?';
    s.setAttribute('data-hjalp', nt.forklara(res));
    tdNamn.appendChild(document.createTextNode(' '));
    tdNamn.appendChild(s);
  }
  if (nt.visa && res) {
    const t = nt.visa(res);
    if (t) {
      const n = document.createElement('span');
      n.className = 'hint rad-not'; n.textContent = t;
      tdNamn.appendChild(n);
    }
  }
}

/* ============================================================================
   2. FINANSIELLA FUNKTIONER
   ============================================================================ */

/**
 * Annuitet – Kent Lundgrens ursprungliga logik för årlig kapitalkostnad.
 * Formel:  kapitalkostnad = Investering × r / (1 − (1 + r)^(−n))
 * Detta fördelar investeringen jämnt över livslängden givet kalkylräntan.
 */
function annuitet(investering, r, n) {
  if (r === 0) return investering / n;               // specialfall: 0 % ränta
  return investering * r / (1 - Math.pow(1 + r, -n));
}

/**
 * Nettonuvärde (NPV) av en serie kassaflöden.
 * cashflows[0] är år 0 (diskonteras inte), cashflows[t] år t (diskonteras).
 * NPV = Σ  CF_t / (1 + r)^t
 */
function npv(r, cashflows) {
  let summa = 0;
  for (let t = 0; t < cashflows.length; t++) {
    summa += cashflows[t] / Math.pow(1 + r, t);
  }
  return summa;
}

/**
 * Internränta (IRR) – den ränta där NPV = 0.
 * Löses numeriskt med bisektion (robust och enkelt) mellan −90 % och +100 %.
 * Returnerar NaN om ingen teckenväxling hittas (t.ex. om projektet aldrig går
 * med vinst).
 */
function irr(cashflows) {
  const f = (r) => npv(r, cashflows);
  let lo = -0.9, hi = 1.0;
  let flo = f(lo), fhi = f(hi);
  // Om båda ändpunkterna har samma tecken finns ingen rot i intervallet.
  if (flo * fhi > 0) return NaN;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const fmid = f(mid);
    if (Math.abs(fmid) < 1e-6) return mid;           // tillräckligt nära noll
    if (flo * fmid < 0) { hi = mid; fhi = fmid; }
    else { lo = mid; flo = fmid; }
  }
  return (lo + hi) / 2;
}

/**
 * Enkel payback (återbetalningstid) på nominella (ej diskonterade) kassaflöden.
 * Går igenom kumulativt kassaflöde och interpolerar inom det år då summan
 * passerar noll. Returnerar null om investeringen aldrig betalar tillbaka sig.
 */
function payback(cashflows) {
  let kum = 0;
  for (let t = 0; t < cashflows.length; t++) {
    const foreg = kum;
    kum += cashflows[t];
    if (kum >= 0 && t > 0) {
      // Linjär interpolation inom år t för en mjukare siffra.
      const andel = foreg < 0 ? (-foreg / (kum - foreg)) : 0;
      return (t - 1) + andel;
    }
  }
  return null;
}

/**
 * LCOE (Levelized Cost of Energy):
 *   LCOE = ( Investering + Σ drift_t/(1+r)^t + nedmontering/(1+r)^n − restvärde/(1+r)^n )
 *          / ( Σ energi_t(kWh)/(1+r)^t )
 * Både kostnader och energi diskonteras – standardmetod. Arrende, skatter,
 * bygdemedel och närboendeersättning ingår inte (de är fördelning, inte kostnad
 * för att producera). Returnerar också den diskonterade energin, som
 * natSammanfattning behöver.
 * @param {number}   investering  investeringsutgift (kr), inklusive nätens engångsdel om den läggs till
 * @param {number[]} driftAr      driftkostnad per år 1..n (kr)
 * @param {number[]} prodkWhAr    produktion per år 1..n (kWh)
 * @param {number}   r            kalkylränta
 * @param {number}   nedmonteringTot  kr, i slutet
 * @param {number}   restvardeTot     kr, i slutet
 */
function lcoeAvKassaflode(investering, driftAr, prodkWhAr, r, nedmonteringTot, restvardeTot) {
  const n = driftAr.length;
  let disKostnad = investering;
  let disDrift = 0;
  let disEnergi = 0;
  for (let t = 1; t <= n; t++) {
    disKostnad += driftAr[t - 1] / Math.pow(1 + r, t);
    disDrift += driftAr[t - 1] / Math.pow(1 + r, t);
    disEnergi += prodkWhAr[t - 1] / Math.pow(1 + r, t);
  }
  const disNedmontering = nedmonteringTot / Math.pow(1 + r, n);
  const disRestvarde = restvardeTot / Math.pow(1 + r, n);
  disKostnad += disNedmontering;
  disKostnad -= disRestvarde;
  // Delarna i nuvärde används av förklaringen till LCOE i sammanställningen.
  return { lcoe: disEnergi > 0 ? disKostnad / disEnergi : 0, disEnergi, disInvestering: investering, disDrift, disNedmontering, disRestvarde };
}

/* ============================================================================
   3. NÄTKOSTNADER OCH SYSTEMKRAV (investerarens kalkyl)
   Nätmodellen (NATKOSTNAD, natkostnader_berakning.js) är ren och delas av
   alla kalkyler. Här ligger det som kopplar den till en kalkyls investerare,
   så att varje kalkyl räknar nätets inverkan på samma sätt.
   ============================================================================ */

/** Rådata (textvärden) för nätkostnadsfälten. Tomt fält = "ej angivet". */
function radataNat() {
  const r = {};
  if (typeof NATKOSTNAD === 'undefined') return r;
  NATKOSTNAD.NAT_FALT.forEach(id => {
    const el = document.getElementById(id);
    r[id] = el ? el.value.trim() : '';
  });
  return r;
}

/** Läser nätkostnadsfälten ur formuläret. Tomt fält räknas som 0 (PRD_natkostnader.md). */
function lasNatIndata() {
  return {
    natlage:          text('natlage') || 'ingen',
    natengangingar:   text('natengangingar') || 'ja',   // ja = ingår i investeringsutgiften (antagande)
    natexempel:       text('natexempel'),
    natavstand:       tal('natavstand'),               // km
    natledning:       tal('natledning'),               // kkr/km
    natstation:       tal('natstation'),               // kkr
    natforstark:      tal('natforstark'),              // kkr
    natutredning:     tal('natutredning'),             // kkr, fast del
    natutredningpermw: tal('natutredningpermw'),       // kkr/MW
    natutredningtak:  tal('natutredningtak'),          // kkr, högst
    natengangschablon: tal('natengangschablon'),       // kkr/MW
    natfast:          tal('natfast'),                  // kr/år
    nateffekt:        tal('nateffekt'),                // kr/kW och år
    natavstavg:       tal('natavstavg'),               // kr/kW och km
    natavstavstand:   tal('natavstavstand'),           // km
    natenergi:        tal('natenergi'),                // öre/kWh (negativt = ersättning)
    natforandring:    tal('natforandring'),            // %/år
    natsyseng:        tal('natsyseng'),                // kkr/MW
    natsyslop:        tal('natsyslop'),                // kr/MW och år
    natsysbortfall:   tal('natsysbortfall'),           // %
    natfaktorlag:     tal('natfaktorlag'),             // gånger
    natfaktorhog:     tal('natfaktorhog'),             // gånger
    natTomma:         (typeof NATKOSTNAD !== 'undefined') ? NATKOSTNAD.tommaFalt(radataNat()) : {}
  };
}

/**
 * Nätens inverkan i det valda läget (ingen = 0 överallt) och för panelen
 * "Nätkostnader i siffror", som räknas på läget bas när läget är ingen så att
 * storleken syns utan att resultaten påverkas.
 * @param {object} d         indata med nat*-fält och natlage
 * @param {number} P_tot     parkens effekt (MW)
 * @param {number} bruttoKWh produktion år 1 före bortfall från systemkrav (kWh)
 * @returns {{nat: object, natPanel: object}}
 */
function natPaverkan(d, P_tot, bruttoKWh) {
  // I webbläsaren är nätmodulen global (NATKOSTNAD). I Node läses den med require.
  const NAT = (typeof NATKOSTNAD !== 'undefined') ? NATKOSTNAD : require('./natkostnader_berakning.js');
  const nat = NAT.beraknaNat(d, NAT.faktorForLage(d.natlage, d), P_tot, bruttoKWh);
  const natPanel = (d.natlage === 'ingen') ? NAT.beraknaNat(d, 1, P_tot, bruttoKWh) : nat;
  return { nat, natPanel };
}

/**
 * Engångskostnaden läggs till investeringsutgiften bara när fältet natengangingar är "nej".
 * Förvalt (ja): engångskostnaderna antas ingå i investeringsutgiften.
 */
function natEngangTillaggAv(d, nat) {
  return (d.natengangingar === 'nej') ? nat.natEngang : 0;
}

/**
 * Nätkostnad per kWh över livslängden och dess andel av LCOE, nätens
 * löpande kostnad i kronor (nuvärde) och diagrammets nätpost.
 * @param {object} p  { nat, natPanel, natEngangTillagg, investeringGrund, investering, prodkWhAr, r, n, lcoe, disEnergi }
 */
function natSammanfattning(p) {
  const { nat, natPanel, natEngangTillagg, investeringGrund, investering, prodkWhAr, r, n, lcoe, disEnergi } = p;
  // Diskonterad engångs- och löpande nätkostnad delat med diskonterad energi.
  let disNat = natEngangTillagg;
  for (let t = 1; t <= n; t++) {
    disNat += nat.lopandeAr(t, prodkWhAr[t - 1]) / Math.pow(1 + r, t);
  }
  // Panelens löpande nätkostnad i kronor över livslängden (nuvärde), även i läget ingen.
  let natLivsKr = 0;
  for (let t = 1; t <= n; t++) {
    natLivsKr += natPanel.lopandeAr(t, prodkWhAr[t - 1]) / Math.pow(1 + r, t);
  }
  const natPerkWhLivs = disEnergi > 0 ? disNat / disEnergi : NaN;
  const natAndelLcoe = (lcoe > 0 && natPerkWhLivs === natPerkWhLivs) ? natPerkWhLivs / lcoe : NaN;
  // Diagrammets nätpost: löpande nätkostnad år 1 + annuiteten på engångsdelen.
  const kapitalkostnadGrund = annuitet(investeringGrund, r, n);
  const natChart = nat.lopandeAr1 + (annuitet(investering, r, n) - kapitalkostnadGrund);
  return { natPerkWhLivs, natAndelLcoe, natLivsKr, natChart, kapitalkostnadGrund };
}

/* ============================================================================
   4. NÄRBOENDEERSÄTTNING (vindkraftsersättning)
   Lagtext: SFS 2026:1113, 11–14 §§ (https://data.riksdagen.se/dokument/sfs-2026-1113.html).
     11 §  Verkets intäkt = anläggningens intäkt / antal verk. Intäkten är marknadsvärdet av elen
           (produktion × dagen-före-pris per timme), alltså spotpris viktat med produktionen.
     12 §  Andelen av ETT VERKS intäkt beror på avståndet: 2,5 / 2,0 / 1,5 / 1,0 / 0,5 promille
           vid högst 5, 5–6, 6–7, 7–8 och 8–9 gånger verkets höjd.
     13 §  Om flera verk ligger inom avstånden räknas de två som ger mest.
     14 §  Högst 2 % av anläggningens intäkter. Överskjutande del sätts ned i proportion.
   ============================================================================ */

/** Metoden som används av alla kalkyler. 'zoner' (lagen) eller 'schablon' (inaktiv, äldre förenkling). */
const NARBOENDE_METOD = 'zoner';

/** De fem avståndszonerna (12 §). `till` i antal verkshöjder. Andelen är promille av ETT VERKS intäkt. */
const NARBOENDE_ZONER = [
  { fran: 0, till: 5, promille: 2.5 },
  { fran: 5, till: 6, promille: 2.0 },
  { fran: 6, till: 7, promille: 1.5 },
  { fran: 7, till: 8, promille: 1.0 },
  { fran: 8, till: 9, promille: 0.5 }
];

/** Läser närboendefälten ur formuläret. Fält som saknas i en kalkyl räknas som 0. */
function lasNarboendeIndata() {
  return {
    // Zonmetoden (aktiv)
    bost:          [1, 2, 3, 4, 5].map(i => Math.max(0, Math.round(tal('bost' + i)))),
    verkperbostad: Math.min(2, Math.max(1, Math.round(tal('verkperbostad')))),
    tak:           tal('tak') / 100,                    // % av parkens intäkt → andel
    // Schablonmetoden (inaktiv): fälten finns inte i formulären just nu
    avstand:       tal('avstand'),                     // m
    verkinom5:     Math.max(0, Math.round(tal('verkinom5'))),
    antalbostader: Math.max(0, Math.round(tal('antalbostader'))),
    maxpromille:   tal('maxpromille') / 1000           // ‰ → andel
  };
}

/**
 * Zonmetoden (aktiv). Närboendeersättning ett givet år.
 * @param {number} verkIntakt  ett verks intäkt (kr/år) = parkens intäkt / antal verk (11 §)
 * @param {number} parkIntakt  parkens intäkt (kr/år)
 * @param {object} d           indata: bost[5], verkperbostad (1–2), tak (andel), antalverk
 */
function beraknaNarboendeZoner(verkIntakt, parkIntakt, d) {
  // 13 §: högst två verk, och aldrig fler verk än parken har.
  const verkPerBostad = Math.min(d.verkperbostad, Math.max(1, d.antalverk || 1));
  const perBostadFore = NARBOENDE_ZONER.map(z => (z.promille / 1000) * verkIntakt * verkPerBostad);
  const zonFore = perBostadFore.map((v, i) => v * d.bost[i]);
  const fore = zonFore.reduce((a, b) => a + b, 0);
  const cap = d.tak * parkIntakt;
  const utbetalt = Math.min(fore, cap);
  const skal = fore > cap && fore > 0 ? cap / fore : 1;
  const perBostadEfter = perBostadFore.map(v => v * skal);
  const zonEfter = zonFore.map(v => v * skal);
  const antal = d.bost.reduce((a, b) => a + b, 0);
  return {
    metod: 'zoner',
    perBostadFore, perBostadEfter, zonFore, zonEfter,
    bostPerZon: d.bost.slice(), verkPerBostad, verkIntakt,
    fore, cap, utbetalt, skal, antal,
    taketNas: fore > cap,
    snitt: antal > 0 ? utbetalt / antal : 0
  };
}

/**
 * Schablonmetoden (INAKTIV, äldre förenkling): ett avstånd, linjärt avtagande mellan 5 och 9 verkshöjder,
 * maxpromille × distansfaktor × (verkets intäkt × antal verk inom fem verkshöjder) per bostad.
 * Kvar så att metoden kan väljas igen genom NARBOENDE_METOD = 'schablon'. Kräver fälten avstand, verkshojd,
 * verkinom5, antalbostader och maxpromille. Inget tak tillämpas (som i den ursprungliga schablonen).
 */
function beraknaNarboendeSchablon(verkIntakt, parkIntakt, d) {
  const femhojder = 5 * d.verkshojd;
  const niohojder = 9 * d.verkshojd;
  let distansfaktor;
  if (d.avstand > niohojder) distansfaktor = 0;
  else if (d.avstand <= femhojder) distansfaktor = 1;
  else distansfaktor = (niohojder - d.avstand) / (niohojder - femhojder);
  const enskild = d.maxpromille * distansfaktor * (verkIntakt * d.verkinom5);
  const utbetalt = enskild * d.antalbostader;
  return {
    metod: 'schablon',
    perBostadFore: [enskild], perBostadEfter: [enskild], zonFore: [utbetalt], zonEfter: [utbetalt],
    bostPerZon: [d.antalbostader],
    fore: utbetalt, cap: Infinity, utbetalt, skal: 1, antal: d.antalbostader,
    taketNas: false,
    snitt: d.antalbostader > 0 ? utbetalt / d.antalbostader : 0,
    femhojder, niohojder, distansfaktor, inomZon: d.avstand <= niohojder
  };
}

/** Närboendeersättning ett givet år, med den aktiva metoden (NARBOENDE_METOD). */
function beraknaNarboende(verkIntakt, parkIntakt, d) {
  return NARBOENDE_METOD === 'schablon'
    ? beraknaNarboendeSchablon(verkIntakt, parkIntakt, d)
    : beraknaNarboendeZoner(verkIntakt, parkIntakt, d);
}

/** Zonens avstånd i meter, t.ex. "0–1 350 m", för en verkshöjd H (m). */
function zonEtikett(z, H) {
  const fran = z.fran === 0 ? '0' : fmt(z.fran * H, 0);
  return fran + '–' + fmt(z.till * H, 0) + ' m';
}

/** Fyller en tabellkropp (tbody) med närboendeersättning per zon. Delas av alla kalkyler med närboende. */
function ritaNarboendeZonTabell(kroppId, nar, H) {
  const k = document.getElementById(kroppId);
  if (!k || nar.metod !== 'zoner') return;
  skrivZonHjalp(nar, H);
  k.innerHTML = '';
  const rad = (celler, klass) => {
    const tr = document.createElement('tr');
    if (klass) tr.className = klass;
    celler.forEach((c, i) => {
      const td = document.createElement(i === 0 ? 'th' : 'td');
      if (i === 0) td.scope = 'row';
      td.textContent = c.t;
      if (c.k) td.className = c.k;
      tr.appendChild(td);
    });
    k.appendChild(tr);
  };
  NARBOENDE_ZONER.forEach((z, i) => {
    rad([
      { t: 'Zon ' + (i + 1) },
      { t: zonEtikett(z, H) + (z.fran === 0 ? ' (inom ' + z.till + ' verkshöjder)' : ' (' + z.fran + '–' + z.till + ' verkshöjder)') },
      { t: fmt(z.promille, 1) + ' ‰', k: 'tal' },
      { t: fmt(nar.bostPerZon[i], 0), k: 'tal' },
      { t: fmt(nar.perBostadFore[i], 0), k: 'tal' },
      { t: fmt(nar.perBostadEfter[i], 0), k: 'tal' },
      { t: fmt(nar.zonEfter[i], 0), k: 'tal' }
    ]);
  });
  rad([{ t: 'Summa' }, { t: '' }, { t: '' }, { t: fmt(nar.antal, 0), k: 'tal' }, { t: '' }, { t: '' }, { t: fmt(nar.utbetalt, 0), k: 'tal' }], 'summa');
}

/**
 * Hur många bostäder som kan få ersättning innan taket (2 %, 14 §) nås, med samma fördelning på zoner som angetts.
 * Fördelningen skalas upp eller ned tills summan före tak är lika med taket. Returnerar null utan bostäder eller utan zonmetod.
 * @param {object} nar        resultat från beraknaNarboendeZoner
 * @param {number} antalverk  antal verk i parken
 */
function narboendeTakniva(nar, antalverk) {
  if (nar.metod !== 'zoner' || !(nar.fore > 0) || !(nar.antal > 0)) return null;
  const bostader = nar.antal * nar.cap / nar.fore;
  return { bostader, perVerk: bostader / Math.max(1, antalverk), nasRedan: nar.taketNas };
}

/**
 * Hur många bostäder till som får full ersättning innan taket (2 %, 14 §) nås.
 * Taket är cap kr per år. De bostäder som redan är angivna får fore kr före tak. Det som är kvar under taket är cap − fore.
 * En extra bostad i zon i kostar perBostadFore[i] kr per år, så antalet extra bostäder är kvarvarande belopp delat på det,
 * avrundat nedåt. Tre fall räknas: alla extra bostäder i en viss zon, extra bostäder jämnt fördelade (lika många i varje zon)
 * och extra bostäder med samma fördelning som de angivna.
 * @param {object} nar  resultat från beraknaNarboendeZoner
 */
function narboendeExtra(nar) {
  if (nar.metod !== 'zoner') return null;
  const kvar = nar.cap - nar.fore;
  const golv = (x) => Math.floor(x + 1e-9);
  const rader = nar.perBostadFore.map((p, i) => ({ zon: i + 1, perBostad: p, extra: kvar > 0 && p > 0 ? golv(kvar / p) : 0 }));
  const summa = nar.perBostadFore.reduce((a, b) => a + b, 0);
  const omgangar = kvar > 0 && summa > 0 ? golv(kvar / summa) : 0;
  const samma = nar.antal > 0 && nar.fore > 0 ? Math.max(0, golv(nar.antal * nar.cap / nar.fore - nar.antal)) : null;
  return { kvar: Math.max(0, kvar), taketNasRedan: kvar <= 0, cap: nar.cap, fore: nar.fore, rader,
           jamnt: { omgangar, extra: omgangar * NARBOENDE_ZONER.length, perOmgang: summa }, sammaFordelning: samma };
}

/** Förklaringstext för en zon: vad en bostad i zonen får per år och hur det räknas. */
function zonHjalpText(nar, i, H) {
  if (nar.metod !== 'zoner') return '';
  const z = NARBOENDE_ZONER[i];
  let t = 'Zon ' + (i + 1) + ' (' + z.fran + '–' + z.till + ' verkshöjder, ' + zonEtikett(z, H) + '): en bostad här får ' +
    fmt(nar.perBostadEfter[i], 0) + ' kr per år. Beräkning: ' + fmt(z.promille, 1) + ' ‰ av ett verks intäkt (' +
    fmt(nar.verkIntakt, 0) + ' kr per år) × ' + nar.verkPerBostad + ' verk.';
  if (nar.taketNas) t += ' Taket (2 %) har nåtts, så beloppet är sänkt från ' + fmt(nar.perBostadFore[i], 0) + ' kr.';
  return t;
}

/** Skriver förklaringen i elementen zon-hjalp-1..5 (attributet data-hjalp), så att den visas vid hovring, fokus och tryck. */
function skrivZonHjalp(nar, H) {
  for (let i = 0; i < NARBOENDE_ZONER.length; i++) {
    const e = document.getElementById('zon-hjalp-' + (i + 1));
    if (e) e.setAttribute('data-hjalp', zonHjalpText(nar, i, H) || 'Fyll i antal bostäder för att se.');
  }
}

/** Fyller tabellen med extra bostäder (kropp prefix-extra-kropp) och förklarande text (prefix-extra-text). */
function ritaNarboendeExtra(prefix, nar) {
  const kropp = document.getElementById(prefix + '-extra-kropp');
  const text = document.getElementById(prefix + '-extra-text');
  const x = narboendeExtra(nar);
  if (!kropp || !x) return;
  kropp.innerHTML = '';
  const rad = (a, b, c2, klass) => {
    const tr = document.createElement('tr');
    if (klass) tr.className = klass;
    [a, b, c2].forEach((v, i) => { const td = document.createElement(i === 0 ? 'th' : 'td'); if (i === 0) td.scope = 'row'; else td.className = 'tal'; td.textContent = v; tr.appendChild(td); });
    kropp.appendChild(tr);
  };
  x.rader.forEach(r => rad('Zon ' + r.zon, r.perBostad > 0 ? fmt(r.perBostad, 0) : '–', r.perBostad > 0 ? fmt(r.extra, 0) : '–'));
  rad('Jämnt fördelade, lika många i varje zon', x.jamnt.perOmgang > 0 ? fmt(x.jamnt.perOmgang, 0) + ' per omgång om fem' : '–', x.jamnt.perOmgang > 0 ? fmt(x.jamnt.extra, 0) : '–');
  rad('Med samma fördelning som du angett', '–', x.sammaFordelning === null ? '–' : fmt(x.sammaFordelning, 0), 'summa');
  if (text) {
    text.textContent = 'Så räknas det: taket är 2 % av parkens intäkt år 1, alltså ' + fmt(x.cap, 0, ' kr') + ' per år. De bostäder du angett får ' +
      fmt(x.fore, 0, ' kr') + ' före tak. ' +
      (x.taketNasRedan
        ? 'Taket nås redan, så fler bostäder får inte full ersättning: alla ersättningar sänks i proportion. '
        : 'Det som är kvar under taket är ' + fmt(x.kvar, 0, ' kr') + '. ') +
      'En extra bostad i en zon kostar den zonens belopp per år, så antalet extra bostäder är det som är kvar delat på beloppet, avrundat nedåt. ' +
      'Bostäder närmast verket kostar mest, så färre får plats där.';
  }
}

/**
 * Öppnar den resultatflik som innehåller ett element, om fliken är dold, och rullar dit. Länkar till en tabell eller rubrik
 * inne i en dold flik fungerar därför. Anropas en gång när sidan är byggd.
 */
function kopplaAnkareTillFlikar() {
  const oppna = (id) => {
    const el = document.getElementById(id);
    const panel = el && el.closest ? el.closest('.flik-panel') : null;
    if (!panel) return false;
    if (panel.hidden) {
      const knapp = document.querySelector('.flik-knapp[data-flik="' + panel.id.replace(/^panel-/, '') + '"]');
      if (knapp) knapp.click();
    }
    el.scrollIntoView();
    return true;
  };
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
    if (!a) return;
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    if (id && oppna(id)) { ev.preventDefault(); try { history.replaceState(null, '', '#' + id); } catch (e) { /* ingen länkuppdatering */ } }
  });
  if (location.hash.length > 1) oppna(decodeURIComponent(location.hash.slice(1)));
}

/** Sammanfattningsraderna under zontabellen. prefix = id-prefix, t.ex. 't2' ger t2-fore, t2-tak, t2-nas, t2-skal, t2-snitt. */
function skrivNarboendeSummering(prefix, nar, antalverk) {
  if (nar.metod !== 'zoner') return;
  const satt = (id, v) => { const e = document.getElementById(prefix + '-' + id); if (e) e.textContent = v; };
  satt('fore', fmt(nar.fore, 0, ' kr/år'));
  satt('tak', fmt(nar.cap, 0, ' kr/år'));
  satt('skal', nar.taketNas ? fmt(nar.skal * 100, 1, ' % av beloppet före tak') : '100 % (taket nås inte)');
  satt('snitt', fmt(nar.snitt, 0, ' kr/bostad och år'));
  satt('nas', nar.taketNas ? 'Ja, taket nås och alla ersättningar sätts ned i proportion' : 'Nej, summan ligger under taket');
  ritaNarboendeExtra(prefix, nar);
  const tn = narboendeTakniva(nar, antalverk);
  satt('takbost', tn
    ? 'Cirka ' + fmt(tn.bostader, 0) + ' bostäder (cirka ' + fmt(tn.perVerk, 1) + ' per verk) med fördelningen i tabellen. Du har angett ' + fmt(nar.antal, 0) + '.'
    : 'Fyll i bostäder för att se.');
}

/* ============================================================================
   5. PRIS: realiserat pris = spotpris × prisfaktor
   Prisfaktorn (0–1) är vindkraftens genomsnittliga intäktspris delat med genomsnittligt spotpris.
   Den kallas på engelska capture rate: EIFO (2026), "Emerging trends in renewable power market earnings:
   Analysis of capture rates in Western Europe", definierar capture price som vad producenterna tjänar och capture
   rate som den som andel av genomsnittligt marknadspris (https://eifo.dk/media/s1bjgkkq/capture-rate-analysis-marts-2026.pdf).
   Kaufmann & Westander (2026) kallar den viktning och talar om kannibalisering.
   1,0 betyder att elen säljs till genomsnittligt spotpris. Lagen (SFS 2026:1113, 11 §) räknar närboendeersättningen
   på marknadsvärdet av elen, alltså produktion × dagen-före-pris per timme, vilket är samma sak som spotpris × prisfaktor.
   ============================================================================ */

/** Realiserat pris (kr/kWh) år t, med elprisbana (andel per år) och prisfaktor. */
function realiseratPris(spotprisAr1, elprisforandring, prisfaktor, t) {
  return spotprisAr1 * Math.pow(1 + elprisforandring, t - 1) * prisfaktor;
}


/* ============================================================================
   6. KOMMUN OCH LOKALA POSTER: fastighetsskatt, bygdemedel och kommunstöd
   Tre poster som finns i de flesta vindkraftsprojekt, och som därför ska finnas i alla kalkyler:
     Fastighetsskatt  Kostnad för projektet, per verk och år. 0,5 % av taxeringsvärdet. Beloppet beror på verkets
                      storlek och elområde. Skatten är högre de första åren och sjunker när taxeringsvärdet skrivs ned
                      med verkets ålder (Kaufmann & Westander, 2026, bilaga 1, s. 17–18).
     Bygdemedel       Kostnad för projektet, kr per år för hela parken. Frivilligt: regleras inte av intäktsdelningslagen
                      (SFS 2026:1113), men betalas i de flesta projekt (Green Power Sweden, enligt anteckningarna 2026-11-19).
     Kommunstöd       Betalas av STATEN till kommunen, fördelat efter installerad effekt, och motsvarar fastighetsskatten.
                      Belastar inte projektet och dras därför inte från projektets resultat. Förordning är utlovad men inte
                      beslutad (anteckningarna 2026-11-19), och cirka 20 000 kr/MW anges av Kaufmann & Westander (2026, s. 7–9).
   Modellen: första åren (fskattaar) beloppet fskatt1, därefter ett jämnt belopp fskatt2 per år. Så får modellen samma
   form oavsett livslängd. Taxeringsvärdet skrivs ned med verkets ålder (Nvi-tabellen i Skatteverkets allmänna råd
   SKV A 2024:11), vilket gör skatten lägre efter de första åren. Kaufmann & Westander (2026) ger för ett verk på 6,6 MW
   i elområde 3 334 398 kr de första fyra åren och 6,64 Mkr över 30 år, alltså cirka 204 049 kr per år därefter.
   ============================================================================ */

/* ---------- Schablon för fastighetsskatt för vindkraftverk (Skatteverket AFT25) ----------
   Källa: Skatteverket (2024) SKV A 2024:11, Riktvärdeangivelser och grunderna för taxeringen och värdesättningen av
   elproduktionsenheter vid 2025 års allmänna fastighetstaxering (finns i repot: underlag/SKV_A_2024_11.pdf), avsnitt 2.1
   (riktvärde 8 600 kr/kW för vindkraftverk, mark och byggnad), 2.3.1 (elprisfaktorer) och 2.3.3 (fullasttimmar).
   Fördelningen 73,5 % byggnad och 1,5 % mark, avrundningen nedåt till hela miljoner och skattesatsen 0,5 % kommer ur
   Kaufmann & Westander (2026, bilaga 1, s. 17–18), vars exempel (6,6 MW, elområde 3, 3 609,85 fullasttimmar) ger 334 398 kr.
   Avrundningen nedåt är hämtad ur det exemplet. Den står inte i Skatteverkets text, och för små verk ger den en lägre siffra.
   Skatten första åren beräknas här. Åren därefter är skatten lägre eftersom taxeringsvärdet skrivs ned med verkets ålder (Nvi-tabellen,
   bilaga 2). Kvoten mot första årens belopp, cirka 0,61, är hämtad ur Kaufmann & Westanders totalsumma (6,64 Mkr över 30 år). */
const FSKATT_SCHABLON = {
  riktvarde: 8600,                 // kr per kW, nybyggt vindkraftverk, mark och byggnad
  byggandel: 0.735,                // andel av riktvärdet som avser byggnaden (verket)
  markandel: 0.015,                // markens värde som andel av riktvärdet
  skattesats: 0.005,               // 0,5 % av taxeringsvärdet
  elprisfaktor: { SE1: -0.160, SE2: -0.192, SE3: 0.190, SE4: 0.348 },   // justering av riktvärdet per elområde
  nedskrivningKvot: 204049 / 334398 // skatt åren därefter / skatt första åren
};

/** Justeringsfaktor för avvikande fullasttimmar per år (SKV A 2024:11, avsnitt 2.3.3). Faktorn adderas till 1. */
const FULLAST_JUSTERING = [
  [5601, 1.12], [5401, 1.04], [5201, 0.96], [5001, 0.88], [4801, 0.81], [4601, 0.73], [4401, 0.65], [4201, 0.58],
  [4001, 0.50], [3801, 0.42], [3601, 0.35], [3401, 0.27], [3201, 0.19], [3001, 0.12], [2801, 0.04], [2400, 0.00],
  [2200, -0.04], [2000, -0.12], [1800, -0.19], [1600, -0.27], [1400, -0.35], [1200, -0.42], [1000, -0.50], [800, -0.58], [0, -0.65]
];

function fullastJustering(timmar) {
  for (const [fran, j] of FULLAST_JUSTERING) if (timmar >= fran) return j;
  return FULLAST_JUSTERING[FULLAST_JUSTERING.length - 1][1];
}

/**
 * Schablon för fastighetsskatt per verk.
 * @param {number} kwPerVerk     installerad effekt per verk (kW)
 * @param {string} elomrade      'SE1'..'SE4'
 * @param {number} fullasttimmar årsproduktion / installerad effekt (kapacitetsfaktor × 8 760)
 * @returns {{fskatt1:number, fskatt2:number, taxeringsvarde:number, elprisfaktor:number, fullastfaktor:number}}
 */
function fastighetsskattSchablon(kwPerVerk, elomrade, fullasttimmar) {
  const S = FSKATT_SCHABLON;
  const ep = 1 + (S.elprisfaktor[elomrade] !== undefined ? S.elprisfaktor[elomrade] : S.elprisfaktor.SE3);
  const ff = 1 + fullastJustering(fullasttimmar);
  const grund = Math.floor(S.byggandel * S.riktvarde * kwPerVerk / 1e6) * 1e6;     // avrundat nedåt till hela miljoner
  const taxeringsvarde = grund * ep * ff + S.markandel * S.riktvarde * kwPerVerk * ep;
  const fskatt1 = S.skattesats * taxeringsvarde;
  return { fskatt1, fskatt2: fskatt1 * S.nedskrivningKvot, taxeringsvarde, elprisfaktor: ep, fullastfaktor: ff };
}

/* ============================================================================
   ELOMRÅDE, SCHABLONER OCH AVVIKELSER
   ----------------------------------------------------------------------------
   Alla kalkyler har fältet Elområde (SE1–SE4) i samma ordning (före Spotpris). Elområdet styr fyra saker och inget annat:
   när det väljs fylls Spotpris (ELOMRADE_PRIS), Prisfaktor (ELOMRADE_PRISFAKTOR) och Kalkylränta (KALKYLRANTA_STANDARD) i med områdets
   standardvärden (fyllElomradeStandard), och fastighetsskattens schablon (fastighetsskattSchablon) räknas med områdets elprisfaktor. Förklaringen vid rubriken (elomradeForklaring) bygger på
   samma konstanter, så att texten och räkningen alltid stämmer. Står ett värde på sidan som avviker från schablonen
   (till exempel Kaufmann & Westanders spotpris i Långhult) skriver schablonnotisen det under fältet, så att läsaren ser vad som är
   ett eget, aktuellt värde. Notisen räknas om vid varje ändring (kopplaElomradeOchSchablon).
   ============================================================================ */

/** Standardvärden per elområde. Fylls i Spotpris, Prisfaktor och Kalkylränta när området väljs (fyllElomradeStandard). */
const ELOMRADE_PRIS = { SE1: 0.30, SE2: 0.35, SE3: 0.55, SE4: 0.60 };            // schablonpris, kr/kWh
/* Prisfaktor (realiserat pris / spotpris) per område: ett antagande (0,75, 0,75, 0,85 och 0,90 för SE1–SE4; SE1 och SE2 är i praktiken samma marknad och har lika värde). Det stöds av att vindkraftens capture rate
   2021–2023 låg mellan 0,68 och 0,92 i områdena (egen beräkning av öppna timdata, inte publicerad), och KYOS (2025) och EIFO (2026) är försiktigare jämförelser:
   KYOS prognostiserar 0,68, 0,69, 0,77 och 0,66, och EIFO visar utfallet 0,50 i SE2 år 2025. Kaufmann & Westander (2026) använder 0,75 för Långhult (SE3). */
const ELOMRADE_PRISFAKTOR = { SE1: 0.75, SE2: 0.75, SE3: 0.85, SE4: 0.90 };
/** Real kalkylränta, lika i alla områden: medelvärdet för landbaserad vindkraft i Energiforsk (2021), s. 18. Ingen källa har olika ränta per område. */
const KALKYLRANTA_STANDARD = 0.052;

/** Förklaringen vid rubriken Elområde: vad uppgiften styr. */
function elomradeForklaring() {
  const lista = (o, f) => ['SE1', 'SE2', 'SE3', 'SE4'].map(x => x + ' ' + f(o[x])).join(', ');
  const fakt = ['SE1', 'SE2', 'SE3', 'SE4'].map(o => {
    const f = FSKATT_SCHABLON.elprisfaktor[o];
    return o + ' ' + (f > 0 ? '+' : '−') + fmt(Math.abs(f), 3);
  }).join(', ');
  return 'Elområdet (SE1–SE4) styr fyra saker och inget annat. ' +
    'När du väljer område, eller klickar på knappen Använd standardvärden, byts kalkylens värden mot områdets standard: Spotpris (kr/kWh: ' + lista(ELOMRADE_PRIS, v => fmt(v, 2)) + '), ' +
    'Prisfaktor (' + lista(ELOMRADE_PRISFAKTOR, v => fmt(v, 2)) + '), Kalkylränta (' + fmt(KALKYLRANTA_STANDARD * 100, 1) + ' % real, lika i alla områden) ' +
    'och rätt fastighetsskatt: schablonen för verkens effekt och fullasttimmar, räknad med områdets elprisfaktor (' + fakt + '). ' +
    'Du kan ändra värdena efteråt. Prisfaktorerna är antaganden, och källorna till övrigt finns i källförteckningen. ' +
    'Avviker ett värde på sidan från standarden står det under fältet: då är det ett eget, aktuellt värde för just den här kalkylen.';
}

/** Skriver förklaringen i elementet elomrade-hjalp (attributet data-f, som ritas vid hovring, fokus och tryck). */
function visaElomradeForklaring() {
  const e = document.getElementById('elomrade-hjalp');
  if (e) e.setAttribute('data-f', elomradeForklaring());
}

/**
 * Byter Spotpris, Prisfaktor, Kalkylränta och fastighetsskatt (år 1 och därefter) mot standardvärdena för valt elområde. Fastighetsskatten är
 * schablonen för verkets effekt och fullasttimmar. Anropas av kalkylens change-lyssnare innan den räknar om, både vid områdesbyte och
 * när knappen Använd standardvärden skickar change på elområdet.
 */
function fyllElomradeStandard() {
  const o = text('elomrade');
  if (ELOMRADE_PRIS[o] === undefined) return;
  const satt = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
  satt('elpris', ELOMRADE_PRIS[o]);
  satt('prisfaktor', ELOMRADE_PRISFAKTOR[o]);
  satt('kalkylranta', KALKYLRANTA_STANDARD);
  const sch = fastighetsskattSchablon(tal('effekt') * 1000, o, tal('kapfaktor') * 8760);
  satt('fskatt1', Math.round(sch.fskatt1));
  satt('fskatt2', Math.round(sch.fskatt2));
}

/**
 * Jämför ett värde med schablonen. Returnerar { tillstand, text }, där tillstand är 'schablon', 'avviker' eller 'saknas'.
 * @param {number} varde      fältets värde (NaN om tomt)
 * @param {number} schablon   schablonvärdet för valt område
 * @param {string} omrade     'SE1'..'SE4'
 * @param {number} dec        decimaler i texten
 * @param {string} enhet      enhet i texten
 * @param {boolean} nollSaknas  sant om 0 betyder att uppgift saknas (fastighetsskatt)
 * @param {number} tol        tolerans för att värdet räknas som schablonen
 */
function schablonnotis(varde, schablon, omrade, dec, enhet, nollSaknas, tol) {
  const sch = fmt(schablon, dec) + (enhet ? ' ' + enhet : '');
  if (!Number.isFinite(varde) || (nollSaknas && varde === 0)) {
    return { tillstand: 'saknas', text: 'Uppgift saknas. Schablonen för ' + omrade + ' är ' + sch + '.' };
  }
  if (Math.abs(varde - schablon) <= tol) return { tillstand: 'schablon', text: 'Schablonvärdet för ' + omrade + '.' };
  return { tillstand: 'avviker', text: 'Avviker från schablonen för ' + omrade + ' (' + sch + '): ett eget värde för den här kalkylen.' };
}

/** Skriver schablonnotiserna under Spotpris, Prisfaktor, Kalkylränta och Fastighetsskatt (element elpris-schablon, prisfaktor-schablon, kalkylranta-schablon, fskatt1-schablon, fskatt2-schablon). */
function uppdateraSchablonnotiser() {
  const o = text('elomrade');
  if (ELOMRADE_PRIS[o] === undefined) return;
  const kn = document.getElementById('elomrade-standard');
  if (kn) kn.textContent = 'Använd standardvärden för ' + o;
  const varde = (id) => { const e = document.getElementById(id); return e ? parseFloat(e.value) : NaN; };
  const satt = (id, n) => {
    const e = document.getElementById(id);
    if (!e) return;
    e.textContent = n.text;
    e.setAttribute('data-tillstand', n.tillstand);
  };
  satt('elpris-schablon', schablonnotis(varde('elpris'), ELOMRADE_PRIS[o], o, 2, 'kr/kWh', false, 0.005));
  satt('prisfaktor-schablon', schablonnotis(varde('prisfaktor'), ELOMRADE_PRISFAKTOR[o], o, 2, '', false, 0.005));
  satt('kalkylranta-schablon', schablonnotis(varde('kalkylranta'), KALKYLRANTA_STANDARD, o, 3, '', false, 0.0005));
  const sch = fastighetsskattSchablon(tal('effekt') * 1000, o, tal('kapfaktor') * 8760);
  satt('fskatt1-schablon', schablonnotis(varde('fskatt1'), sch.fskatt1, o, 0, 'kr per verk och år', true, 1));
  satt('fskatt2-schablon', schablonnotis(varde('fskatt2'), sch.fskatt2, o, 0, 'kr per verk och år', true, 1));
}

/** Kopplar förklaringen och notiserna. Anropas en gång vid sidstart, efter kalkylens egna lyssnare. */
function kopplaElomradeOchSchablon() {
  visaElomradeForklaring();
  // Knappen Använd standardvärden: samma väg som ett områdesbyte (change på elområdet), så att kalkylen räknar om och flyttar Senaste till Tidigare.
  const knapp = document.getElementById('elomrade-standard');
  const sel = document.getElementById('elomrade');
  if (knapp && sel) knapp.addEventListener('click', () => sel.dispatchEvent(new Event('change', { bubbles: true })));
  ['elomrade', 'elpris', 'prisfaktor', 'kalkylranta', 'effekt', 'kapfaktor', 'fskatt1', 'fskatt2'].forEach(id => {
    const e = document.getElementById(id);
    if (!e) return;
    e.addEventListener('input', uppdateraSchablonnotiser);
    e.addEventListener('change', () => setTimeout(uppdateraSchablonnotiser, 0));
  });
  uppdateraSchablonnotiser();
}

/** Förklaringar (abbr.fk) visas vid hovring och fokus (CSS ur data-f). Ett tryck på pekskärm ger fokus, och rutan visas. */
function kopplaForklaringar() {
  document.querySelectorAll('abbr.fk').forEach(el => {
    el.addEventListener('click', (e) => { e.preventDefault(); el.focus(); });
  });
}

/** Läser kommunposterna ur formuläret. Fält som saknas i en kalkyl räknas som 0. */
function lasKommunIndata() {
  return {
    fskatt1:    tal('fskatt1'),                          // kr per verk och år, första åren
    fskattaar:  Math.max(0, Math.round(tal('fskattaar'))), // antal år med den första nivån
    fskatt2:    tal('fskatt2'),                          // kr per verk och år, åren därefter
    bygdemedel: tal('bygdemedel'),                       // kr per år, hela parken
    kommunstod: tal('kommunstod')                        // kr per MW och år (staten betalar)
  };
}

/**
 * Fastighetsskatt för ett verk år t (kr): fskatt1 de första fskattaar åren, därefter fskatt2.
 * @param {number} t  år 1..n
 * @param {object} d  indata: fskatt1, fskattaar, fskatt2
 */
function fastighetsskattPerVerk(t, d) {
  return t <= d.fskattaar ? d.fskatt1 : d.fskatt2;
}

/**
 * Projektets kommunposter per år. Fastighetsskatt och bygdemedel är kostnader för projektet. Kommunstödet betalas av
 * staten och ingår inte i projektets resultat, men visas för kommunen.
 * @param {object} d      indata (kommunfälten, antalverk, livslangd)
 * @param {number} P_tot  parkens effekt (MW)
 */
function kommunPoster(d, P_tot) {
  const n = d.livslangd;
  const fskattAr = [];       // hela parken, kr/år
  const bygdeAr = [];
  for (let t = 1; t <= n; t++) {
    fskattAr.push(fastighetsskattPerVerk(t, d) * d.antalverk);
    bygdeAr.push(d.bygdemedel);
  }
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  return {
    fskattAr, bygdeAr,
    fskattAr1: fskattAr[0] || 0, bygdeAr1: bygdeAr[0] || 0,
    fskattTotal: sum(fskattAr), bygdeTotal: sum(bygdeAr),
    kommunstodAr1: d.kommunstod * P_tot,
    saknas: {
      fskatt: !(d.fskatt1 > 0) && !(d.fskatt2 > 0),
      bygde: !(d.bygdemedel > 0),
      kommunstod: !(d.kommunstod > 0)
    }
  };
}

/** Text om vilka kommunposter som saknar belopp, eller tom sträng. Visas så att en saknad post inte glöms bort. */
function kommunSaknasText(poster) {
  const s = poster.saknas, lista = [];
  if (s.fskatt) lista.push('fastighetsskatt');
  if (s.bygde) lista.push('bygdemedel');
  if (s.kommunstod) lista.push('kommunstöd');
  if (!lista.length) return '';
  const och = lista.length > 1 ? lista.slice(0, -1).join(', ') + ' och ' + lista[lista.length - 1] : lista[0];
  return 'Ingår inte: ' + och + ' saknar belopp (0 kr). ' +
    (s.fskatt || s.bygde ? 'Projektets kostnader är då lägre än i verkligheten. ' : '') +
    'Fyll i beloppen i gruppen Kommun & samhälle.';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    KARNA_VERSION, nedmonteringArligt, nedmonteringNot, JAMFOR_FORKLARING, HELA_PARKEN, INDATAGRUPPER, INDATAORDNING_ANLAGGNING, KAPACITETSFAKTOR_RIKTVARDE, jamforMedRiktvarde, visaKapacitetsRiktvarde, totalEffektText, visaVersionsrad, narboendeStorleksordning, takOrePerKWh, TAK_PRISER_ORE, TAK_MARKERAD_ORE, TAK_MARKERAD_FORKLARING, skrivNarboendeStorleksordning, JAMFOR_NAT, natLopandeForklaring, natLopandeNot, natEngangForklaring, JAMFOR_OVERSKOTT, arrendeForklaring, realpristext, fmt, annuitet, npv, irr, payback, lcoeAvKassaflode,
    natPaverkan, natEngangTillaggAv, natSammanfattning,
    lasKommunIndata, fastighetsskattPerVerk, kommunPoster, kommunSaknasText, narboendeTakniva, narboendeExtra, zonHjalpText,
    FSKATT_SCHABLON, fullastJustering, fastighetsskattSchablon,
    ELOMRADE_PRIS, ELOMRADE_PRISFAKTOR, KALKYLRANTA_STANDARD, elomradeForklaring, schablonnotis,
    NARBOENDE_METOD, NARBOENDE_ZONER, beraknaNarboende, beraknaNarboendeZoner, beraknaNarboendeSchablon, realiseratPris
  };
}
