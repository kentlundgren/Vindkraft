/* ============================================================================
   test_andelsagare.js
   Kör med:  node test_andelsagare.js
   Facit är PRD_andelsagande.md, tabell 31 (pris på andelsel), tabell 34
   (marknadsdelen) och tabell 35 (medlemmens avkastning).

   Testet läser de förvalda värdena ur vindkraftskalkyl_andelsagare.html och
   kör huvudkalkylens egna lasIndata(), fyllElomradeStandard() och
   beraknaAllt() ur berakningar.js, med en enkel ersättning för sidans fält.
   Därefter räknar beraknaAndelsagare(). Samma väg som i webbläsaren.

   Ett tal räknas som lika när det avrundat till tabellens decimaler stämmer
   (högst en halv enhet i sista siffran). Celler där PRD:n har räknat vidare på
   redan avrundade tal står uttryckligen i AVVIKELSER, med båda värdena och
   orsaken. Lägg inte till en cell där utan att ha rett ut orsaken.
   ============================================================================ */
'use strict';
const fs = require('fs');
const vm = require('vm');
const path = require('path');
process.chdir(__dirname);
const K = require('./kalkylkarna.js');
const A = require(path.join(__dirname, 'berakningar_andelsagare.js'));

let fel = 0, ok = 0;
function lika(namn, faktiskt, forvantat, tol) {
  const t = tol === undefined ? 1e-6 : tol;
  if (Number.isFinite(faktiskt) && Math.abs(faktiskt - forvantat) <= t + 1e-9) ok++;
  else { fel++; console.log('FEL  ' + namn + ': fick ' + faktiskt + ', väntade ' + forvantat); }
}
function sant(namn, villkor) { if (villkor) ok++; else { fel++; console.log('FEL  ' + namn); } }

/* ---------- Avvikelser mot PRD:ns tryckta tal ---------- */
const AVVIKELSER = {
  'T35 SE1 50/50 summa kr':    { prd: -158, kalkyl: -157.39, orsak: 'PRD summerar de avrundade raderna 65 och −223' },
  'T35 SE1 100/50 summa kr':   { prd: -38,  kalkyl: -37.50,  orsak: 'PRD summerar de avrundade raderna 65 och −103' },
  'T35 SE2 100/50 marknad kr': { prd: -66,  kalkyl: -66.50,  orsak: 'PRD drar av 148 kr för kapitalet, oavrundat 148,09 kr' },
  'T35 SE3 50/50 marknad kr':  { prd: 6,    kalkyl: 5.48,    orsak: 'PRD räknar på avrundade öretal (46,75 − 46,2)' },
  'T35 SE3 50/50 summa kr':    { prd: 366,  kalkyl: 365.31,  orsak: 'PRD summerar de avrundade raderna 360 och 6' },
  'T35 SE4 100/100 procent':   { prd: 11.3, kalkyl: 11.248,  orsak: 'PRD räknar på det avrundade öretalet 33,3 (33,3 × 1,25 × 10 / 3 700 = 11,25 %)' }
};
const anvanda = new Set();
function facit(namn, faktiskt, prd, decimaler) {
  const halv = 0.5 * Math.pow(10, -decimaler);
  const avv = AVVIKELSER[namn];
  if (!avv) return lika(namn + ' (PRD)', faktiskt, prd, halv);
  anvanda.add(namn);
  sant(namn + ': avvikelsen gäller PRD-talet ' + prd, avv.prd === prd);
  lika(namn + ' (kalkylens tal, ' + avv.orsak + ')', faktiskt, avv.kalkyl, 0.01);
  sant(namn + ': avvikelsen behövs fortfarande och är högst en enhet i sista siffran', Math.abs(faktiskt - prd) > halv && Math.abs(faktiskt - prd) < Math.pow(10, -decimaler));
}

/* ---------- En enkel ersättning för sidans fält ---------- */
function lasFalt(fil) {
  const html = fs.readFileSync(fil, 'utf8');
  const falt = {};
  for (const m of html.matchAll(/<input\b[^>]*>/g)) {
    const id = (m[0].match(/\bid="([^"]+)"/) || [])[1];
    if (id) falt[id] = { value: (m[0].match(/\bvalue="([^"]*)"/) || [, ''])[1], checked: /\schecked\b/.test(m[0]), type: (m[0].match(/\btype="([^"]+)"/) || [, 'text'])[1] };
  }
  for (const m of html.matchAll(/<select\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)) {
    const o = m[2].match(/<option value="([^"]*)"[^>]*\bselected\b/) || m[2].match(/<option value="([^"]*)"/);
    falt[m[1]] = { value: o ? o[1] : '' };
  }
  return { html, falt };
}
function motor(falt, berakningsfil) {
  const ctx = { console, document: { getElementById: (id) => falt[id] || null, addEventListener() {}, querySelectorAll: () => [] } };
  ctx.window = ctx;
  vm.createContext(ctx);
  ['kalkylkarna.js', 'natkostnader_exempel.js', 'natkostnader_berakning.js', berakningsfil || 'berakningar.js'].forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }));
  const kor = (kod) => vm.runInContext(kod, ctx);
  return {
    kor,
    sattIn(namn, v) { ctx[namn] = v; },
    standard(omrade) { falt.elomrade.value = omrade; kor('fyllElomradeStandard()'); },
    rakna(andring) {
      const d = Object.assign(kor('lasIndata()'), andring || {});
      ctx.__d = d;
      return { d, res: kor('beraknaAllt(__d)') };
    }
  };
}

const sida = lasFalt('vindkraftskalkyl_andelsagare.html');
/* PRD:ns tabeller 12, 31, 34, 35 och exemplen i 6.12 är räknade utan nätkostnad. Sidans förval är sedan B30 nätläget Bas
   (som prövas för sig längre ned), så facit räknas uttryckligen i läget Ingen. */
sida.falt.natlage.value = 'ingen';
const M = motor(sida.falt);
const varde = (id) => sida.falt[id] && sida.falt[id].value;

/* ---------- Förvalen på sidan ---------- */
sant('förval: 2 verk à 5 MW och 12 000 kkr/MW (120 Mkr)', varde('antalverk') === '2' && varde('effekt') === '5' && varde('specinv') === '12000');
sant('förval: m = 50 %, q = 50 %', varde('andel-m') === '50' && varde('andel-q') === '50');
sant('förval: medlemsdelens ränta 0 och marknadsdelens 0,052', varde('medlemsranta') === '0' && varde('kalkylranta') === '0.052');
sant('förval: SE4, spotpris 0,60, prisfaktor 0,90, kapacitetsfaktor 0,37, livslängd 25 år', varde('elomrade') === 'SE4' && +varde('elpris') === 0.6 && +varde('prisfaktor') === 0.9 && varde('kapfaktor') === '0.37' && varde('livslangd') === '25');
{
  const sch = K.fastighetsskattSchablon(5000, 'SE4', 0.37 * 8760);
  lika('förval: fastighetsskatt år 1 är schablonen för 5 MW i SE4', +varde('fskatt1'), sch.fskatt1, 1);
  lika('förval: fastighetsskatt därefter är schablonen', +varde('fskatt2'), sch.fskatt2, 1);
}

