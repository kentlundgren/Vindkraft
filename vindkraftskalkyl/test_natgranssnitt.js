/* ============================================================================
   test_natgranssnitt.js
   Kör med:  node test_natgranssnitt.js
   Kontrollerar att ett nätval aldrig byter park, knapparna för parkens storlek
   och de delbara nätadresserna. Kör den riktiga natkostnader_ui.js mot fälten
   och knapparna i varje kalkylsidas HTML, med en enkel ersättning för sidan.

   Andelsägarsidan har parkval (data-parkval): varje knapp sätter antal verk och
   effekt per verk, och en adress utan storlek öppnar två verk om 5 MW.
   Huvudkalkylen, Önnerup och Långhult ska bete sig som förut.

   Med miljövariabeln NAT_UI=<fil> körs en annan version av gränssnittet, och
   med NAT_BILD=<fil> sparas de tre andra sidornas tillstånd som JSON, så att två
   versioner kan jämföras.
   ============================================================================ */
'use strict';
const fs = require('fs');
const vm = require('vm');
const uiFil = process.env.NAT_UI ? require('path').resolve(process.env.NAT_UI) : null;
process.chdir(__dirname);
const K = require('./kalkylkarna.js');

let fel = 0, ok = 0;
function sant(namn, villkor) { if (villkor) ok++; else { fel++; console.log('FEL  ' + namn); } }
function lika(namn, a, b) { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fel++; console.log('FEL  ' + namn + ': fick ' + JSON.stringify(a) + ', väntade ' + JSON.stringify(b)); } }

/* ---------- En enkel ersättning för sidan ---------- */
function Element(attr) {
  const lyssnare = {};
  return {
    attr: Object.assign({}, attr), value: '', checked: false, placeholder: '', textContent: '', hidden: false, open: false, logg: [],
    getAttribute(n) { return Object.prototype.hasOwnProperty.call(this.attr, n) ? this.attr[n] : null; },
    setAttribute(n, v) { this.attr[n] = String(v); },
    addEventListener(t, f) { (lyssnare[t] = lyssnare[t] || []).push(f); },
    dispatchEvent(e) { this.logg.push(e.type); (lyssnare[e.type] || []).forEach(f => f(e)); return true; },
    klicka() { this.dispatchEvent({ type: 'click', preventDefault() {} }); },
    appendChild() {}, scrollIntoView() {}
  };
}

function oppna(sida, hash, forberedd) {
  const html = fs.readFileSync(sida, 'utf8');
  const falt = {};
  for (const m of html.matchAll(/<input\b[^>]*>/g)) {
    const id = (m[0].match(/\bid="([^"]+)"/) || [])[1];
    if (!id) continue;
    falt[id] = Element();
    falt[id].value = (m[0].match(/\bvalue="([^"]*)"/) || [, ''])[1];
    falt[id].checked = /\schecked\b/.test(m[0]);
  }
  for (const m of html.matchAll(/<select\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)) {
    falt[m[1]] = Element();
    const o = m[2].match(/<option value="([^"]*)"[^>]*\bselected\b/) || m[2].match(/<option value="([^"]*)"/);
    falt[m[1]].value = o ? o[1] : '';
  }
  ['nat-forslag-knapp', 'nat-kopiera', 'nat-detaljer', 'nat-grupp'].forEach(id => { falt[id] = falt[id] || Element(); });
  const knappar = [...html.matchAll(/<button\b[^>]*class="nat-verkknapp"[^>]*>([^<]*)<\/button>/g)].map(m => {
    const attr = {};
    for (const a of m[0].slice(0, m[0].indexOf('>')).matchAll(/\s(data-[a-z]+|aria-pressed)(?:="([^"]*)")?/g)) attr[a[1]] = a[2] || '';
    const k = Element(attr);
    k.text = m[1].trim();
    return k;
  });
  const harParkval = /class="nat-verkvaxel"[^>]*data-parkval=/.test(html);
  const domKlar = [];
  const location = { hash: hash || '', pathname: '/vindkraftskalkyl/' + sida, search: '', origin: 'https://exempel.test', protocol: 'https:', href: 'https://exempel.test/' + sida };
  const fonster = Element();
  const ctx = {
    console, location, navigator: {}, setTimeout() {},
    history: { replaceState(a, b, adress) { const i = adress.indexOf('#'); location.hash = i > -1 ? adress.slice(i) : ''; } },
    Event: function (type) { this.type = type; },
    document: {
      getElementById: (id) => falt[id] || null,
      createElement: () => Element(),
      createTextNode: () => Element(),
      addEventListener: (t, f) => { if (t === 'DOMContentLoaded') domKlar.push(f); },
      querySelector(s) {
        if (s === '.nat-verkvaxel[data-parkval]') return harParkval ? Element() : null;
        if (s === '.nat-verkknapp[data-forval]') return knappar.find(k => k.getAttribute('data-forval') !== null) || null;
        if (s === '.nat-verkknapp') return knappar[0] || null;
        return null;
      },
      querySelectorAll: (s) => (s === '.nat-verkknapp' ? knappar : [])
    },
    addEventListener: (t, f) => fonster.addEventListener(t, f)
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  ['kalkylkarna.js', 'natkostnader_exempel.js', 'natkostnader_berakning.js'].forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx));
  vm.runInContext(fs.readFileSync(uiFil || 'natkostnader_ui.js', 'utf8'), ctx);
  if (forberedd) forberedd(falt);
  domKlar.forEach(f => f());
  const S = {
    falt, knappar, location,
    park: () => [falt.antalverk.value, falt.effekt.value],
    fskatt: () => [falt.fskatt1.value, falt.fskatt2.value],
    tryckta: () => knappar.filter(k => k.getAttribute('aria-pressed') === 'true').map(k => k.text),
    natval: () => [falt.natlage.value, falt.natexempel.value, falt.natengangingar.value],
    knapp: (text) => knappar.find(k => k.text.startsWith(text)),
    valj(id, v) { falt[id].value = v; falt[id].dispatchEvent({ type: 'change' }); },
    skriv(id, v) { falt[id].value = v; falt[id].dispatchEvent({ type: 'input' }); falt[id].dispatchEvent({ type: 'change' }); },
    nyAdress(h) { location.hash = h; fonster.dispatchEvent({ type: 'hashchange' }); },
    tillstand: () => ({ hash: location.hash, park: [falt.antalverk.value, falt.effekt.value], fskatt: [falt.fskatt1 && falt.fskatt1.value, falt.fskatt2 && falt.fskatt2.value], natval: [falt.natlage.value, falt.natexempel.value, falt.natengangingar.value], tryckta: knappar.filter(k => k.getAttribute('aria-pressed') === 'true').map(k => k.text) })
  };
  return S;
}

const sch = (mw, omrade) => { const s = K.fastighetsskattSchablon(mw * 1000, omrade || 'SE4', 0.37 * 8760); return [String(Math.round(s.fskatt1)), String(Math.round(s.fskatt2))]; };
const ANDEL = 'vindkraftskalkyl_andelsagare.html';
const TVA = 'Två verk, 10 MW (förval)', ETT = 'Ett verk, 4 MW', FEM = 'Fem verk, 20 MW';

/* ---------- Andelsägarsidan: tre knappar i rätt ordning ---------- */
{
  const s = oppna(ANDEL, '');
  lika('tre knappar i ordningen två, ett, fem', s.knappar.map(k => k.text), [TVA, ETT, FEM]);
  lika('sidan startar med 2 verk om 5 MW', s.park(), ['2', '5']);
  lika('förvalsknappen är markerad', s.tryckta(), [TVA]);
  lika('sidstart ger ingen adress', s.location.hash, '');
  lika('sidan startar i nätläget Bas med typfall B', s.natval(), ['bas', 'B', 'ja']);
  lika('typfallets fält är ifyllda vid start', [s.falt.natfast.value, s.falt.nateffekt.value, s.falt.natavstavg.value, s.falt.natavstavstand.value, s.falt.natenergi.value], ['680000', '19.1', '2.89', '20', '-4.19']);
  lika('förvalets fastighetsskatt är schablonen för 5 MW', s.fskatt(), sch(5));
}