/* ---------- Tabell 31, 34 och 35 ---------- */
const OMRADEN = ['SE1', 'SE2', 'SE3', 'SE4'];
// Tabell 31, öre/kWh
const T31 = {
  drift: [12.3, 12.3, 12.3, 12.3], kapital: [14.8, 14.8, 14.8, 14.8], admin: [3.0, 3.0, 3.0, 3.0], nedm: [0.7, 0.7, 0.7, 0.7],
  fskatt: [1.0, 0.9, 1.4, 1.6], arrende: [0.8, 0.9, 1.6, 1.9], narboende: [0.2, 0.2, 0.4, 0.4], pris: [32.8, 32.9, 34.2, 34.7]
};
// Tabell 34
const T34 = {
  intakt: [22.5, 26.3, 46.8, 54.0], krav: [44.8, 44.9, 46.2, 46.7], diff: [-22.3, -18.6, 0.5, 7.3], mkr: [-3.6, -3.0, 0.1, 1.2],
  irr: [null, null, 5.4, 7.8], uttag: [0, 0, 2.6, 4.0]
};
// Tabell 35, kr per 1 000 kWh medlemsel och procent
const T35 = {
  '50/50':   { lagre: [65, 126, 360, 416], marknad: [-223, -186, 6, 73],    summa: [-158, -60, 366, 489], procent: [-4.3, -1.6, 9.9, 13.2] },
  '100/50':  { lagre: [65, 126, 360, 416], marknad: [-103, -66, 125, 193],  summa: [-38, 60, 485, 609],   procent: [-0.5, 0.8, 6.6, 8.2] },
  '100/100': { lagre: [65, 126, 360, 416], marknad: [0, 0, 0, 0],           summa: [65, 126, 360, 416],   procent: [1.8, 3.4, 9.7, 11.3] }
};

OMRADEN.forEach((o, i) => {
  M.standard(o);
  const { d, res } = M.rakna();
  const r = (m, q, rm = 0) => A.beraknaAndelsagare(d, res, { m, q, medlemsranta: rm });
  const a = r(0.5, 0.5);
  const p = a.poster;

  lika(o + ': produktion 32 412 MWh', a.E / 1000, 32412, 0.5);
  lika(o + ': investering 120 Mkr', a.I, 120e6, 1);

  const t31 = { drift: p.drift, kapital: a.kapitalMedlem, admin: p.admin, nedm: p.nedm, fskatt: p.fskatt, arrende: p.arrende, narboende: p.narboende, pris: a.pris };
  Object.keys(T31).forEach(k => facit('T31 ' + o + ' ' + k, t31[k] * 100, T31[k][i], 1));
  lika(o + ': priset är summan av delarna', a.pris, p.drift + a.kapitalMedlem + a.ovriga, 1e-12);

  // SE2:s och SE3:s intäkt är 26,25 och 46,75 öre: tabellen visar en decimal.
  facit('T34 ' + o + ' intäkt', a.intakt * 100, T34.intakt[i], 1);
  facit('T34 ' + o + ' krav', a.krav * 100, T34.krav[i], 1);
  lika('T34 ' + o + ' kapitalkostnad 26,8', a.kapitalMarknad * 100, 26.8, 0.05);
  facit('T34 ' + o + ' över/under', a.overKrav * 100, T34.diff[i], 1);
  facit('T34 ' + o + ' Mkr', a.overKravKr / 1e6, T34.mkr[i], 1);
  lika('T34 ' + o + ' marknadsdelen är 16 206 MWh', a.marknadEl / 1000, 16206, 0.5);
  if (T34.irr[i] === null) sant('T34 ' + o + ' verklig avkastning är negativ eller noll', Number.isNaN(a.marknadIrr));
  else facit('T34 ' + o + ' verklig avkastning', a.marknadIrr * 100, T34.irr[i], 1);
  facit('T34 ' + o + ' uttagsskatt', a.uttagsskattPerkWh * 100, T34.uttag[i], 1);
  sant(o + ': varning när marknadsdelen inte når kravet, annars ingen', a.varningar.underKrav === (T34.diff[i] < 0));

  [['50/50', 0.5, 0.5], ['100/50', 1, 0.5], ['100/100', 1, 1]].forEach(([namn, m, q]) => {
    const x = r(m, q), f = T35[namn];
    facit('T35 ' + o + ' ' + namn + ' lägre elpris kr', x.per1000.lagreKr, f.lagre[i], 0);
    facit('T35 ' + o + ' ' + namn + ' marknad kr', x.per1000.marknadKr, f.marknad[i], 0);
    facit('T35 ' + o + ' ' + namn + ' summa kr', x.per1000.summaKr, f.summa[i], 0);
    facit('T35 ' + o + ' ' + namn + ' procent', x.procent.summa, f.procent[i], 1);
    lika('T35 ' + o + ' ' + namn + ' insats per 1 000 kWh', x.per1000.insats, m === 0.5 || q === 1 ? 3702.3 : 7404.7, 0.1);
    lika(o + ' ' + namn + ' öre/kWh = kr per 1 000 kWh / 10', x.oreSumma, x.per1000.summaKr / 10, 1e-9);
  });
});
Object.keys(AVVIKELSER).forEach(k => sant('avvikelsen "' + k + '" hör till en kontrollerad cell', anvanda.has(k)));

/* ---------- Tabell 12: grundexemplet ---------- */
M.standard('SE4');
const bas = M.rakna();
const g = (m, q, rm = 0, d = bas.d, res = bas.res) => A.beraknaAndelsagare(d, res, { m, q, medlemsranta: rm });
{
  const a = g(0.5, 0.5);
  lika('T12: insatser 60 Mkr', a.insatser, 60e6, 1);
  lika('T12: lån 60 Mkr', a.lan, 60e6, 1);
  lika('T12: antal hushåll cirka 6 480', a.antalHushall, 6480, 5);
  lika('T12: insats per hushåll cirka 9 260 kr', a.typ.insats, 9260, 5);
  const b = g(0.7, 0.5);
  lika('70 / 50: insatser 84 Mkr', b.insatser, 84e6, 1);
  lika('70 / 50: lån 36 Mkr', b.lan, 36e6, 1);
}

/* ---------- B23: formeln för andra val ---------- */
{
  const a = g(0.5, 0.5), b = g(1, 0.5), c = g(0.75, 0.5);
  lika('formeln är linjär mellan 50/50 och 100/50 (75/50 ligger mitt emellan)', c.per1000.marknadKr, (a.per1000.marknadKr + b.per1000.marknadKr) / 2, 1e-6);
  lika('75 / 50: lånet i marknadsdelen är 30 Mkr och medlemmarnas egna pengar 30 Mkr', c.lanIMarknad, 30e6, 1);
  lika('75 / 50: egna pengar', c.egnaIMarknad, 30e6, 1);
  const u = g(0.3, 0.5);
  lika('30 / 50: lån i medlemsdelen 24 Mkr', u.lanIMedlem, 24e6, 1);
  lika('30 / 50: hela marknadsdelen är lånad', u.lanIMarknad, 60e6, 1);
  lika('30 / 50: summan är lägre elpris + marknadsdelens resultat', u.per1000.summaKr, u.per1000.lagreKr + u.per1000.marknadKr, 1e-9);
  lika('q större än m: priset ändras inte av m', u.pris, a.pris, 1e-12);
  sant('30 / 50: varning att uttaget är större än ägandet', u.varningar.uttagOverAgande && u.varningar.lanIMedlem);
  sant('30 / 50: procent visas inte, kronor visas', Number.isNaN(u.procent.summa) && Number.isNaN(u.procent.lagre) && u.procentSaknas === 'uttag-over-agande' && Number.isFinite(u.per1000.summaKr));
  sant('50 / 50, 100 / 50 och 100 / 100: ingen sådan varning, procent visas', [[0.5, 0.5], [1, 0.5], [1, 1]].every(([m, q]) => { const x = g(m, q); return !x.varningar.uttagOverAgande && Number.isFinite(x.procent.summa) && x.trefall; }));
  sant('andra val märks som utvidgning (trefall falskt)', !c.trefall && !u.trefall);
  const noll = g(0, 0.5);
  sant('m = 0: ingen procent (förklaring), men kronor', noll.procentSaknas === 'ingen-insats' && Number.isNaN(noll.procent.summa) && Number.isFinite(noll.per1000.summaKr) && noll.varningar.uttagOverAgande);
  const utan = g(0, 0);
  sant('0 / 0: ingen medlemsel, inga tal per 1 000 kWh, ingen uttagsvarning', utan.procentSaknas === 'ingen-medlemsel' && Number.isNaN(utan.per1000.summaKr) && Number.isNaN(utan.antalHushall) && !utan.varningar.uttagOverAgande && Number.isFinite(utan.pris));
  const mq0 = g(0.5, 0);
  sant('50 / 0: ingen medlemsel ger inga tal per 1 000 kWh', Number.isNaN(mq0.per1000.summaKr) && Number.isNaN(mq0.per1000.insats));
  sant('100 / 100: inget lån och ingen lånevarning', !g(1, 1).varningar.lanIMedlem && !g(1, 1).varningar.lanIMarknad);
  sant('100 / 50: inget lån', !b.varningar.lanIMedlem && !b.varningar.lanIMarknad && b.lan === 0);
  sant('100 / 100: ingen varning om marknadsdelens krav', !g(1, 1).varningar.underKrav);
  sant('50 / 50: lånet ligger i marknadsdelen', a.varningar.lanIMarknad && !a.varningar.lanIMedlem);
}

/* ---------- Kapitalet räknas en gång, och priset är låst vid startpriset (PRD 13, punkt 5) ---------- */
{
  const a = g(0.5, 0.5);
  lika('vid 0 %: kapitalet tillbaka en gång, utan ränta', a.kapitalMedlem * a.E, a.I / 25, 1e-3);
  lika('en högre medlemsränta höjer priset enligt annuiteten', g(0.5, 0.5, 0.04).pris - a.pris, (K.annuitet(a.I, 0.04, 25) - a.I / 25) / a.E, 1e-12);
  lika('medlemsdelens ränta ändrar inte marknadsdelens krav', g(0.5, 0.5, 0.04).krav, a.krav, 1e-12);
  const bana = M.rakna({ elprisforandring: 0.03 });
  lika('en elprisbana ändrar inte priset år 1', g(0.5, 0.5, 0, bana.d, bana.res).pris, a.pris, 1e-12);
  const hog = M.rakna({ elpris: 0.9 });
  const h = g(0.5, 0.5, 0, hog.d, hog.res);
  lika('ett annat startpris ändrar bara arrendet och närboendeersättningen i priset', h.pris - a.pris, (h.poster.arrende - a.poster.arrende) + (h.poster.narboende - a.poster.narboende), 1e-12);
  const bygde = M.rakna({ bygdemedel: 324120 });
  lika('bygdemedel som fylls i kommer med i priset (324 120 kr = 1 öre/kWh)', g(0.5, 0.5, 0, bygde.d, bygde.res).pris - a.pris, 0.01, 1e-9);
}

/* ---------- Investerarens tal är desamma som i huvudkalkylen med samma indata (PRD 13, punkt 1 och 14) ---------- */
{
  const huvud = lasFalt('vindkraftskalkyl.html');
  const skiljer = [];
  const ursprung = lasFalt('vindkraftskalkyl_andelsagare.html').falt;   // sidans förval, orörda av områdesbytena ovan
  ursprung.natlage.value = 'ingen';                                      // nätläget skiljer med flit (B30)
  const samma = (x, y) => x === y || (x !== '' && y !== '' && Number(x) === Number(y));
  Object.keys(huvud.falt).forEach(id => { if (ursprung[id] && !samma(huvud.falt[id].value, ursprung[id].value)) { skiljer.push(id); huvud.falt[id].value = ursprung[id].value; } });
  const H = motor(huvud.falt);
  const h = H.rakna().res, s = M.rakna().res;
  ['lcoe', 'npvInvest', 'irrInvest', 'paybackInvest', 'overskott', 'overskottNetto', 'investering', 'produktionMWh_ar1'].forEach(k =>
    lika('samma indata ger samma ' + k + ' som huvudkalkylen', s[k], h[k], 1e-9));
  // De fält som skiljer från huvudkalkylens förval är parkens förval på den nya sidan.
  const tillatna = ['antalverk', 'effekt', 'prisfaktor', 'kalkylranta', 'fskatt1', 'fskatt2'];
  if (skiljer.some(x => !tillatna.includes(x))) console.log('  skiljer: ' + skiljer.join(', '));
  sant('gemensamma fält har huvudkalkylens förval, utom parkens egna', skiljer.every(x => tillatna.includes(x)));
}