/* ---------- En nätadress utan storlek byter inte park ---------- */
['#Natkostnad_Bas_Typfall', '#Natkostnad_Bas_Exempel_A', '#Natkostnad_Hog_Typfall_Engang_Nej', '#Natkostnad_Ingen', '#Natkostnad_Lag'].forEach(h => {
  const s = oppna(ANDEL, h);
  lika(h + ' öppnar 2 verk om 5 MW', s.park(), ['2', '5']);
  lika(h + ' markerar förvalsknappen', s.tryckta(), [TVA]);
});
{
  const s = oppna(ANDEL, '#Natkostnad_Bas_Typfall');
  // Det är samma läge som sidans start (Bas, typfall), så adressen kortas till den utan tillägg, som i Önnerup.
  lika('adressen för sidans eget startläge kortas bort', s.location.hash, '');
  lika('10 MW ger typfall B', s.falt.natexempel.value, 'B');
}

/* ---------- Adresser med storlek ---------- */
[['#Natkostnad_Bas_Typfall_Verk_1', ['1', '4'], [ETT], 4], ['#Natkostnad_Bas_Typfall_Verk_5', ['5', '4'], [FEM], 4],
 ['#Natkostnad_Bas_Typfall_Park_3x5', ['3', '5'], [], 5], ['#Natkostnad_Ingen_Park_3x6.6', ['3', '6.6'], [], 6.6]].forEach(([h, park, tryckt, mw]) => {
  const s = oppna(ANDEL, h);
  lika(h + ' ger rätt park', s.park(), park);
  lika(h + ' markerar rätt knapp', s.tryckta(), tryckt);
  lika(h + ' räknar om fastighetsskatten', s.fskatt(), sch(mw));
  // En adress för Ingen utan fall får _Typfall, så att nätkostnaden finns kvar när läget slås på igen.
  lika(h + ' återges i adressen', s.location.hash, h.replace('#Natkostnad_Ingen_', '#Natkostnad_Ingen_Typfall_'));
});

/* ---------- De tre knapparna ---------- */
{
  const s = oppna(ANDEL, '');
  const orort = () => ['elpris', 'prisfaktor', 'kalkylranta', 'medlemsranta', 'andel-m', 'andel-q', 'specinv', 'kapfaktor', 'elhandelspaslag', 'driftpaslag', 'elomrade'].map(id => s.falt[id].value);
  const fore = orort();
  [[ETT, ['1', '4'], 4, '#Natkostnad_Bas_Typfall_Verk_1'], [FEM, ['5', '4'], 4, '#Natkostnad_Bas_Typfall_Verk_5'], [TVA, ['2', '5'], 5, ''], [FEM, ['5', '4'], 4, '#Natkostnad_Bas_Typfall_Verk_5']].forEach(([text, park, mw, hash]) => {
    s.falt.antalverk.logg.length = 0;
    s.knapp(text.split(',')[0]).klicka();
    lika('knappen ' + text + ' sätter antal och effekt', s.park(), park);
    lika('knappen ' + text + ' markeras', s.tryckta(), [text]);
    lika('knappen ' + text + ' räknar om fastighetsskatten', s.fskatt(), sch(mw));
    lika('knappen ' + text + ' ger adressen', s.location.hash, hash);
    lika('knappen ' + text + ' skickar change en gång', s.falt.antalverk.logg.filter(t => t === 'change').length, 1);
  });
  lika('knapparna ändrar inga andra val', orort(), fore);
  s.falt.antalverk.logg.length = 0;
  s.falt.fskatt1.value = '123456';
  s.knapp('Fem verk').klicka();
  lika('ett klick på den valda knappen ändrar inget, inte heller en egen fastighetsskatt', [s.falt.fskatt1.value, s.falt.antalverk.logg.length], ['123456', 0]);
}
{
  const s = oppna(ANDEL, '');
  s.falt.elomrade.value = 'SE3';
  s.knapp('Ett verk').klicka();
  lika('fastighetsskatten följer valt elområde', s.fskatt(), sch(4, 'SE3'));
}