/* ---------- B25: Tabell 7, m = q mot m = 100 % vid valt q ---------- */
{
  M.standard('SE4');
  const x = M.rakna();
  const jam = (q, rm = 0, d = x.d, res = x.res) => A.jamforAgande(d, res, { q, medlemsranta: rm });
  const j = jam(0.5);
  sant('T7: jämförelsen finns vid q = 50 %', j.status === 'ok' && j.a.m === 0.5 && j.b.m === 1);
  lika('T7 SE4: insats 50 / 50 cirka 3 700 kr', j.a.per1000.insats, 3702, 1);
  lika('T7 SE4: insats 100 / 50 cirka 7 400 kr', j.b.per1000.insats, 7405, 1);
  lika('T7 SE4: summa 50 / 50 är 489 kr', j.a.per1000.summaKr, 489, 0.5);
  lika('T7 SE4: summa 100 / 50 är 609 kr', j.b.per1000.summaKr, 609, 0.5);
  lika('T7 SE4: extra summa cirka 120 kr', j.extra.summa, 120, 0.5);
  lika('T7 SE4: avkastning på extra insats cirka 3,2 %', j.extra.procent, 3.2, 0.05);
  const vantad = (r) => (K.annuitet(1, r, 25) - 1 / 25) * 100;
  OMRADEN.forEach(o => {
    M.standard(o);
    const y = M.rakna();
    [0.1, 0.3, 0.5, 0.9].forEach(q => [0, 0.04].forEach(rm => {
      const k = jam(q, rm, y.d, y.res);
      lika('T7 ' + o + ' q ' + q + ' medlemsränta ' + rm + ': extra procent är annuitet − 1/25', k.extra.procent, vantad(0.052), 1e-9);
      lika('T7 ' + o + ' q ' + q + ': priset är detsamma i båda kolumnerna', k.a.pris, k.b.pris, 1e-12);
    }));
  });
  M.standard('SE4');
  [0, 0.03, 0.08].forEach(r => { const y = M.rakna({ kalkylranta: r }); lika('T7: marknadsdelens ränta ' + r + ' styr extra procent', jam(0.3, 0, y.d, y.res).extra.procent, vantad(r), 1e-9); });
  sant('T7: kolumnerna följer q, inte valt m', jam(0.3).a.m === 0.3 && jam(0.3).a.q === 0.3 && A.jamforAgande(x.d, x.res, { m: 0.9, q: 0.3, medlemsranta: 0 }).a.m === 0.3);
  sant('T7: q = 100 % ger lika kolumner, q = 0 inget att jämföra', jam(1).status === 'lika' && jam(0).status === 'ingen');

  const rent = (t) => t.replace(/\s/g, ' ');
  const t = A.forklaraJamforelse(j, x.d);
  const har = (text, delar) => delar.every(d => rent(text).indexOf(d) > -1);
  sant('T7-förklaring insats: 60,0 Mkr, 16 206 MWh och 3 702 kr', har(t.varden.insats[0], ['50 % × 120,0 Mkr = 60,0 Mkr', '16 206 MWh', '3 702 kr']));
  sant('T7-förklaring summa 50 / 50: lägre elpris och lånets annuitet', har(t.varden.summa[0], ['60,0 + påslag 8,0 − pris på andelsel 34,7 = 33,3', '41,6 öre: 416 kr', 'intäkt 54,0 − drift och övriga poster 19,9 − lånets annuitet vid 5,2 % 26,8 = 7,3 öre', '10 × (100 − 50) / 50 = 73 kr', '= 489 kr']));
  sant('T7-förklaring summa 100 / 50: egna pengar tillbaka', har(t.varden.summa[1], ['egna pengar tillbaka, 1/25 per år, 14,8 = 19,3 öre', '= 193 kr', '= 609 kr']));
  sant('T7-förklaring avkastning: summa delad med insats', har(t.varden.avkastning[0], ['489 kr / 3 702 kr = 13,2 %']) && har(t.varden.avkastning[1], ['609 kr / 7 405 kr = 8,2 %']));
  sant('T7-förklaring extra summa: lånets ränta 12,0 öre', har(t.varden.summa[2], ['26,8 öre', '14,8 öre', '12,0 öre är lånets ränta', '= 120 kr']));
  sant('T7-förklaring extra procent: 120 / 3 702 = 3,2 %, annuitet minus 1/25, bank och räckvidd', har(t.varden.avkastning[2], ['120 kr / 3 702 kr = 3,2 %', '7,24 % − 4,00 % = 3,24 %', 'skuld som minskar', 'Tar banken mindre', 'inte på q, elområdet, elpriset eller medlemsdelens ränta']));
  sant('T7-förklaring: parentes bara runt negativa tal', har(t.varden.summa[0], ['Summa: 416 kr + 73 kr = 489 kr']) && har(t.varden.summa[2], ['Extra summa: 609 kr − 489 kr = 120 kr']));
  M.standard('SE1');
  const y1 = M.rakna(), t1 = A.forklaraJamforelse(jam(0.5, 0, y1.d, y1.res), y1.d);
  sant('T7-förklaring SE1: negativa tal skrivs rätt', har(t1.varden.summa[0], ['Summa: 65 kr − 223 kr = −157 kr']) && har(t1.varden.summa[2], ['− (−157 kr) = 120 kr']));
  M.standard('SE4');
  const t30 = A.forklaraJamforelse(jam(0.3), x.d);
  sant('T7-förklaring vid q = 30 % visar omräkningen (100 − 30) / 30', har(t30.varden.summa[0], ['10 × (100 − 30) / 30']) && har(t30.varden.summa[2], ['10 × (100 − 30) / 30']));
  sant('T7-förklaringen nämner medlemsränta bara när den är över 0', !/Medlemsdelens ränta/.test(t.varden.summa[0]) && /Medlemsdelens ränta 4,0/.test(rent(A.forklaraJamforelse(jam(0.5, 0.04), x.d).varden.summa[0])));
  const y0 = M.rakna({ kalkylranta: 0 });
  sant('T7-förklaringen vid 0 % marknadsränta säger att extra insats inte ger något', /ger ingenting/.test(A.forklaraJamforelse(jam(0.5, 0, y0.d, y0.res), y0.d).varden.avkastning[2]));
  sant('sidan har Tabell 7 med eget ankare och säger att den följer q och inte m', /<table class="jamforelse-tabell" id="Tabell7">/.test(sida.html) && /href="#Tabell7" aria-label/.test(sida.html) && /följer ditt valda q, men inte ditt valda m/.test(sida.html));
}

/* ---------- B26: förklaringarna till raderna i sammanställningen ---------- */
{
  const rent = (t) => t.replace(/\s/g, ' ');
  const har = (text, delar) => delar.every(d => rent(text).indexOf(d) > -1);
  [['vindkraftskalkyl.html', 'berakningar.js'], ['vindkraftskalkyl_Onnerup.html', 'berakningar.js'], ['vindkraftskalkyl_langhult.html', 'berakningar_langhult.js'], ['vindkraftskalkyl_andelsagare.html', 'berakningar.js']].forEach(([h, j]) => {
    const H = motor(lasFalt(h).falt, j);
    const res = H.rakna().res;
    H.sattIn('__res', res);
    const rader = H.kor('JAMFOR_NYCKELTAL.map(nt => ({ etikett: nt.etikett, text: nt.forklara ? nt.forklara(__res) : "" }))');
    const utan = rader.filter(x => !x.text).map(x => x.etikett);
    if (utan.length) console.log('  ' + h + ' saknar förklaring på: ' + utan.join('; '));
    sant(h + ': varje rad i sammanställningen har en förklaring', rader.length > 8 && utan.length === 0);
    const trasig = rader.filter(x => /NaN|undefined|Infinity|\[object/.test(x.text)).map(x => x.etikett);
    if (trasig.length) console.log('  ' + h + ' har trasig förklaring på: ' + trasig.join('; '));
    sant(h + ': inga förklaringar har trasiga tal', trasig.length === 0);
  });

  M.standard('SE4');
  const x = M.rakna();
  const res = x.res, F = K.JAMFOR_FORKLARING;
  global.fmt = K.fmt;   // i webbläsaren är fmt global ur kärnan
  const a = A.beraknaAndelsagare(x.d, res, { m: 0.5, q: 0.5, medlemsranta: 0 });
  lika('intäkt SE4 17 502 480 kr', res.intaktAr1, 17502480, 1);
  lika('kapitalkostnad 8 685 764 kr', res.kapitalkostnad, 8685764, 1);
  lika('drift 3 986 320 kr', res.driftkostnadAr1, 3986320, 1);
  lika('kostnad per kWh 39,1 öre', res.kostnadPerkWh * 100, 39.1, 0.05);
  lika('LCOE 40,8 öre', res.lcoe * 100, 40.8, 0.05);
  lika('NPV 41,5 Mkr', res.npvInvest / 1e6, 41.5, 0.05);
  lika('IRR 8,6 %', res.irrInvest * 100, 8.6, 0.05);
  const l = res.underlag.lcoe;
  lika('LCOE:s delar summerar till LCOE', (l.disInvestering + l.disDrift + l.disNedmontering - l.disRestvarde) / l.disEnergi, res.lcoe, 1e-12);
  const platt = M.rakna({ degradering: 0, nedmontering: 0, restvarde: 0 });
  lika('utan degradering, nedmontering och restvärde är LCOE lika med kostnad per kWh', platt.res.lcoe, platt.res.kostnadPerkWh, 1e-9);
  lika('bryggan: kostnad per kWh + övriga poster = marknadsdelens krav', res.kostnadPerkWh + a.ovriga, a.krav, 1e-12);
  lika('bryggan: krav − kapitalskillnaden = pris på andelsel', a.krav - (a.kapitalMarknad - a.kapitalMedlem), a.pris, 1e-12);
  lika('bryggan: vid medlemsränta 5,2 % är priset lika med kravet', A.beraknaAndelsagare(x.d, res, { m: 0.5, q: 0.5, medlemsranta: 0.052 }).pris, a.krav, 1e-12);
  const b = A.forklaraPrisBrygga(a, res);
  sant('bryggtexten: 39,1 + 7,6 = 46,7 och pris 34,7, skillnad 12,0 öre', har(b, ['Kostnad per kWh: 39,1 öre (drift 12,3 + kapital med 5,2 % 26,8)', 'tillsammans 7,6 öre', '= 46,7 öre', 'Pris på andelsel: 34,7 öre', 'kapitalet kostar 14,8 i stället för 26,8', 'Skillnaden 12,0 öre', 'energiskatt, elnätsavgift och moms']));
  sant('bryggtexten vid lån på medlemsdelen säger att räntan måste täckas', /24,0 Mkr av medlemsdelen lånade/.test(rent(A.forklaraPrisBrygga(A.beraknaAndelsagare(x.d, res, { m: 0.3, q: 0.5, medlemsranta: 0 }), res))));
  sant('summaförklaringen: 416 + 73 = 489', har(A.forklaraSumma(a), ['416 kr', 'Summa: 416 kr + 73 kr = 489 kr', 'm / q = 50 / 50']));
  sant('marknadsförklaringen: 54,0 − 46,7 = 7,3 öre × 16 206 MWh = +1,18 Mkr', har(A.forklaraMarknad(a), ['(Intäkt 54,0 − krav 46,7) = 7,3 öre/kWh × 16 206 MWh = +1,18 Mkr per år', '0 betyder att delen precis ger 5,2 %', 'inte i sig samma sak som en kontant förlust']));
  sant('produktion, intäkt och LCOE förklaras med aktuella tal', har(F.produktion(res), ['10,0 MW × 8 760', '0,37', '32 412 MWh']) && har(F.intakt(res), ['32 412 000 kWh', '0,54', '17 502 480 kr', 'som om all el säljs']) && har(F.lcoe(res), ['0,408 kr/kWh', '39,1 öre', 'degraderingen 0,5 % per år']));
  const kalla = fs.readFileSync('berakningar.js', 'utf8') + fs.readFileSync('kalkylkarna.js', 'utf8');
  sant('huvudkalkylens beräkning och kärnan läser inte andel-m, andel-q eller medlemsranta', !/andel-m|andel-q|medlemsranta/.test(kalla));
  sant('tillägget på andelsägarsidan säger att talen inte beror på m och q', /inte på m, q eller medlemsdelens ränta/.test(A.OBEROENDE_AV_ANDELAR));
  sant('jämförelsepriset i klartext i SE4: 60 + 8 = 68 och 130 med skatt och moms', har(A.jamforelsepristext(x.d), ['Jämförelsepris i SE4: spotpris 60 + påslag 8 = 68 öre/kWh utan energiskatt, moms och nätavgift', 'energiskatt 36 och moms 25 %: 130 öre/kWh']));
  sant('förvalet för påslaget är oförändrat 8 öre', varde('elhandelspaslag') === '0.08');
  delete global.fmt;
}

/* ---------- B27: Tabell 8 stämmer med SCB-underlaget ---------- */
{
  const u = JSON.parse(fs.readFileSync('underlag/scb_elpris_villa_utan_elvarme.json', 'utf8'));
  const t8 = (sida.html.match(/<table class="jamforelse-tabell" id="Tabell8">([\s\S]*?)<\/table>/) || [, ''])[1];
  const medel = (lista) => lista.reduce((s, v) => s + v, 0) / lista.length;
  const rader = [...t8.matchAll(/<tr[^>]*><th scope="row">([^<]+)<\/th>((?:<td[^>]*>[^<]*<\/td>)+)<\/tr>/g)].map(m => ({ namn: m[1], v: [...m[2].matchAll(/data-omrade="(SE\d)">([^<]*)</g)].map(c => [c[1], c[2]]) }));
  ['2022', '2023', '2024', '2025', 'Medel 2022–2025'].forEach(namn => {
    const rad = rader.find(r => r.namn === namn);
    sant('Tabell 8 har raden ' + namn, !!rad && rad.v.length === 4);
    if (rad) rad.v.forEach(([o, v]) => {
      const m = Object.entries(u.manader[o]).filter(([k]) => namn.startsWith('Medel') || k.startsWith(namn)).map(e => e[1]);
      lika('Tabell 8 ' + namn + ' ' + o + ' är medelvärdet ur SCB-underlaget', parseFloat(v.replace(',', '.')), medel(m), 0.05);
      sant('Tabell 8 ' + namn + ' ' + o + ' bygger på rätt antal månader', m.length === (namn.startsWith('Medel') ? 48 : 12));
    });
  });
  sant('Tabell 8: underlagets datum står på sidan', sida.html.indexOf('uppdaterades hos SCB ' + u.uppdaterad_hos_scb) > -1);
  sant('källorna till Tabell 8 finns som poster', /<li id="ref-em2025">/.test(sida.html) && /<li id="ref-scb">/.test(sida.html));
  sant('jämförelsepriset visas i klartext vid elhandelspåslaget', /id="jamforpris-text"/.test(sida.html));
}

/* ---------- B28: Tabell 9 (spotpris) och Tabell 10 (kundpris minus spot) räknas ur underlagen ---------- */
{
  const las = (f) => JSON.parse(fs.readFileSync('underlag/' + f, 'utf8'));
  const u = las('spotpris_ar.json'), utan = las('scb_elpris_villa_utan_elvarme.json').manader, med = las('scb_elpris_villa_med_elvarme.json').manader;
  const spot = { 2024: u.ore_per_kwh_cirka['2024'], 2025: u.ore_per_kwh['2025'] };
  [2022, 2023].forEach(a => { spot[a] = u.eur_per_mwh[a].map(v => v * u.sek_per_eur_arsmedel[a] / 10); });
  const medel = (l) => l.reduce((s, v) => s + v, 0) / l.length;
  const scb = (m, o, ar) => medel(Object.entries(m[o]).filter(([k]) => ar.some(a => k.startsWith(String(a)))).map(e => e[1]));
  const tabell = (nr) => {
    const t = (sida.html.match(new RegExp('<table class="jamforelse-tabell" id="Tabell' + nr + '">([\\s\\S]*?)<\\/table>')) || [, ''])[1];
    return [...t.matchAll(/<tr[^>]*><th scope="row">([^<]+)<\/th>((?:<td[^>]*>[^<]*<\/td>)+)<\/tr>/g)].map(m => ({ namn: m[1], v: [...m[2].matchAll(/data-omrade="SE\d">([^<]*)</g)].map(c => parseFloat(c[1].replace(',', '.').replace('−', '-'))) }));
  };
  const t9 = tabell(9), t10 = tabell(10);
  const A4 = [2022, 2023, 2024, 2025], A3 = [2023, 2024, 2025];
  const vantat9 = { '2022': i => spot[2022][i], '2023': i => spot[2023][i], '2024, cirka': i => spot[2024][i], '2025': i => spot[2025][i],
    'Medel 2022–2025, cirka': i => medel(A4.map(a => spot[a][i])), 'Medel 2023–2025, cirka': i => medel(A3.map(a => spot[a][i])) };
  Object.entries(vantat9).forEach(([namn, f]) => {
    const rad = t9.find(r => r.namn === namn);
    sant('Tabell 9 har raden ' + namn, !!rad && rad.v.length === 4);
    if (rad) rad.v.forEach((v, i) => lika('Tabell 9 ' + namn + ' ' + u.omraden[i], v, f(i), 0.0501));
  });
  const vantat10 = {};
  A4.forEach(a => { vantat10[a === 2024 ? '2024, cirka' : String(a)] = (o, i) => scb(utan, o, [a]) - spot[a][i]; });
  vantat10['Medel 2022–2025, cirka'] = (o, i) => scb(utan, o, A4) - medel(A4.map(a => spot[a][i]));
  Object.entries(vantat10).forEach(([namn, f]) => {
    const rad = t10.find(r => r.namn === namn);
    sant('Tabell 10 har raden ' + namn, !!rad && rad.v.length === 4);
    if (rad) rad.v.forEach((v, i) => lika('Tabell 10 ' + namn + ' ' + u.omraden[i], v, f(u.omraden[i], i), 0.0501));
  });
  sant('Tabell 10: skillnaden är alla år och områden större än påslaget 8 öre', A4.every(a => u.omraden.every((o, i) => scb(utan, o, [a]) - spot[a][i] > 8)));
  const medVarme = [].concat(...A4.map(a => u.omraden.map((o, i) => scb(med, o, [a]) - spot[a][i])));
  sant('villa med elvärme: skillnaden ligger i spannet cirka 14–18 öre', Math.round(Math.min(...medVarme)) === 14 && Math.round(Math.max(...medVarme)) === 18);
  const diff = [30, 35, 55, 60].map((p, i) => p - medel(A3.map(a => spot[a][i])));
  [-0.9, 4.3, 4.5, -6.1].forEach((v, i) => lika('antagandet minus medlet 2023–2025, ' + u.omraden[i] + ' (står i texten)', diff[i], v, 0.0501));
  lika('systempris 2023 omräknat är 64,8 öre (står i texten)', u.eur_per_mwh.systempris_2023 * u.sek_per_eur_arsmedel['2023'] / 10, 64.8, 0.05);
  // Antagandena är oförändrade.
  sant('spotschablonerna är oförändrade: 0,30, 0,35, 0,55 och 0,60', K.ELOMRADE_PRIS.SE1 === 0.30 && K.ELOMRADE_PRIS.SE2 === 0.35 && K.ELOMRADE_PRIS.SE3 === 0.55 && K.ELOMRADE_PRIS.SE4 === 0.60);
  sant('Tabell 9 och 10 har källposterna', ['ref-ei2024', 'ref-ef2024', 'ref-ef2025', 'ref-riksbanken', 'ref-scb'].every(id => sida.html.indexOf('<li id="' + id + '">') > -1));
}

/* ---------- Löpande nätkostnad är en egen post, och summorna är oförändrade ---------- */
{
  const E = require('./natkostnader_exempel.js');
  M.standard('SE4');
  const utan = M.rakna();
  const a0 = A.beraknaAndelsagare(utan.d, utan.res, { m: 0.5, q: 0.5, medlemsranta: 0 });
  lika('nätläge ingen: posten löpande nätkostnad är 0', a0.poster.nat, 0, 1e-12);
  lika('nätläge ingen: inget engångstillägg', a0.natEngang, 0);
  // Nätläge bas med typfallet för 10 MW (fall B).
  const fb = E.NAT_EXEMPEL.find(f => f.id === 'B').falt;
  const nat = { natlage: 'bas', natexempel: 'B' };
  require('./natkostnader_berakning.js').NAT_FALT.forEach(id => { nat[id] = fb[id] === null || fb[id] === undefined ? 0 : fb[id]; });
  const x = M.rakna(nat);
  const a = A.beraknaAndelsagare(x.d, x.res, { m: 0.5, q: 0.5, medlemsranta: 0 });
  lika('bas, fall B: löpande nätkostnad 0,28 öre/kWh', a.poster.nat * 100, 0.28, 0.005);
  lika('bas, fall B: pris på andelsel 35,0 öre', a.pris * 100, 35.0, 0.05);
  lika('bas, fall B: summa 483 kr', a.per1000.summaKr, 483, 0.5);
  lika('bas, fall B: marknadsdelen +7,0 öre', a.overKrav * 100, 7.0, 0.05);
  lika('bas, fall B: inget engångstillägg', a.natEngang, 0);
  lika('driften visas utan nät', a.poster.drift, a0.poster.drift, 1e-12);
  lika('drift + nät är parkens driftkostnad', (a.poster.drift + a.poster.nat) * a.E, x.res.driftkostnadAr1, 1e-6);
  lika('priset är summan av delarna', a.pris, a.poster.drift + a.poster.nat + a.kapitalMedlem + a.ovriga, 1e-12);
  lika('kravet är summan av delarna', a.krav, a.poster.drift + a.poster.nat + a.kapitalMarknad + a.ovriga, 1e-12);
  lika('bryggan: kostnad per kWh + övriga poster = kravet, också med nät', x.res.kostnadPerkWh + a.ovriga, a.krav, 1e-12);
  const rent = (t) => t.replace(/\s/g, ' ');
  global.fmt = K.fmt;
  sant('bryggtexten visar nätkostnaden', /drift 12,3 \+ löpande nätkostnad 0,3 \+ kapital/.test(rent(A.forklaraPrisBrygga(a, x.res))));
  sant('bryggtexten utan nät är oförändrad', /drift 12,3 \+ kapital med/.test(rent(A.forklaraPrisBrygga(a0, utan.res))));
  delete global.fmt;
  // Engångskostnaden läggs till när den inte antas ingå.
  const y = M.rakna(Object.assign({}, nat, { natengangingar: 'nej', natengangschablon: 1000000 }));
  const b = A.beraknaAndelsagare(y.d, y.res, { m: 0.5, q: 0.5, medlemsranta: 0 });
  sant('engångstillägg: syns i resultatet och ingår i investeringen', b.natEngang > 0 && Math.abs(b.I - 120e6 - b.natEngang) < 1);
  lika('engångstillägg: del av kapitalkostnaden i priset', b.pris - a.pris, b.natEngangMedlem, 1e-9);
  sant('sidan har raden för engångstillägget', /id="a-natengang" hidden/.test(sida.html));
}

/* ---------- B30: nätläget Bas är förval, med förbehåll ---------- */
{
  const E = require('./natkostnader_exempel.js');
  const N = require('./natkostnader_berakning.js');
  sant('sidans förval i HTML är nätläget Bas', /<option value="bas" selected>Bas \(förvalt\)<\/option>/.test(sida.html) && !/<option value="ingen" selected>/.test(sida.html));
  const typfall = (mw) => N.typfallForEffekt(mw, E.NAT_TYPFALL).id;
  sant('typfallet för 10 MW är B', typfall(10) === 'B');
  const natdata = (id, extra) => {
    const f = E.NAT_EXEMPEL.find(x => x.id === id).falt;
    const o = { natlage: 'bas', natexempel: id, natTomma: {} };
    N.NAT_FALT.forEach(k => { const v = f[k]; o[k] = v === null || v === undefined ? 0 : v; if (v === null || v === undefined) o.natTomma[k] = true; });
    return Object.assign(o, extra || {});
  };
  M.standard('SE4');
  const x = M.rakna(natdata('B'));
  const a = A.beraknaAndelsagare(x.d, x.res, { m: 0.5, q: 0.5, medlemsranta: 0 });
  lika('förval: pris på andelsel 35,0 öre', a.pris * 100, 35.0, 0.05);
  lika('förval: summa 483 kr', a.per1000.summaKr, 483, 0.5);
  lika('förval: avkastning cirka 13,0 %', a.procent.summa, 13.0, 0.05);
  lika('förval: marknadsdelen +7,0 öre', a.overKrav * 100, 7.0, 0.05);
  lika('förval: löpande nätkostnad 90 937 kr', x.res.nat.lopandeAr1, 90937, 1);
  const rent = (t) => t.replace(/\s/g, ' ');
  const har = (t, delar) => delar.every(d => rent(t).indexOf(d) > -1);
  global.fmt = K.fmt;
  const f = A.natForbehall(x.d, x.res);
  sant('förbehåll: den korta varningen har den godkända ordalydelsen', f.visa && f.kort === 'Bara löpande nätkostnad. Anslutningen ingår inte, eftersom beloppet saknas.');
  sant('förbehåll: inte gratis, antagandet i fältet och systemkraven står under', har(f.mer, ['inte att anslutningen är gratis', 'antar att anslutningen ryms i 12 000 kkr/MW', 'inte belagt', 'Nya systemkrav saknar också belopp.']));
  sant('förbehåll: fall B, södra Sverige och antagandena ur datafilen', har(f.fall, ['Nätfall B', 'södra Sverige', 'Avståndet 20 km är ett antagande.', 'Svenska kraftnäts avgifter antas läggas ovanpå Vattenfalls.']));
  sant('i SE4 ingen områdesvarning', f.omrade === '');
  sant('nettot: 680 000 + 191 000 + 578 000 = 1 449 000, minus 1 358 063 = 90 937', har(f.netto, ['Fast avgift 680 000 kr', '19,1 kr/kW × 10 000 kW) 191 000 kr', '2,89 kr/kW och km × 20 km × 10 000 kW) 578 000 kr', '= avgifter 1 449 000 kr', '4,19 öre/kWh × 32 412 000 kWh) 1 358 063 kr', 'Netto: 90 937 kr per år, 0,28 öre/kWh', 'med 10 % lägre ersättning blir det cirka 227 000 kr']));
  ['SE1', 'SE2', 'SE3'].forEach(o => {
    const y = A.natForbehall(Object.assign({}, x.d, { elomrade: o }), x.res);
    sant(o + ': säger att nätfallet gäller södra Sverige', har(y.omrade, ['Du har valt ' + o, 'gäller södra Sverige', 'byts inte när du byter elområde']));
    sant(o + ': norra Sveriges positiva avgift nämns bara för SE1 och SE2', /norra Sverige är Svenska kraftnäts avgift för inmatning positiv/.test(rent(y.omrade)) === (o !== 'SE3'));
  });
  const iA = M.rakna(natdata('A', { antalverk: 5, effekt: 4 }));
  sant('texten följer valt fall: A vid 20 MW', har(A.natForbehall(iA.d, iA.res).fall, ['Nätfall A', 'PT1']));
  const iD = M.rakna(natdata('D'));
  sant('fall D (norr) i SE4 får områdesvarning', /anslutning i norra Sverige/.test(A.natForbehall(iD.d, iD.res).omrade));
  const ing = A.natForbehall(Object.assign({}, x.d, { natlage: 'ingen' }), x.res);
  sant('läget Ingen: inget förbehåll', !ing.visa);
  const med = A.natForbehall(Object.assign({}, x.d, { natTomma: Object.assign({}, x.d.natTomma, { natstation: false }) }), x.res);
  sant('ett ifyllt engångsbelopp: texten om att anslutningen saknas visas inte', med.kort === '' && !/gratis/.test(med.mer));
  delete global.fmt;
  sant('rutorna finns vid nätvalet och vid resultatet', /id="nat-forbehall" hidden/.test(sida.html) && /id="a-nat-forbehall" hidden/.test(sida.html));
  sant('startrutan säger Bas och att anslutningen saknar belopp, inte nätläget Ingen', /Nätläget är Bas/.test(sida.html) && !/nätläget Ingen tills/.test(sida.html));
}

/* ---------- Förklaringsrutan: klick och tryck får inte slå av den ---------- */
{
  const hj = fs.readFileSync('natkostnader_hjalp.js', 'utf8');
  sant('klick visar rutan i stället för att slå av och på', /if \(e\) \{ ev\.preventDefault\(\); visa\(e\); \}/.test(hj) && !/aktiv === e/.test(hj));
}

/* ---------- Sidan ---------- */
{
  const html = sida.html, js = fs.readFileSync('berakningar_andelsagare.js', 'utf8');
  sant('inga fält för bankränta, lånetid eller amortering', !Object.keys(sida.falt).some(id => /bankr|lanetid|lånetid|amort/i.test(id)) && !/<label>[^<]*(Bankränta|Lånetid|Amortering)/i.test(html));
  sant('de ersatta fälten finns inte: antal andelar, insats per andel, spotpris hushållsel', ['antalandelar', 'kwhperandel', 'insatsperandel', 'spotpris'].every(id => !sida.falt[id]));
  sant('snabbvalen på sidan är desamma som i ANDEL_SNABBVAL', A.ANDEL_SNABBVAL.every(v => html.indexOf('data-m="' + v.m + '" data-q="' + v.q + '"') > -1) && (html.match(/data-m="\d+" data-q="\d+"/g) || []).length === A.ANDEL_SNABBVAL.length);
  sant('de nya fälten står i gruppen Andelsägare', ['andel-m', 'andel-q', 'medlemsranta'].every(id => { const i = html.indexOf('<legend>Andelsägare (kooperativ)</legend>'); const j = html.indexOf('</fieldset>', i); const k = html.indexOf('id="' + id + '"'); return k > i && k < j; }));
  sant('varningarna finns: uttag över ägande, marknadsdelens krav och lån', ['v-uttag', 'v-krav', 'v-lan'].every(id => html.indexOf('id="' + id + '"') > -1));
  sant('varningen för q större än m säger att kronsumman är för hög', /kronsumman är därför för hög/.test(html));
  sant('sidan säger att kassan inte kontrolleras, att ersättningarna är låsta vid startpriset och att den är ett utkast', /Kassan kontrolleras inte/.test(html) && /låsta vid startpriset/.test(html) && /Sidan är ett utkast/.test(html));
  const rad = html.match(/id="versionsrad-nr">([^<]+)<\/span> · <span id="versionsrad-datum">([^<]+)</);
  sant('versionsraden i HTML är densamma som konstanterna', !!rad && rad[1] === A.ANDEL_VERSION && rad[2] === A.ANDEL_VERSIONSDATUM && /visaVersionsrad\(ANDEL_VERSION, ANDEL_VERSIONSDATUM\)/.test(js));
  sant('andelsmodellen laddas efter berakningar.js', html.indexOf('<script src="berakningar.js">') > -1 && html.indexOf('<script src="berakningar.js">') < html.indexOf('<script src="berakningar_andelsagare.js">'));
  sant('hörnparet och teknikrutan med Tekniken och Metoden', /id="github-lank"/.test(html) && /id="teknik-knapp"/.test(html) && /Tekniken<\/h3>/.test(html) && /Metoden<\/h3>/.test(html));
  sant('brödsmulan leder till startsidan', /<a href="index\.html">Vindkraftens ekonomi: start<\/a>/.test(html));
  sant('sidan är inte AI-märkt', !/AI-stöd|AI-assisterad|framtagen med|språkmodell/i.test(html));
  sant('källan Inkomstskattelag finns som post', /<li id="ref-il">/.test(html));
  // B19: utkastet länkas inte från menyn Kalkyler, startsidan eller någon annan sida i mappen.
  const andra = fs.readdirSync('.').filter(f => /\.html$/.test(f) && f !== 'vindkraftskalkyl_andelsagare.html');
  andra.forEach(f => sant(f + ' länkar inte till utkastet', fs.readFileSync(f, 'utf8').indexOf('vindkraftskalkyl_andelsagare') === -1));
  sant('dokument.json (menyn och brödsmulorna) nämner inte utkastet', fs.readFileSync('dokument.json', 'utf8').indexOf('andelsagare') === -1);
}

if (fel) { console.log(fel + ' fel, ' + ok + ' godkända'); process.exit(1); }
console.log('ALLA TESTER OK: ' + ok + ' godkända, 0 fel');
console.log('Celler där PRD:n har räknat vidare på avrundade tal (' + Object.keys(AVVIKELSER).length + '):');
Object.entries(AVVIKELSER).forEach(([k, v]) => console.log('  ' + k + ': PRD ' + v.prd + ', kalkylen ' + v.kalkyl + ' (' + v.orsak + ')'));