/* ---------- Egna värden markerar ingen knapp ---------- */
{
  const s = oppna(ANDEL, '');
  s.skriv('antalverk', '3');
  lika('3 verk: ingen knapp markerad', s.tryckta(), []);
  lika('3 verk: adressen har storleken', s.location.hash, '#Natkostnad_Bas_Typfall_Park_3x5');
  s.skriv('antalverk', '5');
  lika('5 verk om 5 MW är inte knappen Fem verk, 20 MW', s.tryckta(), []);
  s.skriv('effekt', '4');
  lika('5 verk om 4 MW markerar Fem verk', s.tryckta(), [FEM]);
  s.skriv('antalverk', '2'); s.skriv('effekt', '5');
  lika('tillbaka till förvalet: markerad och ingen adress', [s.tryckta(), s.location.hash], [[TVA], '']);
}

/* ---------- Att slå på, ändra och ladda om ett nätval byter aldrig park ---------- */
{
  const parker = [[null, ['2', '5']], ['Ett verk', ['1', '4']], ['Fem verk', ['5', '4']], ['3x5', ['3', '5']]];
  parker.forEach(([val, park]) => {
    const s = oppna(ANDEL, '');
    if (val === '3x5') s.skriv('antalverk', '3');
    else if (val) s.knapp(val).klicka();
    const steg = [['natlage', 'bas'], ['natexempel', 'A'], ['natengangingar', 'nej'], ['natlage', 'hog'], ['natlage', 'ingen'], ['natlage', 'bas']];
    steg.forEach(([id, v]) => {
      s.valj(id, v);
      lika('park ' + park.join('×') + ': ' + id + ' = ' + v + ' byter inte park', s.park(), park);
      const om = oppna(ANDEL, s.location.hash);
      lika('park ' + park.join('×') + ': adressen ' + (s.location.hash || '(tom)') + ' öppnar samma park', om.park(), park);
      lika('park ' + park.join('×') + ': adressen ' + (s.location.hash || '(tom)') + ' ger samma nätläge', om.falt.natlage.value, s.falt.natlage.value);
    });
  });
  const s = oppna(ANDEL, '');
  s.knapp('Ett verk').klicka();
  s.nyAdress('#Natkostnad_Bas_Typfall');
  lika('en ny adress utan storlek i samma flik öppnar sidans park', s.park(), ['2', '5']);
}

/* ---------- Ingen återges som Ingen, nu när sidan startar i Bas (B30) ---------- */
{
  const s = oppna(ANDEL, '');
  s.valj('natlage', 'ingen');
  lika('Ingen skrivs ut i adressen', s.location.hash, '#Natkostnad_Ingen_Typfall');
  const om = oppna(ANDEL, s.location.hash);
  lika('omladdning ger Ingen igen, samma park', [om.falt.natlage.value, om.park(), om.location.hash], ['ingen', ['2', '5'], '#Natkostnad_Ingen_Typfall']);
  om.valj('natlage', 'bas');
  lika('Bas efter omladdning: typfallets belopp finns kvar och adressen blir tom', [om.falt.natfast.value, om.falt.natexempel.value, om.location.hash], ['680000', 'B', '']);
  ['#Natkostnad_Ingen', '#Natkostnad_Ingen_Verk_1', '#Natkostnad_Ingen_Park_3x5'].forEach(h => {
    const t = oppna(ANDEL, h);
    lika(h + ': läget är Ingen', t.falt.natlage.value, 'ingen');
    const igen = oppna(ANDEL, t.location.hash);
    lika(h + ': adressen ' + t.location.hash + ' ger Ingen efter omladdning', [igen.falt.natlage.value, igen.park()], ['ingen', t.park()]);
    t.valj('natlage', 'bas');
    sant(h + ': Bas därefter fyller i typfallet för parken, inte nollor', Number(t.falt.natfast.value) > 0);
  });
  const e = oppna(ANDEL, '#Natkostnad_Ingen_Exempel_A');
  lika('Ingen med valt fall behåller fallet', e.natval(), ['ingen', 'A', 'ja']);
  const f = oppna(ANDEL, '#Natkostnad_Bas_Typfall');
  lika('#Natkostnad_Bas_Typfall visar samma sak som adressen utan tillägg', [f.natval(), f.park(), f.fskatt()], [oppna(ANDEL, '').natval(), ['2', '5'], sch(5)]);
  const g = oppna(ANDEL, '#Tabell7');
  lika('ett annat ankare lämnas i fred och sidan står i Bas', [g.location.hash, g.falt.natlage.value, g.falt.natfast.value], ['#Tabell7', 'bas', '680000']);
}

/* ---------- Huvudkalkylen beter sig som förut ---------- */
const bild = {};
{
  const H = 'vindkraftskalkyl.html';
  const a = oppna(H, '');
  lika('huvudkalkylen startar med 1 verk om 4 MW', a.park(), ['1', '4']);
  lika('huvudkalkylens två knappar', a.knappar.map(k => k.text), [ETT, FEM]);
  const b = oppna(H, '#Natkostnad_Bas_Typfall_Verk_5');
  lika('huvudkalkylen: _Verk_5 ger 5 verk och effekten är oförändrad', b.park(), ['5', '4']);
  const c = oppna(H, '#Natkostnad_Bas_Typfall', f => { f.antalverk.value = '3'; });
  lika('huvudkalkylen: en adress utan _Verk_ ger 1 verk, som förut', c.park(), ['1', '4']);
  const d = oppna(H, '', f => { f.effekt.value = '6'; });
  const skatt = d.fskatt();
  d.knapp('Fem verk').klicka();
  lika('huvudkalkylen: knappen ändrar bara antal verk', [d.park(), d.fskatt()], [['5', '6'], skatt]);
  [a, b, c, d].forEach((s, i) => { bild['huvud' + i] = s.tillstand(); });
  const e = oppna(H, '');
  [['natlage', 'bas'], ['natexempel', 'A'], ['natengangingar', 'nej'], ['natlage', 'ingen']].forEach(([id, v], i) => { e.valj(id, v); bild['huvud_steg' + i] = e.tillstand(); });
  e.skriv('antalverk', '3'); bild.huvud_tre = e.tillstand();
  e.knapp('Fem verk').klicka(); bild.huvud_fem = e.tillstand();
}

/* ---------- Önnerup och Långhult behåller sin park ---------- */
['vindkraftskalkyl_Onnerup.html', 'vindkraftskalkyl_langhult.html'].forEach(f => {
  const grund = oppna(f, '');
  const park = grund.park();
  lika(f + ' har inga parkknappar', grund.knappar.length, 0);
  bild[f] = grund.tillstand();
  ['#Natkostnad_Bas_Typfall', '#Natkostnad_Bas_Exempel_A_Engang_Nej', '#Natkostnad_Ingen', '#Natkostnad_Bas_Typfall_Verk_5', '#Natkostnad_Hog_Typfall_Park_3x5'].forEach(h => {
    const s = oppna(f, h);
    lika(f + ' ' + h + ' behåller parken', s.park(), park);
    if (!/_Park_/.test(h)) bild[f + h] = s.tillstand();           // _Park_ fanns inte förut
  });
  const s = oppna(f, '');
  [['natlage', 'bas'], ['natexempel', 'A'], ['natengangingar', 'nej'], ['natlage', 'ingen']].forEach(([id, v], i) => { s.valj(id, v); bild[f + '_steg' + i] = s.tillstand(); });
  s.skriv('antalverk', '4'); bild[f + '_fyra'] = s.tillstand();
});

if (process.env.NAT_BILD) fs.writeFileSync(process.env.NAT_BILD, JSON.stringify(bild, null, 1));
if (fel) { console.log(fel + ' fel, ' + ok + ' godkända'); process.exit(1); }
console.log('ALLA TESTER OK: ' + ok + ' godkända, 0 fel');
