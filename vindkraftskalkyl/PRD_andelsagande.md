# PRD – andelsägande i vindkraft: finansiering, priser och perspektiv

**Namn:** PRD_andelsagande
**Plats:** `vindkraftskalkyl/PRD_andelsagande.md`
**Avsändare:** Kent Lundgren
**Skapad:** 2026-11-30
**Uppdaterad:** 2026-12-01
**Version:** 0.23
**Ändrat i 0.23:** flytten i [avsnitt 12.1](#121-flytten) är genomförd efter granskningen av experimentsidan (beslut B33). Energiforsks räntor 2,6 och 7,5 % beskrivs som värdena för två enskilda projekt ([avsnitt 6.9](#69-lanetid)).
**Ändrat i 0.21:** beslut B30, nätläget Bas är förval på andelsägarsidan, med förbehåll ([avsnitt 6.12](#natlage-bas-forval)). Tidigare tabeller är räknade utan nätkostnad.
**Ändrat i 0.20:** beslut B29, tre knappar för parkens storlek, att nätvalet aldrig byter park, och den löpande nätkostnaden som egen post ([avsnitt 6.12](#parkens-storlek)).
**Ändrat i 0.19:** beslut B28, spotpriser 2022–2025 och skillnaden mot kundpriset, utan ändrade antaganden ([avsnitt 6.12](#spotpriser-historik)).
**Ändrat i 0.18:** beslut B26 och B27: förklaringar på alla rader i sammanställningen och jämförelsepriset i klartext med SCB:s statistik ([avsnitt 6.12](#forklaringar-och-jamforpris)).
**Ändrat i 0.17:** beslut B25, tabellen som jämför m = q med m = 100 % vid valt q, med förklaringar ([avsnitt 6.12](#jamfor-agande)).
**Ändrat i 0.16:** beslut B23 och B24 om medlemmens summa för alla val av m och q, när procent visas, och varningen när uttaget är större än ägarandelen ([avsnitt 6.12](#formel-m-q)). Första delen är byggd ([avsnitt 12](#12-faser)).
**Status:** **Utkast, inte fryst.** Beslut som återstår står sist, i [avsnitt 17](#17-oppna-fragor).
**Typ:** Tilläggs-PRD till [vindkraftskalkylen](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl.html) (huvudversionen, GitHub Pages).

> Dokumentet säger *vad* som ska byggas och *varför*, innan kod. Det är inte en SPEC.md. Ställningstagandet till SPEC.md står i [avsnitt 14](#14-spec).
> Siffror och regler är hämtade ur angivna källor och är inte kvalitetssäkrade. Kontrollera mot källan. Räkneexemplen är illustrationer, inte råd om att köpa andelar.

---

<a id="1-bakgrund"></a>

## 1. bakgrund [#](#1-bakgrund)

**Frågan.** En vindkraftspark kräver stort kapital när den byggs. Kan blivande andelsägare stå för en del av det, vad får de för pengarna, och håller det för deras förening över tiden? PRD:n ska göra det möjligt att pröva frågan **redan när parken planeras**.

**Varför dagens kalkyl inte räcker.** Andelsägarfliken räknar andelsägaren vid sidan av parken. Insatsen hänger inte ihop med vad parken kostar, kapitalet räknas två gånger och det syns inte vad andelsägarnas pengar finansierar ([avsnitt 4](#4-nulage)).

**Idén.** Andelsägarnas förening köper parken nyckelfärdig och äger hela den. Insatserna minskar det som annars måste lånas. Allt syns i föreningens balansräkning ([avsnitt 6.2](#62-agande)).

**Grundexemplet.** En park på 10 MW kostar 120 miljoner kronor. Medlemmarnas insatser står för hälften, 60 miljoner, och föreningen lånar 60 miljoner. Hälften av elen går till medlemmarna. Parken kan då ses som två delar:

- **Medlemsdelen** betalas med insatserna. Medlemmarna köper dess el till föreningens kostnad.
- **Marknadsdelen** bär i grundexemplet lånet. Dess el säljs på marknaden. Överskott och underskott tillhör föreningen och därmed medlemmarna.

Fördelningen ska gå att ändra, till exempel så att andelsägarna betalar hela parken och ändå säljer hälften av elen.

**Så räknas kapitalet.** Varje del har sin egen **kalkylränta**, och ingen bankränta anges för sig. Förvalet är 0 % för medlemsdelen och 5,2 % real för marknadsdelen. Vid 0 % får medlemmen sin avkastning genom att **elen blir billigare**.

**Frågorna som kalkylen ska besvara:**

1. Vad kostar det att bli andelsägare? ([6.7](#67-naturlig-insats) och [6.12](#612-per-elomrade))
2. Vad kostar elen i mitt elområde, hur förhåller sig priset till spotpriset och hur säkert är det? ([6.12](#612-per-elomrade) och [avsnitt 7](#7-priser))
3. Vilken avkastning ger insatsen? ([6.12](#612-per-elomrade))
4. Håller det för föreningen, också marknadsdelen? ([6.8](#68-tva-delar) och [6.12](#612-per-elomrade))
5. Finns rätten till el kvar när verken är uttjänta, och räcker sparandet? ([6.11](#611-leva-vidare))

**Det viktigaste hittills, med de antaganden som anges i [6.12](#612-per-elomrade):** ett lågt pris på andelsel visar inte att helheten går ihop. Marknadsdelen når sitt avkastningskrav i SE4, ungefär i SE3 men inte i SE1 och SE2. Medlemspriset och marknadsdelens utfall ska därför visas tillsammans.

**Gränsen.** Kalkylen visar om avkastningskraven nås, **inte om kassan räcker till ett lån**. Den är ett räkneverktyg, inte ett erbjudande eller råd.

Ett typhushåll används i en del exempel: förbrukning 5 000 kWh per år, varav andelar motsvarar 2 500 kWh.

<a id="2-mal"></a>

## 2. mål och icke-mål [#](#2-mal)

**Mål**

1. Kalkylen visar **föreningens balansräkning** vid start: hur parken finansieras med medlemsinsatser och banklån.
2. Kalkylen visar **vad andelsägaren får för sitt kapital**: pris, elmängd, avkastning i kronor, procent och öre/kWh (B17), risk och återbetalning.
3. De olika priserna ([avsnitt 7](#7-priser)) hålls isär och namnges lika överallt.
4. Läsaren får veta hur medlemspriset byggs upp och **vad projektören tar betalt** för projektering och projekt ([avsnitt 6](#6-modell)).
5. Andra former av andelsägande än kooperativ beskrivs och jämförs ([avsnitt 5](#5-agarformer)).
6. Med medlemsinsatser 0 % och samma indata, också kalkylräntan, blir alla nyckeltal för investeraren identiska med dagens. Medlemsdelens kalkylränta ändrar dem aldrig (B16).
7. Kalkylen visar **föreningens inriktning efter verkens livslängd** och om det planerade sparandet räcker till den (B13).
8. Kalkylen visar **medlemsdelen och marknadsdelen var för sig**, med var sin kalkylränta (B11, B16).

**Icke-mål (första versionen)**

- Ingen juridisk eller skattemässig bedömning av ett visst upplägg. PRD:n anger vilka frågor en jurist behöver svara på.
- Inget erbjudande om andelar, ingen teckningslista och inga personuppgifter. Kalkylen är ett räkneverktyg.
- Ingen återgivning av en enskild förenings villkor som om de gällde andra.
- Ingen modell av elförbrukningen per timme. Första versionen räknar per år.
- Ingen kontroll av kassan mot ett lån: ingen bankränta, lånetid eller balansräkning år för år (B16).
- Ingen ändring av ver2 eller ver3 (Vercel-apparna).

<a id="3-beslut"></a>

## 3. beslut redan tagna [#](#3-beslut)

Tabell 1. Beslut vid planeringen 2026-11-30 [#](#tabell-1)

<a id="tabell-1"></a>

| nr | fråga | beslut |
|---|---|---|
| B1 | Underlag om SVEF | Gislaved Energis sida om vindandelar och en skärmbild från svef.nu. Uppgifter därutöver är öppna frågor. |
| B2 | Ägarformer | Fler former än kooperativ ska kartläggas och jämföras. SVEF är en form bland flera. |
| B3 | Fast pris | Båda ska kunna väljas: ett pris som styrelsen kan ändra, och ett avtalat fast pris i ett valt antal år. |
| B4 | Var det byggs | Först i en ny kopia av huvudkalkylen. Därefter förs det in i den gemensamma kärnan så att Långhult och Önnerup får samma sak, med 0 % förvalt. |
| B5 | Grundform | **Form C:** föreningen äger hela parken, och balansräkningen visar både medlemsinsatser och banklån. Övriga former står kvar för senare utveckling. |
| B6 | Projektörens roll | Projektören **säljer nyckelfärdigt** till föreningen. Vad projektören tar för projektering och projekt visas för sig, i miljoner kronor per MW. |
| B7 | Andel medlemsel | Förvalet för q, andelen av produktionen som blir medlemsel, är **50 %**. Läsaren kan ändra det. |
| B8 | Vilket pris visas först | **Rent elpris**, utan energiskatt, moms och nätavgift, så att det kan jämföras med spotpriset. Slutkostnaden med skatt och moms visas därefter. |
| B9 | Prisprincip | Förvalet är **stabilt pris** efter produktionens kostnad. Överskott och underskott går till föreningens eget kapital. |
| B10 | Förval för finansiering och medlemsel | **Medlemmarnas andel av kostnaden motsvarar deras andel av elen.** Förvalet är m = 50 %, banklån 50 % och q = 50 %. q följer m tills läsaren ändrar q. |
| B11 | Halvorna hålls isär | Parken räknas som en **medlemsdel** och en **marknadsdel**. I förvalet hör lånet till marknadsdelen, och dess kostnad ska rymmas i marknadsdelens kalkylränta. Drift och andra gemensamma kostnader delas efter delarnas storlek ([avsnitt 6.8](#68-tva-delar)). |
| B12 | Banklånet i kalkylen | **Ersatt av B16.** |
| B13 | Föreningen som lever vidare | PRD:n och kalkylen ska ta med inriktningen att föreningen vill finnas kvar efter verkens livslängd. Kalkylen ska visa vilken inriktning föreningen har, hur bindande den är och **om det planerade sparandet räcker**. Kassan kontrolleras inte (B16) ([avsnitt 6.11](#611-leva-vidare)). |
| B14 | Förval för inriktningen | Förvalet är **förnya produktionen**. Att insatsen bevaras och att produktionen kan förnyas är två mål som mäts och visas **var för sig** ([avsnitt 6.11](#611-leva-vidare)). |
| B15 | Förval per elområde | Kalkylen räknar fram insats och pris på andelsel per SE1–SE4 och visar priset mot spotpriset. **Arrende och närboendeersättning ingår i priset,** räknade på det antagna spotpriset vid start ([avsnitt 6.12](#612-per-elomrade)). |
| B16 | Två kalkylräntor, ingen bankränta | Medlemsdelen och marknadsdelen har **var sin kalkylränta**. Kalkylen har inget fält för bankränta, lånetid eller amortering. Är en del lånefinansierad ska dess kalkylränta bland annat täcka bankräntan. Förval: **0 % real** för medlemsdelen och **5,2 % real** för marknadsdelen ([avsnitt 6.9](#69-lanetid)). |
| B17 | Medlemmens avkastning | Kalkylen visar tydligt vad medlemmen får på insatt kapital, i **kronor, procent och öre/kWh**. Vid 0 % kommer avkastningen som **lägre elpris** ([avsnitt 6.12](#612-per-elomrade)). |
| B18 | En första del byggs nu | Kodningen får börja medan underlaget i fas 1 samlas in. Innehållet står i [avsnitt 12](#12-faser). Antaganden som väntar på underlag märks på sidan. |
| B19 | Publicering av första delen | Sidan publiceras så att den går att följa på sin egen adress och är märkt som utkast. Den länkas från menyn Kalkyler och startsidan först när den är komplett. |
| B20 | Arrende och närboendeersättning i första delen | De är **låsta vid spotpriset vid start.** Första delen visar år 1, och sidan säger att avstämningen mot senare utfall inte är bestämd ([fråga Ö25](#17-oppna-fragor), avgörs före fas 2). |
| B21 | Energiskatten (G6) | Rättas för sig i de tre kalkylerna före andelsägarsidan: förval 36,0 öre/kWh, 2026 års skattesats. |
| B22 | Målgrupp | **Hushåll** kommer först. |
| B23 | Summan för alla val av m och q | **En allmän formel:** lägre elpris plus marknadsdelens resultat, per 1 000 kWh medlemsel. Kronor och öre/kWh visas för alla val med medlemsel (q över 0). **Procent visas bara när m är minst lika med q och m är över 0,** annars visas en förklaring ([avsnitt 6.12](#formel-m-q)). |
| B24 | Ägande och uttag | Det naturliga är att **ägarandelen motsvarar uttaget (q = m),** förvalet. q mindre än m är ett rimligt val. **q större än m är tillåtet men ger en tydlig varning** ([avsnitt 6.12](#formel-m-q)). |
| B25 | Jämförelsen mellan att äga uttaget och att äga allt | Sidan visar en tabell, **m = q mot m = 100 % vid valt q,** med insats, summa första året, avkastning och skillnaden, och förklarar varje begrepp och värde vid hovring, fokus och tryck. Kolumnerna följer valt q, inte valt m ([avsnitt 6.12](#jamfor-agande)). |
| B26 | Förklaringar i sammanställningen | Varje rad har en förklaring med uträkningen i aktuella tal. De gemensamma raderna ligger i kärnan och gäller alla kalkyler. Resultaten ändras inte ([avsnitt 6.12](#forklaringar-och-jamforpris)). |
| B27 | Jämförelsepriset i klartext | Jämförelsepriset visas i klartext vid elhandelspåslaget, med en tabell över SCB:s priser 2022–2025 och dess förbehåll. Förvalet 68 öre i SE4 är oförändrat ([avsnitt 6.12](#forklaringar-och-jamforpris)). |
| B28 | Spotpriser för förståelsen | Sidan visar spotpriset 2022–2025 och skillnaden mot SCB:s kundpris samma år, med valt elområde markerat. **Antaganden och beräkningar ändras inte** ([avsnitt 6.12](#spotpriser-historik)). |
| B29 | Parkens storlek och nätkostnaden | Tre knappar (2 × 5 MW som förval, 1 × 4 MW och 5 × 4 MW) som sätter både antal och effekt. Ett nätval byter aldrig park, och en nätadress utan storlek öppnar 2 × 5 MW. Den löpande nätkostnaden är en egen post bland prisets delar ([avsnitt 6.12](#parkens-storlek)). |
| B30 | Nätläget Bas som förval | Andelsägarsidan startar i nätläget Bas med parkens typfall, med synliga förbehåll: bara löpande nätkostnad, fallets område och antaganden, och nettot som skillnad mellan två belopp. Tidigare tabeller är räknade utan nätkostnad ([avsnitt 6.12](#natlage-bas-forval)). |
| B31 | Flytten till huvudkalkylen | Den byggda första delen flyttas till **huvudkalkylen och Önnerup**, med **0 % andelsägare som förval** (m = q = 0). Långhult tas i ett senare steg. Experimentsidan **granskas med nya ögon först**, och fynden redovisas innan huvudkalkylen ändras ([avsnitt 12.1](#121-flytten)). |
| B32 | Huvudkalkylens förval och förvalsknappar | Förvalet blir 2 × 5 MW, real kalkylränta 5,2 %, prisfaktor 0,9 (SE4), nätläget Bas och fastighetsskattens schablon. **Ursprungsvärdena väljs med en knapp,** så att läsaren kan jämföra med den [ursprungliga kalkylen](https://kentlundgren.se/kalkyler/vindkraftskalkyl.html). |
| B33 | Fynden i granskningen | Rättas i samma steg som flytten: synligt förbehåll om att medlemselen kan kosta mer att köpa in än föreningen får för sin el; vad procenttalet utelämnar och hur lånet påverkar det; ny adress till Vattenfalls tariff och en rad om att fall A, B, I och J gäller 2026; varningen vid q större än m följer medlemsräntan; ”förenklad” real avkastning; återbetalningen kallas inte förnyelseavsättning; Energiforsks räntor beskrivs rätt; fyra gränsfall. **Modellen och talen är oförändrade.** 2027 års tariff är inte införd. |

<a id="4-nulage"></a>

## 4. vad kalkylen gör i dag [#](#4-nulage)

Andelsägarfliken räknar i [`berakningar.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/berakningar.js) (avsnitt 3.8 i koden):

- elmängd = antal andelar × kWh per andel
- självkostnad per kWh = **investerarens** kostnad per kWh + föreningens driftpåslag
- marknadspris = (spotpris för hushållsel + elhandelspåslag + energiskatt) × (1 + moms)
- besparing = elmängd × (marknadspris − självkostnad)
- nettoresultat = besparing − insats × projektets kalkylränta

Med huvudkalkylens förvalda värden (version 1.39 på den publicerade sidan, läst 2026-11-30): 10 andelar, 10 000 kWh/år, insats 60 000 kr, självkostnad 0,63 kr/kWh, marknadspris 1,38 kr/kWh, besparing 7 550 kr/år och netto 260 kr/år. Med energiskatten 0,36 kr/kWh (B21, version 1.40 av huvudkalkylen) blir marknadspriset 1,30 kr/kWh, besparingen 6 700 kr/år och netto −590 kr/år.

Tabell 2. Brister som den nya modellen ska rätta [#](#tabell-2)

<a id="tabell-2"></a>

| nr | brist | varför det spelar roll |
|---|---|---|
| G1 | **Kapitalet räknas två gånger.** Självkostnaden bygger på investerarens kostnad per kWh, som innehåller annuiteten på hela investeringen. Dessutom betalar andelsägaren en insats och belastas med dess alternativkostnad. | Betalar andelsägarna en del av investeringen ska priset inte samtidigt täcka räntan på samma del. |
| G2 | **Insatsen hänger inte ihop med investeringen.** Förvalet 6 000 kr per 1 000 kWh är 6,00 kr per årlig kWh. Parkens investering är 3,70 kr per årlig kWh (48 miljoner kronor och 12 965 MWh/år). | Andelsägarna kan i kalkylen betala mer än anläggningen kostar. |
| G3 | **Elmängden jämförs inte med produktionen.** | Antalet andelar kan bli större än vad parken producerar. |
| G4 | **Arrende, närboendeersättning, fastighetsskatt och bygdemedel ingår inte i självkostnaden.** De dras först i investerarens överskott. | En förening som äger verket får själv betala dem. |
| G5 | **Två spotpriser utan förklaring.** Fältet för anläggningen och fältet för hushållsel är båda förvalda till 0,60 kr/kWh. När elområdet väljs byts anläggningens pris men inte hushållets (`fyllElomradeStandard` i [`kalkylkarna.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/kalkylkarna.js)). | Läsaren vet inte vilket spotpris som gäller för andelsägaren. Efter ett byte av område räknar andelsägarfliken kvar på 0,60. |
| G6 | **Energiskattens förval.** Skattesatsen för 2026 är 36,0 öre/kWh exkl. moms ([Skatteverket, u.å.](https://www.skatteverket.se/foretag/skatterochavdrag/punktskatter/energiskatter/skattpael)). Förvalet 0,428 kr/kWh är skattesatsen för 2024. Förvalet 0,36 finns i version 1.40 av huvudkalkylen och Önnerup och 1.20 av Långhult (B21). Vercel-apparnas egna kopior har 0,428. | Med 0,428 blir marknadspriset och besparingen för höga: 1,38 mot 1,30 kr/kWh. |
| G7 | **Insatsens återbetalning saknas** i hushållets nuvärde. | Nuvärdet blir för lågt om insatsen betalas tillbaka, och risken att den inte gör det syns inte. |
| G8 | **Hushållet har samma avkastningskrav som projektet.** | Ett hushåll jämför med sitt eget alternativ, till exempel att amortera eller spara. |

G6 är fristående från andelsmodellen.

<a id="5-agarformer"></a>

## 5. former av andelsägande [#](#5-agarformer)

Sökningen 2026-11-30 var ett urval i Sverige, Danmark, Tyskland, Nederländerna, Belgien och Storbritannien. Den är inte heltäckande. [Tabell 9](#tabell-9) visar exempel där en förening eller ett kooperativ äger vindkraften.

Tabell 3. Former, med exempel [#](#tabell-3)

<a id="tabell-3"></a>

| nr | form | vad andelsägaren får | exempel och källa |
|---|---|---|---|
| F1 | **Kooperativ med förutbestämt medlemspris** | Rätt att köpa en viss mängd el per år till ett pris som föreningen bestämmer | SVEF, via [Gislaved Energi (u.å.)](https://www.gislavedenergi.se/el/elhandel/vindandelar/): 1 andel = 100 kWh/år. [Dalavind (2024)](https://dalavind.se/2024/04/08/privatpersoner-kommer-kunna-investera-i-vindkraft-i-orsa-och-ljusdal/) om Dala Vindkraft ekonomisk förening, som säljer el till ett förutbestämt pris. |
| F2 | **Kooperativ med andel av verklig produktion och årlig driftsavgift** | Sin kvotdel av årets produktion. Medlemmen betalar en driftsavgift som stämman beslutar | [Kvarkenvinden (2026)](https://kvarkenvinden.se/foreningen/medlemskap/): målproduktion 1 000 kWh per andel och år, rekommenderat innehav cirka 90 % av förbrukningen. |
| F3 | **Pris som en procentsats av spotpriset** | Rabatt som följer marknaden | [Falkenberg Energi (u.å.)](https://www.falkenberg-energi.se/elhandel/bra-miljoval/vindkraft/vindandelar/): andel 10 000 kr för 1 000 kWh/år, till halva bolagets rörliga månadsmedelpris enligt nuvarande prismodell. Sidan anger att besparing och återbetalning av insatsen inte är garanterade. |
| F4 | **Förening för företag eller bostadsrättsföreningar, med pris på marknadsnivå** | El till ett pris för ett år i taget, satt efter marknadspriset för att undvika förmånsbeskattning | [HSB Vind Umeå (u.å.)](https://www.hsb.se/norr/brf/hsb-vind/faq/) och [HSB Vind Umeå (2023)](https://www.hsb.se/contentassets/19631bd45d6f456bab9217d53e29ae69/hsb-vind-broschyr-2023-04-06.pdf): andel 6 600 kr, 1 000 kWh/år i 25 år enligt frågesidan, elpris 92 öre/kWh för 2023 enligt broschyren. |
| F5 | **Delägande i verk eller park genom bolag** | Del av överskottet, inte el | [Slättens Vind (u.å.)](http://www.slattensvind.se/vindparker/): bolaget äger verk i fyra former, bland annat helägda, delägda med markägare och andelar i park, där överskottet efter driftkostnader betalas ut till ägarna. För Storbritannien nämner [Energy4All (u.å.)](https://energy4all.co.uk/shared-ownership-consultation-response/) en förening som har en andel i intäkterna från en vindpark. |
| F6 | **Lagstadgad rätt att köpa andel i projektbolaget** | Delägande till kostpris, för boende i närheten | Danmark: minst 20 % till kostpris, förtur inom 4,5 km. Ordningen upphörde för anläggningar med bygglov från 2020-06-01 ([Energistyrelsen, u.å.](https://ens.dk/ansvarsomraader/stoette-til-vedvarende-energi/fremme-af-udbygning-med-vindmoeller/koeberetsordningen)). Mecklenburg-Vorpommern: minst 20 % av andelarna i projektbolaget, högst 500 euro per andel. Lagen gjordes om i mars 2026 så att kommun och projektör kan förhandla om formen, för verk med tillstånd efter 2026-04-29 ([LEKA MV, 2026](https://www.leka-mv.de/buegem-mv/)). |
| F7 | **Mål om lokalt ägande** | Beror på projektet | Nederländerna: strävan mot 50 % lokalt ägande av ny vind och sol på land, inte ett krav ([HIER, u.å. a](https://www.hier.nu/participatie-en-lokaal-eigendom/50-lokaal-eigendom-veelgestelde-vragen); [RVO, u.å.](https://www.rvo.nl/onderwerpen/windenergie-op-land/nationaal-beleid)). |
| F8 | **Lån från boende till projektet** (efterställt lån, obligation, gräsrotsfinansiering) | Ränta och återbetalning, ingen el och ingen rösträtt | Tyskland: efterställda lån på oftast 250–10 000 euro i 3–10 år. Källan nämner också obligationer och gräsrotsfinansiering ([EnBW, u.å.](https://www.enbw.com/unternehmen/themen/windkraft/windpark-beteiligung.html)). Källan anger hög förlustrisk vid konkurs för efterställda lån. EnBW säljer själv sådana lån. |
| F9 | **Långt elavtal utan insats** | Fast eller prisreglerad el i 15–20 år, kapitalet ligger i elpriset | Förslag som alternativ till lagstadgat ägande ([Energimyndigheten, 2021, s. 21](https://www.energimyndigheten.se/globalassets/fornybart/strategi-for-hallbar-vindkraftsutbyggnad/atgarder-for-lokal-nytta-vid-vindkraftsetableringar_20210218.pdf#page=21)). |
| F10 | **Förskottsbetald el** (PRD:ns eget förslag att utreda) | Betalar en del av kapitalet i förväg och får el till lägre pris under avtalstiden | Ingen källa. Se [fråga Ö5](#17-oppna-fragor). |

Inte ägande: **intäktsdelningen till närboende** enligt [lagen (2026:1113)](https://data.riksdagen.se/dokument/sfs-2026-1113.html) ger en årlig ersättning utan insats. Den räknas redan i fliken Närboende och ska hållas åtskild från andelsägandet. En närboende kan vara båda.

**Bakgrund om utvecklingen.** Omkring 10 % av den svenska vindkraften var andelsägd 2009 och under 2 % 2015. Rapporten nämner Skatteverkets beslut 2008 om uttagsbeskattning, svagt intresse, att kunderna inte kände till möjligheten, upplevd kostnad och större parker med större ägare som möjliga förklaringar ([Energimyndigheten, 2021, s. 19–20](https://www.energimyndigheten.se/globalassets/fornybart/strategi-for-hallbar-vindkraftsutbyggnad/atgarder-for-lokal-nytta-vid-vindkraftsetableringar_20210218.pdf#page=19)). Samma rapport lyfter att en liten delägare i en stor park kan behöva skjuta till mer kapital om det går dåligt (s. 21).

**Två indelningar används, och de svarar på olika frågor.** F1–F10 beskriver upplägg som finns eller kan prövas, främst vad andelsägaren får. A–D i [avsnitt 6.2](#62-agande) beskriver vem som äger och finansierar parken.

**Förslag:** F1 räknas först (B1, B2). Kalkylen byggs så att formen styr **fyra egenskaper**, i stället för att varje form får egen kod:

1. Vad får ägaren: el, andel i överskott eller ränta?
2. Hur sätts priset: styrelsebeslut, avtal, procent av spot, självkostnad?
3. Kan kapitalet krävas tillbaka, och när?
4. Har ägaren rösträtt och risk för mer kapital?

Då täcks F1, F2, F3, F9 och F10 av samma elprismodell. F5 och F8 behöver egna resultatrader och kommer i en senare fas.

<a id="svef"></a>

### SVEF som första exempel [#](#svef)

Två källor, båda från 2026-11-30:

- [Gislaved Energi (u.å.)](https://www.gislavedenergi.se/el/elhandel/vindandelar/), som samarbetar med SVEF.
- [SVEF (u.å.)](https://www.svef.nu/), startsidan, genom en skärmbild av avsnittet om vindandelar och elpris. Resten av webbplatsen ingår inte i underlaget.

Tabell 4. SVEF:s förbestämda medlemspris, öre/kWh inklusive moms [#](#tabell-4)

<a id="tabell-4"></a>

| elområde | [SVEF (u.å.)](https://www.svef.nu/), visat 2026-11-30, utan datum för priset | [Gislaved Energi (u.å.)](https://www.gislavedenergi.se/el/elhandel/vindandelar/), från 2026-12-01 | skillnad |
|---|---|---|---|
| SE1 och SE2 | 25 | 25 | 0 % |
| SE3 | 55 | 80 | +45 % |
| SE4 | 67,5 | 130 | +93 % |

**Höjningen:** medlemspriset höjs från 2026-12-01 med 62,5 öre/kWh i SE4 och 25 öre i SE3, inklusive moms. SE1 och SE2 ändras inte ([Gislaved Energi, 2026](https://www.gislavedenergi.se/nyheter/alla-vara-kunder-som-ar-andelsagare-i-evig-el/), nyhet 2026-11-18 till medlemmarna i Evig El, med hänvisning till SVEF:s webbplats). Det stämmer med skillnaden mellan de två kolumnerna.

**Angivet skäl, återgivet med egna ord** ([Gislaved Energi, 2026](https://www.gislavedenergi.se/nyheter/alla-vara-kunder-som-ar-andelsagare-i-evig-el/)): elen har blivit kraftigt dyrare de senaste månaderna, framför allt i södra Sverige, och föreningens **inköpskostnad** har under perioder legat betydligt över medlemspriset. Höjningen ska säkra föreningens ekonomi. Ambitionen är att kunna sänka priset när förutsättningarna blir bättre. Hur det hänger ihop förklaras i [avsnitt 7.5](#75-prisbildning).

- En andel kostar 1 400 kr och ger rätt till 100 kWh medlemsel per år ([SVEF, u.å.](https://www.svef.nu/)). För typhushållets 2 500 kWh är det 25 andelar och 35 000 kr till det priset.
- Föreningen bildades 1998 och har numera även solcellsparker. Den beskriver att den fortsätter att investera i ny förnybar elproduktion ([SVEF, u.å.](https://www.svef.nu/)).
- Det finns två modeller: **förbestämt medlemspris** och **kvartsmedlemspris** (medlemmens eget månadsmedel, räknat på uttaget per kvart, minus föreningens rabatt; priset blir aldrig negativt).
- SVEF:s styrelse bestämmer det förbestämda priset **och när det ändras**.
- Andelarna fördelas över året med en procentsats per månad. Det som inte används förs vidare till nästa månad och nollställs vid årsskiftet. Fördelningen ändras från 2027-01-01.
- Andelar kan köpas nya av SVEF eller av en medlem som säljer.

Det förbestämda priset är alltså **inte garanterat under en bestämd tid** enligt [Gislaved Energi (u.å.)](https://www.gislavedenergi.se/el/elhandel/vindandelar/). Det är skillnaden mellan de två lägena i beslut B3.

<a id="foreningar"></a>

### priser hos andra föreningar [#](#foreningar)

Priserna är de som respektive sida visade 2026-11-30. Sidorna anger inte alltid datum, och sökningen är ett urval.

Tabell 5. Medlemspris för andelsel hos fem föreningar [#](#tabell-5)

<a id="tabell-5"></a>

| förening | hur priset sätts | pris, öre/kWh **exkl. moms** | andelens pris per 1 000 kWh och år | källa |
|---|---|---|---|---|
| SVEF | förbestämt pris | från 2026-12-01: SE1–SE2 20, SE3 64, SE4 104. Dessförinnan visat: 20, 44, 54 | 14 000 kr | [SVEF (u.å.)](https://www.svef.nu/); [Gislaved Energi (u.å.)](https://www.gislavedenergi.se/el/elhandel/vindandelar/). Omräknat från priser inklusive moms |
| Dala Vindkraft | pris som styrelsen satt, plus personlig profiljustering | 72, plus profiljustering | 5 300 kr (Hedbodberget) | [Dala Vindkraft (u.å.)](https://dalavindkraft.se/lonsamhetskalkyl/) |
| Vallerstad Vind | självkostnad som styrelsen räknar fram, 2026 | SE3 24, SE4 40 | 5 900 kr, priset som sattes för en andel | [Vallerstad Vind (u.å.)](https://vallerstadvind.se/) |
| Varbergsortens Vind | 75 % av elbolagets månadspris från 2026-09-01 (tidigare 85 %) | följer månadspriset | 5 000 kr vid bildandet | [Varbergsortens Elkraft (u.å.)](https://vbgelkraft.se/vindandelar/) |
| Falkenbergs Vindkraft | 50 % av rörligt månadsmedelpris | följer månadspriset | 10 000 kr | [Falkenberg Energi (u.å.)](https://www.falkenberg-energi.se/elhandel/bra-miljoval/vindkraft/vindandelar/) |

**Priserna går inte att jämföra rakt av.** Vad som ingår skiljer sig, elområdet skiljer sig och andelarna har kostat olika mycket. Dala Vindkraft skriver att priset tar hänsyn till bland annat underhåll, försäkring, nedmontering och uttagsbeskattningen. Föreningens egen kalkyl, med Dalakrafts rörliga pris för 2024 i SE3, visar −100 kr per andel och år jämfört med det rörliga priset ([Dala Vindkraft, u.å.](https://dalavindkraft.se/lonsamhetskalkyl/)).

Tabell 6. Vad insatsen kostar per kWh, om hushållet räknar 4 % ränta på den (antagande) och andelen kan säljas för samma pris [#](#tabell-6)

<a id="tabell-6"></a>

| förening | insats per 1 000 kWh och år | ränta, öre per kWh |
|---|---|---|
| SVEF | 14 000 kr | 56 |
| Falkenbergs Vindkraft | 10 000 kr | 40 |
| Vallerstad Vind | 5 900 kr | 24 |
| Dala Vindkraft | 5 300 kr | 21 |
| Varbergsortens Vind (pris vid bildandet) | 5 000 kr | 20 |

Går andelen inte att sälja för samma pris blir kostnaden högre. Ett pris vid starten säger inte vad en andel kostar i dag. Kalkylen ska därför visa **två tal**: priset per kWh och kostnaden för insatsen per kWh. Räntan är pengar som hushållet går miste om. Den ska läggas ihop med eller jämföras mot priser **med moms**, inte mot priser utan moms ([6.12](#612-per-elomrade)).

<a id="form-c-exempel"></a>

### exempel på form C [#](#form-c-exempel)

**SVEF.** Tillgängliga uppgifter pekar på form C: föreningen har egna vindkraftverk och har finansierat dem med både lån och medlemskapital. En artikel anger att föreningen tog tre nya verk på 3,5 MW i drift våren 2021, att den betalade av samtliga lån under 2022, och att strategin är att producera minst dubbelt så mycket el som medlemselen kräver ([Malmberg, 2023](https://matochklimat.nu/vindkraftskooperativet-som-gar-mot-strommen/)). Samma artikel återger att överskottet ger föreningen en marginal när den får mindre betalt för såld el än den betalar för medlemsel. SVEF:s balansräkning är inte läst, så dagens lån är inte kända ([fråga Ö21](#17-oppna-fragor)).

**Dala Vindkraft, med balansräkningen.** Föreningen har sju vindkraftverk. Årsredovisningen visar hur form C ser ut efter många års drift:

Tabell 7. Dala Vindkraft ekonomisk förening 2024-12-31, miljoner kronor, avrundat ([Dala Vindkraft, 2025, s. 6–7](https://dalavindkraft.se/wp-content/uploads/2025/04/AR-Dala-Vindkraft-Ek-forening-2024-revisionsberattelsen-signerad.pdf#page=6)) [#](#tabell-7)

<a id="tabell-7"></a>

| tillgångar | belopp | eget kapital och skulder | belopp |
|---|---|---|---|
| vindkraftverk | 36,4 | medlemsinsatser | 110,3 |
| andra långfristiga fordringar | 17,5 | reservfond | 1,6 |
| kortfristiga fordringar | 5,4 | ansamlat resultat, inklusive årets | −25,7 |
| kassa och bank | 29,3 | **summa eget kapital** | **86,3** |
| | | kortfristiga skulder | 2,3 |
| **summa** | **88,6** | **summa** | **88,6** |

- Balansräkningen har **inga långfristiga skulder**. Soliditeten är 97 % (flerårsöversikten).
- Eget kapital är 86,3 mot insatser på 110,3, alltså **78 %**. Tidigare förluster har tärt på kapitalet. Det visar att en insats i form C kan minska i värde.
- Medlemselen kostade 48 öre/kWh inklusive moms 2020–2022 och 95 öre 2023–2024 (flerårsöversikten).
- Styrelsen anger att den sålda elen ger relativt låg ersättning medan inköpen under vindstilla perioder är dyra ([Dala Vindkraft, 2025, s. 2](https://dalavindkraft.se/wp-content/uploads/2025/04/AR-Dala-Vindkraft-Ek-forening-2024-revisionsberattelsen-signerad.pdf#page=2)). Det är samma mekanism som i [avsnitt 7.5](#75-prisbildning).
- Styrelsen anser att priset är marknadsmässigt när kapitalkostnaden räknas med och vill därför inte uttagsbeskattas. För 2024 gav styrelsens beräkning ingen uttagsbeskattning.

Tabell 8. Vad medlemselen kostade Dala Vindkraft 2024, öre per kWh medlemsförbrukning (22 996 MWh), egen beräkning ur årsredovisningen ([Dala Vindkraft, 2025](https://dalavindkraft.se/wp-content/uploads/2025/04/AR-Dala-Vindkraft-Ek-forening-2024-revisionsberattelsen-signerad.pdf#page=5)) [#](#tabell-8)

<a id="tabell-8"></a>

| post | öre/kWh |
|---|---|
| inköp av el | 30,4 |
| övriga externa kostnader | 24,8 |
| avskrivningar | 33,8 |
| avgår: försäljning av överskott, nätnytta och elcertifikat | −16,9 |
| avgår: ränteintäkter | −3,8 |
| **nettokostnad** | **68,3** |
| medlemmarnas betalning för el | 77,3 |
| **överskott** | **9,0** |

Divisionen med förbrukningen är en förenkling. Produktionen var 29 594 MWh. Tabellen är **förebilden för hur kalkylen ska dela upp medlemspriset**. Räntan på medlemmarnas insatser syns inte i den, eftersom insatser inte har någon räntekostnad i resultaträkningen.

Tabell 9. Exempel utanför Sverige [#](#tabell-9)

<a id="tabell-9"></a>

| exempel | ägande och finansiering | vad medlemmen får | källa |
|---|---|---|---|
| Westmill, Storbritannien, fem verk | Kooperativet finansierade parken med andelar och banklån. Prospektet 2005 sökte högst 3,6 miljoner pund och angav ett möjligt lån på upp till 2,4 miljoner pund i tio år med parken som säkerhet. Webbplatsen anger 7,3 miljoner pund från andelar och lån. **Tydligt exempel på C** | medlemskap och ekonomisk del i kooperativet | [Westmill Wind Farm Co-operative (2005)](https://westmillenergy.coop/wp-content/uploads/2024/12/Share_Prospectus_Westmill.pdf); [Westmill Energy (u.å.)](https://westmillenergy.coop/about/westmill-wind/) |
| Ecopower, Belgien | Medlemmarna köper andelar, för högst 5 000 euro, och pengarna finansierar bland annat vindkraft. 72 550 medlemmar 2024 | el från kooperativet, en röst per medlem, eventuell utdelning efter beslut | [Interreg Europe (u.å.)](https://www.interregeurope.eu/good-practices/ecopower-cooperative-success-story-in-harvesting-wind-belgium) |
| Middelgrunden, Danmark | Kooperativet äger 10 av parkens 20 verk. Dess del är 40 500 andelar om 1 000 kWh/år, som kostade 4 250 danska kronor och betalades fullt i förskott | del av intäkten från elen, som säljs på nätet | [Larsen et al. (2005)](https://www.middelgrunden.dk/wp-content/uploads/2021/03/Artikel-Copenhagen-Offshore-7-Middelgrund.pdf) |
| Windpark Krammer, Nederländerna, 34 verk och 102 MW | Två kooperativ äger tillsammans 60 % genom holdingbolag. Parkbolaget tog 2017 projektfinansiering på högst 164,9 miljoner euro från fyra banker. Medlemmar och boende har också lånat ut pengar genom obligationer | ägande genom kooperativet, ränta för den som köpt obligationer | [HIER (u.å. b)](https://www.hier.nu/voorbeelden-van-collectieve-windprojecten/windpark-krammer-het-grootste-cooperatieve-energieproject); [Windpark Krammer (2021)](https://www.windparkkrammer.nl/wp-content/uploads/2021/05/20210519-Prospectus-obligatielening-2021-Windpark-Krammer.pdf) |

Middelgrunden och Krammer visar att en förening kan äga **en del av en park**. Sett från föreningen är det samma modell som C: tillgångarna är det den äger, finansierade med insatser och eventuella lån. Skillnaden mellan A och C ligger i hur stor del av parken föreningen äger.

<a id="6-modell"></a>

## 6. finansieringsmodellen [#](#6-modell)

### 6.1 två saker som måste hållas isär [#](#61-tva-saker)

<a id="61-tva-saker"></a>

- **m** = den andel av föreningens **investering** som medlemmarnas insatser täcker (till exempel 50 %).
- **b** = den andel som föreningen lånar av banken (till exempel 50 %). I form C är m + b = 100 %, så b räknas fram ur m.
- **q** = den andel av **produktionen** som blir medlemsel. Resten säljer föreningen på marknaden.

I form C äger föreningen hela produktionen, men hur stor del som blir medlemsel är ett val. SVEF:s angivna strategi, minst dubbelt så stor produktion som medlemsel, motsvarar q på högst 50 % ([Malmberg, 2023](https://matochklimat.nu/vindkraftskooperativet-som-gar-mot-strommen/)). Det visar inte att just 50 % är rätt för en ny förening. Hos Dala Vindkraft var medlemsförbrukningen 78 % av produktionen 2024 ([Dala Vindkraft, 2025](https://dalavindkraft.se/wp-content/uploads/2025/04/AR-Dala-Vindkraft-Ek-forening-2024-revisionsberattelsen-signerad.pdf#page=2)). **Förvalet är q = 50 %** (beslut B7), märkt som antagande, och läsaren kan ändra det. I förvalet är också m 50 %, och q följer m tills läsaren ändrar q (B10): den som betalar halva parken får halva elen. m och q är ändå två olika val, och kalkylen ska klara att de skiljer sig åt.

### 6.2 vem äger, och vad får hushållet? [#](#62-agande)

<a id="62-agande"></a>

Det är **två skilda frågor**:

1. **Vem äger vindkraftverken?** Det styr balansräkningen, risken, rösträtten och vem banken lånar till.
2. **Vad får hushållet för pengarna?** El till ett visst pris, del i överskottet eller ränta.

Rätten att köpa el säger alltså ingenting om ägandet. I en ekonomisk förening är hushållet **medlem med en andel i föreningen**, och det är föreningen, en egen juridisk person, som äger anläggningen. Medlemmen kan vara både delägare i föreningen och elkund. En ekonomisk förening främjar medlemmarnas ekonomiska intressen genom verksamhet som medlemmarna deltar i, till exempel som konsumenter ([lag 2018:672, 1 kap. 4 §](https://lagen.nu/2018:672)). Varje medlem har en röst om stadgarna inte säger annat (6 kap. 3 §). För föreningens skulder får bara föreningens tillgångar tas i anspråk (1 kap. 9 §).

Tabell 10. Fyra former [#](#tabell-10)

<a id="tabell-10"></a>

| form | vem äger parken | vad hushållet är | vem lånar av banken | vad hushållet får | om det går dåligt |
|---|---|---|---|---|---|
| **A. Delat ägande** | föreningen en del, projektören resten | medlem i en förening som äger del av parken | var och en för sin del | andelsel från föreningens del | insatsen kan förloras, priset kan höjas |
| **B. Elrätt utan ägande** | projektören hela | **kund och fordringsägare**, inte delägare i parken | projektören | rätt att köpa el enligt avtal | en fordran på projektören, som kan förloras vid konkurs |
| **C. Föreningen äger allt** | föreningen | medlem i en förening som äger hela parken | föreningen, om lån behövs | andelsel | som A, och föreningen bär dessutom lånet |
| **D. Lån till projektet** | projektören | långivare | projektören | ränta och återbetalning | en fordran, ofta efterställd |

**Balansräkningarna vid start** i grundexemplet, i miljoner kronor och utan avgifter eller reserver:

Tabell 11. Förenklade balansräkningar [#](#tabell-11)

<a id="tabell-11"></a>

| form | föreningens tillgångar | föreningens eget kapital och skulder | projektörens tillgångar | projektörens eget kapital och skulder |
|---|---|---|---|---|
| A | 50 % av parken: 60 | medlemsinsatser 60 (eget kapital) | 50 % av parken: 60 | banklån 60 |
| B | ingen förening behövs | – | hela parken: 120 | banklån 60, förskott eller lån från hushållen 60 (skuld) |
| C | hela parken: 120 | medlemsinsatser 60 (eget kapital), banklån 60 (skuld) | – (har byggt och sålt parken) | – |
| D | ingen förening behövs | – | hela parken: 120 | banklån 60, lån från hushållen 60 (skuld) |

I en ekonomisk förening redovisas inbetalda insatser som **bundet eget kapital**, och medlemsinsatser och förlagsinsatser visas var för sig. Förskott från kunder står bland **skulderna** ([årsredovisningslag 1995:1554](https://data.riksdagen.se/dokument/sfs-1995-1554.html), uppställningen för balansräkningen och reglerna om eget kapital). Hur ett visst förskott eller lån i B och D ska redovisas avgör en revisor utifrån avtalet. Att insatser är eget kapital betyder inte att de är bundna för alltid ([avsnitt 8](#8-skatt)).

**Vad balansräkningarna visar:**

- I **A** lånar projektören 60, och de andra 60 är hushållens ägande genom föreningen.
- I **B** lånar projektören 60 av banken men har dessutom en skuld på 60 till hushållen.
- I **C** är det föreningen som lånar 60, och föreningen har 50 % eget kapital (60 av 120).
- I A, B och D har projektören **inget eget kapital** i grundexemplet. En bank kan inte antas gå med på det ([fråga Ö9](#17-oppna-fragor)).

**C är grundformen (beslut B5).** Den visar helheten på ett ställe: anläggningen som tillgång, medlemmarnas insatser som eget kapital och banklånet som skuld. Läsaren ser vems pengar som finansierar vad och vem som bär risken. C är också det naturliga utgångsläget när man talar om andelsägande, eftersom andelsägarna genom föreningen är ägare. Det betyder inte att verklig andelsägd vindkraft alltid ser ut så: föreningar äger också delar av parker, och en del upplägg ger andelar utan eget ägande av verken ([tabell 9](#tabell-9), [tabell 3](#tabell-3)).

**Juridiken skiljer sig mellan formerna** (att utreda med jurist). I C bär föreningen hela projektet från köpet och står för lånet. I A behövs dessutom avtal om hur parken ägs gemensamt, hur kostnader och el delas och vem som sköter driften. I B behövs ett långt leveransavtal, säkerhet för hushållens fordran och en bedömning av om upplägget kräver tillstånd.

**A, B och D står kvar för senare utveckling** (fas 5). A är samma räkning för föreningen som C, men med en mindre andel av parken.

### 6.3 formler för form C [#](#63-formler)

<a id="63-formler"></a>

Beteckningar: I föreningens investering (köpet av den nyckelfärdiga parken och föreningens egna startkostnader), E årlig produktion, M = m × I insatser, L = b × I banklån, a(r, n) annuitetsfaktorn för den reala räntan r i n år (1/n när r är 0).

**Föreningen** (i kalkylen den som äger parken):

- Varje dels kapitalkostnad per år = delens kapital × a(delens kalkylränta, livslängd). Den ger tillbaka kapitalet och avkastningen ([avsnitt 6.9](#69-lanetid))
- Investerarvyns LCOE, nuvärde, internränta och återbetalningstid räknas på hela parken med fältet **Kalkylränta** (marknadsdelens), oberoende av m, q och medlemsdelens ränta
- Intäkt år t = E × försäljningspris(t) + q × E × medlemspris(t) exkl. moms: hela produktionen säljs, och medlemmarna betalar för sin el
- Inköp av medlemsel år t = q × E × inköpspris(t). Är inköpspris och försäljningspris lika tar de ut varandra för den delen ([avsnitt 7.5](#75-prisbildning))
- Kostnader: drift, arrende, ersättningar, fastighetsskatt, administration, avsättningar och eventuell skatt
- Kostnaderna delas på medlemsdelen och marknadsdelen (B11, [avsnitt 6.8](#68-tva-delar))
- Priset innehåller avskrivningen. Kräver inriktningen mer, ersätts den av en **förnyelseavsättning**. Aldrig båda ([avsnitt 6.11](#611-leva-vidare)). Nedmontering är en egen avsättning
- **Balansräkningen** visas vid start: anläggning, insatser och lån. Utvecklingen år för år kräver lånets villkor och ingår inte (B16)
- Medlemspriset enligt valt läge, förvalt stabilt pris ([avsnitt 7.6](#75b-oberoende)). Överskott och underskott går till eget kapital.

**Medlemmen:**

- Insats per andel = M / (q × E / kWh per andel), för en ny park utan överkurs
- Antal hushåll = q × E / kWh andelsel per hushåll
- Besparing år t = andelsel × (hushållets jämförelsepris(t) − medlemspris(t)), uppbyggda av samma delar ([avsnitt 7.2](#72-lika))
- Nuvärde = −insats + Σ besparing(t) / (1 + r_h)^t + återbetalad insats / (1 + r_h)^n, där r_h är hushållets eget avkastningskrav. Betalas ränta på insatsen läggs den till i summan år för år. Återbetalningen är ett antagande som läsaren sätter mellan 0 och 100 %. I verkligheten begränsas den bland annat av medlemmens del av eget kapital, som kalkylen inte följer år för år (B16).

**Ränta på insatsen och priset:** vid förvalet 0 % ingår ingen ränta i medlemspriset. Hushållets eget avkastningskrav bär hushållet självt, och det visas som ett eget tal. Sätts medlemsdelens kalkylränta över 0 % ingår räntan i priset ([6.9](#69-lanetid)), och det som betalas tillbaka räknas som en intäkt för medlemmen så att den inte räknas två gånger.

### 6.4 grundexemplet i en 10 MW-park [#](#64-exempel)

<a id="64-exempel"></a>

Exemplet är räknat **utan nätkostnad**. Räkneexempel med huvudkalkylens förval för kapacitetsfaktor (0,37), investering (12 000 kkr/MW) och spotpris (0,60 kr/kWh). 10 MW ger 120 miljoner kronor.

Tabell 12. Grundexemplet, m = 50 % och q = 50 % [#](#tabell-12)

<a id="tabell-12"></a>

| storhet | värde |
|---|---|
| Produktion per år | 32 412 MWh |
| Andelsägarnas kapital | 60 miljoner kr |
| Föreningens banklån | 60 miljoner kr |
| Medlemsel (q = 50 %) | 16 206 MWh per år |
| Insats per andel om 100 kWh/år | cirka 370 kr |
| Antal hushåll med 2 500 kWh andelsel | cirka 6 480 |
| Insats per sådant hushåll | cirka 9 260 kr |
| Årlig kapitalkostnad, medlemsdelen (0 %) och marknadsdelen (5,2 % real) | cirka 2,4 och 4,3 miljoner kr |
| Soliditet vid start | 50 % |

Resten av elen, också 16 206 MWh, säljs på marknaden. Insatsen per kWh och år blir densamma som parkens investering per kWh och år: 120 miljoner / 32 412 MWh = 3,70 kr. Som jämförelse ger **70 % insatser och 30 % lån** med samma q: 84 och 36 miljoner, cirka 520 kr per 100 kWh, cirka 12 960 kr per hushåll och soliditeten 70 %. Med 50 % insatser blir lånet alltså större och bufferten mindre än med 70 %.

**Lärdom 1:** insatserna och andelen medlemsel avgör tillsammans hur många hushåll som behövs och vad var och en satsar. En park på 10 MW kräver här omkring 6 500 hushåll med 2 500 kWh var, eller några större medlemmar som företag, bostadsrättsföreningar eller kommuner. Kalkylen ska visa antalet hushåll direkt vid reglaget.

**Lärdom 2:** insatsen om cirka 370 kr per 100 kWh är bara byggkostnadens andel. Den innehåller inga kostnader för att bilda och sälja andelar, ingen marginal och ingen reserv ([avsnitt 6.7](#67-naturlig-insats)). En andel i SVEF kostar 1 400 kr per 100 kWh ([SVEF, u.å.](https://www.svef.nu/)). Talen ska inte jämföras rakt av: de avser olika saker (byggkostnad för en ny park mot en andel i en förening som funnits sedan 1998), och vad priset på 1 400 kr täcker är inte utrett.

### 6.5 vad projektören tar betalt för [#](#65-projektoren)

<a id="65-projektoren"></a>

I form C med nyckelfärdig försäljning (B6) betalar föreningen **ett pris** till projektören. Priset ska delas upp så att medlemmarna ser tre saker:

1. **Bygget:** verk, fundament, vägar, elanslutning och oförutsett.
2. **Projekteringen:** projektörens kostnader för bland annat personal, samråd, utredningar (vind, ljud, ekologi), planändringar, tillstånd och juridik.
3. **Projektpremien:** ersättningen för risken att lägga ned pengar på projekt som aldrig blir av, kapitalet under åren fram till byggstart och vinsten.

Tabell 13. Uppgifter om projekteringens kostnad per MW [#](#tabell-13)

<a id="tabell-13"></a>

| källa | uppgift | för 10 MW | vad uppgiften är |
|---|---|---|---|
| [Lüers et al. (2025, s. 18–19)](https://www.windguard.de/files/cto_layout/img/unternehmen/veroeffentlichungen/2025/Kostensituation%20der%20Windenergie%20an%20Land%20%E2%80%93%20Stand%202025.pdf#page=18), Tyskland, 127 projekt, 2 851 MW, idrifttagning 2025–2028 | planeringskostnader 163 euro/kW, 30 % av bikostnaderna på 550 euro/kW. Med [Riksbankens kurs](https://api.riksbank.se/swea/v1/Observations/Latest/sekeurpmi) 11,232 kr/euro (2026-11-30): **cirka 1,8 Mkr/MW** | cirka 18 Mkr, 15 % av 120 Mkr | projektörernas egna uppgifter om väntade kostnader. I posten ingår personal, utredningar, planändringar, tillstånd, juridik och i vissa fall köp av projekträtter |
| [Energimyndigheten (2016, s. 32)](https://www.energimyndigheten.se/contentassets/9f658fbcc1d24014bbe6fbeb70f80cba/er-2016_17-produktionskostnader-for-vindkraft-i-sverige.pdf#page=32), Sverige | ”övriga kostnader” **0,5 Mkr/MW**, för finansieringslösningar och projektutveckling, i en total på 12,8 Mkr/MW | 5 Mkr | ett antagande i rapporten, äldre prisläge |
| [Energiforsk (2021, s. 17)](https://energiforsk.se/media/30970/el-fra-n-nya-anla-ggningar-energiforskrapport-2021-714.pdf#page=17), Sverige, tolv projekt | utvecklingskostnader ingår i investeringen på i genomsnitt 10,9 Mkr/MW (9,8–13,2) | – | ingen egen uppgift om utvecklingskostnadens storlek |

- **Ingen svensk, aktuell uppgift har hittats** om vad projekteringen kostar för sig.
- **Ingen källa har hittats för projektpremien** för ett nytt, byggklart projekt. Den bestäms i affären och beror på projektet, elområdet och köparna ([fråga Ö22](#17-oppna-fragor)). Priser på parker som redan är i drift säger inte vad premien är.
- Den tyska uppgiften gäller andra regler för plan, tillstånd och upphandling. Den får användas som **antagande**, märkt som tyskt.

**Betalas den direkt?** I en nyckelfärdig affär ingår ersättningen i köpeskillingen och betalas därmed ur insatser och banklån. **När** den betalas bestäms i avtalet: till exempel delar vid tecknat avtal, vid byggstart och vid övertagande. Fram till dess har projektören själv burit kostnaderna och risken. Betalar föreningen något före investeringsbeslutet tar medlemmarna del i den risken ([avsnitt 10](#10-tidslinje)).

**I kalkylen:** två nya fält i gruppen Anläggning & investering, **projektering (Mkr/MW)** och **projektpremie (Mkr/MW)**. Förvalet är att båda **ingår** i den specifika investeringskostnaden, så att summan inte ändras, och kalkylen visar hur mycket som då blir kvar till bygget. Förvalet för projektering är 1,8 Mkr/MW, märkt antagande med den tyska källan. Premien står som uppgift saknas, med en varning och inte som noll kostnad.

### 6.6 jämförelsen med form B (senare utveckling) [#](#65-utrymme)

<a id="65-utrymme"></a>

Avsnittet gäller form B och är sparat för senare utveckling. I A och C sätter föreningen priset efter sin självkostnad, och det som förhandlas är vad föreningen betalar för parken eller sin del av den.

**Formler för form B**

Beteckningar: I investering, E årlig produktion, M = m × I, a(r, n) = annuitetsfaktorn för räntan r i n år.

**Projektören**

- Investering att bära = I − M
- Årlig kapitalkostnad = (I − M) × a(projektörens kalkylränta, livslängd), där kalkylräntan ska täcka både eventuella lån och eget kapital
- Intäkt år t = (1 − q) × E × realiserat pris(t) + q × E × medlemspris(t) exkl. moms
- Driftkostnader och ersättningar till andra ligger kvar hos projektören i form B.

**Andelsägarna**

- Insats per andel = M / (q × E / kWh per andel). Den räknas fram, och ett eget värde kan anges för jämförelse.
- Antal hushåll = q × E / kWh andelsel per hushåll
- Besparing år t = andelsel × (hushållets jämförelsepris(t) − medlemspris(t)), med båda priserna uppbyggda av samma delar ([avsnitt 7.2](#72-lika))
- Nuvärde = −insats + Σ besparing(t) / (1 + r_h)^t + återbetalad insats / (1 + r_h)^n, där **r_h** är hushållets eget avkastningskrav och återbetalningen kan sättas från 0 till 100 %.

**Förhandlingsutrymmet**

- **Projektörens lägsta pris** (nuvärdet oförändrat jämfört med utan andelsägare): p_min = realiserat pris − M × a(projektörens ränta, n) / (q × E)
- **Andelsägarens högsta pris** (nuvärdet noll, ingen återbetalning): p_max = hushållets jämförelsepris för energin − M × a(r_h, n) / (q × E)

Är p_max större än p_min finns ett pris där båda tjänar. Förutsättningen i p_min är att andelsägarnas pengar ersätter kapital med den räntan.

Tabell 14. Utrymmet i en 10 MW-park med m = q = 70 %, öre/kWh exkl. moms, platt prisbana i 25 år [#](#tabell-14)

<a id="tabell-14"></a>

| antagande | resultat |
|---|---|
| p_min, ersatt kapital kostar 12,15 % (huvudkalkylens förval), realiserat pris 60 | 12 |
| p_min, ersatt kapital kostar 5,2 % (real ränta i Långhult och Önnerup), realiserat pris 60 | 33 |
| p_min, ersatt kapital kostar 5,2 %, realiserat pris 54 (prisfaktor 0,90, SE4) | 27 |
| p_max, r_h = 2 % | 49 |
| p_max, r_h = 4 % | 44 |
| p_max, r_h = 6 % | 39 |

I p_max är hushållets jämförelsepris 68 öre (spotpris 60 och påslag 8). Exemplet bortser från skatteeffekten i [avsnitt 8](#8-skatt), transaktionskostnader, risk och återbetalad insats.

**Lärdom 3:** utrymmet är störst när projektörens kapital är dyrt och hushållets avkastningskrav lågt. I form B är det den ekonomiska kärnan. Det blir mindre eller försvinner om elen blir billigare, om hushållen kräver ersättning för risken eller om skatten slår till.

<a id="67-naturlig-insats"></a>

### 6.7 vad är en naturlig insats för 1 000 kWh per år, och hur räcker rätten efter år 25? [#](#67-naturlig-insats)

**Varför 50 och 50 känns naturligt.** Varje krona köper då lika stor del av parken, vare sig den kommer från en medlem eller banken. Medlemmarna betalar för den halva vars el de använder, och banklånet hör till den halva vars el säljs. Med m = q blir insatsen per kWh och år lika med parkens investering per kWh och år.

Tabell 15. Investeringen bakom 1 000 kWh per år [#](#tabell-15)

<a id="tabell-15"></a>

| underlag | kr per 1 000 kWh och år |
|---|---|
| Huvudkalkylens förval: 12 000 kkr/MW, kapacitetsfaktor 0,37 | **cirka 3 700** |
| [Energiforsk (2021, s. 18)](https://energiforsk.se/media/30970/el-fra-n-nya-anla-ggningar-energiforskrapport-2021-714.pdf#page=18), medelvärdet för tolv projekt: 10 911 kr/kW och 3 221 fullasttimmar | cirka 3 400 |
| Samma investering som kalkylen men kapacitetsfaktor 0,28 (antagande, för att visa känsligheten) | cirka 4 900 |
| Tillägg för varje miljon kronor per MW som projektpremien höjer priset, vid kapacitetsfaktor 0,37 | cirka +310 |

Energiforsk anger för samma medelvärde en produktionskostnad på 32 öre/kWh, räknad med 27 års livslängd och 5,2 % real kalkylränta, alltså med ränta på hela kapitalet.

Tabell 16. Vad föreningar tar för 1 000 kWh och år ([tabell 5](#tabell-5)), jämfört med 3 700 kr [#](#tabell-16)

<a id="tabell-16"></a>

| förening | kr | gånger 3 700 | skillnad, kr | 4 % ränta på skillnaden, öre/kWh (antagande) |
|---|---|---|---|---|
| Varbergsortens Vind (vid bildandet) | 5 000 | 1,4 | 1 300 | 5 |
| Dala Vindkraft | 5 300 | 1,4 | 1 600 | 6 |
| Vallerstad Vind | 5 900 | 1,6 | 2 200 | 9 |
| Falkenbergs Vindkraft | 10 000 | 2,7 | 6 300 | 25 |
| SVEF | 14 000 | 3,8 | 10 300 | 41 |

Medianen i urvalet är 5 900 kr. Urvalet är fem föreningar, så det visar inte vad som är normalt i Sverige.

**Tabellen visar inte hur mycket någon betalar för mycket:**

- Verken är byggda olika år, med olika kostnad och produktion.
- Andelen ger rätt att **köpa** el. Föreningen kan producera mer än medlemselen. Har SVEF minst dubbelt så stor produktion som medlemsel ([Malmberg, 2023](https://matochklimat.nu/vindkraftskooperativet-som-gar-mot-strommen/)) står minst 2 000 kWh produktion bakom varje 1 000 kWh. Utan lån motsvarar det med dagens förval cirka 7 400 kr, och 14 000 kr är 1,9 gånger så mycket.
- Samma artikel återger att andelspriset är relativt högt till följd av strategin, och att medlemmen också får del i en stark förening som kan fortsätta bygga ut. En del av insatsen kan alltså gå till framtida produktion. SVEF:s balansräkning och återbetalningsvillkor är inte lästa ([fråga Ö21](#17-oppna-fragor)).
- En insats är inte ett inköpspris. Den kan betalas tillbaka helt, delvis eller inte alls.

Middelgrunden är ett exempel på principen i tabell 15: andelens pris, 4 250 danska kronor för 1 000 kWh/år, var kooperativets investering delad med antalet andelar och betalades i förskott ([Larsen et al., 2005](https://www.middelgrunden.dk/wp-content/uploads/2021/03/Artikel-Copenhagen-Offshore-7-Middelgrund.pdf)). Där får medlemmen del av intäkten, inte el.

**Vad händer när verken är slut?** En rätt till el efter år 25 följer inte av sig själv.

Tabell 17. Fyra sätt att hantera insatsen över tiden [#](#tabell-17)

<a id="tabell-17"></a>

| sätt | vad det betyder | exempel |
|---|---|---|
| **Insatsen förbrukas** | återbetalningen minskar med åren, och rätten upphör med verket | Hos [Kalmarsund Vind 2 (u.å.)](https://kalmarenergi.se/vind/kalmarsundvind/stadgar/) ska avskrivningar med 5 % per år beaktas vid återbetalning (§ 4), och medlemspriset ska **minst** täcka kostnaderna utöver avskrivningar (§ 6). Dala Vindkrafts ordförande uppgav 2022 att föreningen då återköpte andelar för 70 % av insatsen, att medlemskapet upphör när verket rivs och att tidigare medlemmar inte har förtur till ett nytt ([Dalakraft, 2022](https://www.dalakraft.se/2022/07/01/om-du-flyttar-eller-vindkraftverket-rivs/)) |
| **Insatsen betalas tillbaka** | pengarna från avskrivningen går tillbaka till medlemmen, som får satsa på nytt för att fortsätta | [Vallerstad Vind (u.å.)](https://vallerstadvind.se/) anger att ekonomin ska skötas så att insatserna kan återbetalas när vindkraften tjänat ut, om 20–25 år |
| **Nominellt värde, utan löfte** | inlösen utgår från andelens nominella värde enligt villkoren, och återbetalningen är inte garanterad | [Falkenberg Energi (u.å.)](https://www.falkenberg-energi.se/elhandel/bra-miljoval/vindkraft/vindandelar/) |
| **Föreningen förnyar** | pengarna sparas och investeras i ny produktion, och insatsen står kvar | SVEF beskriver fortsatta investeringar, och artikeln återger uttrycket ”Evig El” ([Malmberg, 2023](https://matochklimat.nu/vindkraftskooperativet-som-gar-mot-strommen/)). Villkoren är inte lästa |

**En lång rätt kan finansieras på två sätt.** Löpande kostnad per 1 000 kWh och år med kalkylens förval: drift 123 kr och en **förnyelseavsättning** på 3 700 / 25 = 148 kr, tillsammans 271 kr, alltså **27 öre/kWh**. I talet saknas arrende, andra ersättningar, fastighetsskatt, administration, avsättningar för nedmontering, buffert och skatt.

- **Sätt A: insats vid start, förnyelsen i priset.** Medlemmen betalar 3 700 kr, och priset innehåller förnyelseavsättningen år efter år. Efter 25 år finns pengar till nästa park utan ny insats.
- **Sätt B: allt för all framtid vid start.** Medlemmen betalar mer från början, och priset innehåller driften men ingen förnyelseavsättning.

Tabell 18. Sätt B: engångsbelopp för 1 000 kWh/år som räcker till en ny park vart 25:e år utan slut. Egen beräkning: 3 700 × (1 + 1 / ((1 + r)^25 − 1)), där r är den reala avkastningen efter skatt, utöver vad nya parker blir dyrare [#](#tabell-18)

<a id="tabell-18"></a>

| r | engångsbelopp, kr |
|---|---|
| 1 % | 16 800 |
| 2 % | 9 500 |
| 3 % | 7 100 |
| 4 % | 5 900 |
| 5,2 % | 5 200 |

Vid r = 0 räcker inget belopp. 14 000 kr motsvarar r på cirka 1,2 %. Det är bara matematik och säger inget om hur SVEF räknar.

**Förnyelsen ska betalas en gång:** i priset (A) eller vid start (B). Båda tillsammans är dubbel betalning.

**Tre villkor för att sätt A ska hålla:**

1. **Både avsättningen och de redan sparade pengarna följer priset på en ny park.** 148 kr är i dagens penningvärde. Blir parken 2 % dyrare per år (antagande) kostar den efter 25 år cirka 6 070 kr per 1 000 kWh. Det målet nås om avsättningen räknas upp 2 % per år **och** det sparade ger 2 % avkastning efter skatt. Uppräkning utan avkastning ger cirka 4 840 kr, och fasta 148 kr utan avkastning 3 700 kr ([avsnitt 6.11](#611-leva-vidare)).
2. **Pengarna används en gång.** Samma avskrivningspengar kan inte både betala tillbaka insatsen, bygga nytt och betala av ett lån.
3. **Pengarna finns kvar.** Stadgarna behöver säga att de sparas för förnyelse och vad den får som går ur. Följer fonden med blir en andel värd ungefär lika mycket år 15 som år 1, räknat i priset på ny produktion, och en ny medlem kan betala andelens del av det egna kapitalet.

**Den andra halvan måste också klara sig,** och förnyas med egna sparade pengar eller ett nytt lån ([avsnitt 6.8](#68-tva-delar) och [6.9](#69-lanetid)).

**Förslag till en förening som bygger 10 MW** (antaganden att pröva, inte en prislista):

- **Insats:** byggkostnadens andel, cirka 3 700 kr per 1 000 kWh, plus andelens del av startkostnader och buffert. Exempel: en buffert på ett års drift och kapitalkostnad för hela parken (förvalda kalkylräntor, 10,7 miljoner kronor) är i grundexemplet cirka 660 kr per andel om 1 000 kWh, alltså cirka **4 400 kr** före startkostnader.
- **Pris:** medlemsdelens drift och ersättningar, administration, förnyelseavsättning som räknas upp, avsättning för nedmontering, och påfyllning av bufferten. Uttagsskatt och annan följd av marknadspriset hålls utanför det stabila priset ([7.6](#75b-oberoende)). Ingen ränta ingår i förvalet, eftersom medlemsdelen är betald med insatser och dess kalkylränta är 0 % (B16).
- **Uttagsskatt:** säljs elen under marknadsvärdet kan skatt tillkomma ([avsnitt 8](#8-skatt)). Räkneexempel för SE4 med marknadsvärdet 54 öre och priset 34,7 öre: cirka 40 kr per 1 000 kWh och år.

**Vad som inte kan lovas:** att en ny park får byggas på samma plats (tillstånd, markavtal, kommunens tillstyrkan och elanslutning), vad den kostar eller vad den producerar. Anslutning och vägar kan också göra den billigare. Energiforsk räknar med 27 års livslängd i medelfallet och kalkylen med 25. Rätten bör därför beskrivas som **rätt att köpa el till föreningens kostnad så länge föreningen har produktion**, med föreningens uttalade mål att förnya den.

<a id="68-tva-delar"></a>

### 6.8 två delar: ett konkret sätt att se parken [#](#68-tva-delar)

**Beslut B11.** Parken på 10 MW kan ses som **två delar på 5 MW**: en medlemsdel och en marknadsdel. I förvalet är medlemsdelen betald med insatser och levererar medlemselen. Marknadsdelen är betald med banklånet, och dess el säljs på marknaden. Service och andra gemensamma kostnader delas efter delarnas storlek, i förvalet lika.

Delarna är **andelar av hela parken, inte särskilda verk**. All produktion läggs ihop och delas efter delarnas storlek, i förvalet 50/50. Då drabbar ett stillastående verk eller ett sämre läge båda delarna lika.

Tabell 19. De två delarna första året med förvalda kalkylräntor. Miljoner kronor om inget annat anges [#](#tabell-19)

<a id="tabell-19"></a>

| post | medlemsdelen | marknadsdelen | hela parken |
|---|---|---|---|
| Produktion, MWh | 16 206 | 16 206 | 32 412 |
| Investering | 60 | 60 | 120 |
| Medlemsinsatser | 60 | 0 | 60 |
| Banklån | 0 | 60 | 60 |
| Delens kalkylränta, real | 0 % | 5,2 % | – |
| Drift | 1,99 | 1,99 | 3,98 |
| Kapitalkostnad, annuitet över 25 år | 2,40 | 4,34 | 6,74 |
| **Kostnad** | **4,39** | **6,33** | **10,72** |
| **öre/kWh** | **27,1** | **39,1** | **33,1** |

Arrende, andra ersättningar, administration, nedmontering, buffert och skatt saknas. Med posterna per elområde blir medlemsdelens förval 32,8–34,7 öre ([avsnitt 6.12](#612-per-elomrade)).

**Regeln när m och q skiljer sig** (följer av B11): medlemsdelen är q av parken. Insatserna används först till den. Är **q större än m** ligger ett lån på medlemsdelen, och dess kalkylränta måste täcka bankräntan på den lånade andelen. Är **m större än q** har medlemmarna pengar i marknadsdelen och bör ha marknadsdelens avkastning på dem.

**Var bilden slutar gälla.** Delningen är en **intern redovisning**, inte två juridiska enheter:

- **Risken delas inte.** I en förening svarar föreningens tillgångar för alla dess skulder ([lag 2018:672, 1 kap. 9 §](https://lagen.nu/2018:672)). Klarar marknadsdelen inte lånet kan också medlemsdelen tas i anspråk.
- **Marknadsdelen har inget eget kapital i tabellen.** Föreningens enda eget kapital vid start är insatserna. Banken ser en förening med 50 % soliditet, inte ett fristående lån på hela marknadsdelen. Förlust på marknadsdelen minskar därför det egna kapital som medlemmarnas återbetalning beror av.
- **Överskottet är också medlemmarnas.** Stadgarna behöver säga i vilken ordning ett överskott på marknadsdelen går till buffert, till delens förnyelse och till medlemmarna, och hur ett underskott bärs ([fråga Ö30](#17-oppna-fragor)).
- **Skatt, redovisning och rösträtt** gäller föreningen som helhet.

Ska risken delas på riktigt behövs två juridiska ägare, till exempel marknadsdelen i ett eget bolag eller hos en annan ägare. Det senare är form A ([avsnitt 6.2](#62-agande)). Vem som då bär vad är en fråga för jurist och bank.

**I kalkylen** visas delarna för första året, med medlemsdelen, marknadsdelen och summan i var sin kolumn, som i [tabell 19](#tabell-19). Kalkylen varnar när marknadsdelens intäkt inte når dess avkastningskrav. Den visar inte kassan (B16).

<a id="69-lanetid"></a>

### 6.9 kalkylräntor: en för medlemsdelen och en för marknadsdelen [#](#69-lanetid)

**Beslut B16.** En dels **kalkylränta** är det årliga avkastningskravet på kapitalet i delen, **realt**, alltså utöver inflationen. Annuiteten med den räntan över livslängden ger tillbaka kapitalet **och** avkastningen. Någon bankränta anges inte vid sidan av: det vore att räkna kapitalet två gånger.

Två saker ska hållas isär:

- **Hur osäker delens intäkt är** avgör vilken ränta delen bör ha. Avkastningskravet beror på bland annat hur riskfylld investeringen anses ([Energiforsk (2021, s. 17)](https://energiforsk.se/media/30970/el-fra-n-nya-anla-ggningar-energiforskrapport-2021-714.pdf#page=17)).
- **Vem som har satsat pengarna** avgör vem som får avkastningen.

**Förval:** 0 % för medlemsdelen och 5,2 % för marknadsdelen. 5,2 % är medelvärdet för landbaserad vindkraft hos [Energiforsk (2021, s. 18)](https://energiforsk.se/media/30970/el-fra-n-nya-anla-ggningar-energiforskrapport-2021-714.pdf#page=18), för tolv projekt. Rapportens kolumner Lågt och Högt är projekten med lägst och högst produktionskostnad, och de räknade med 2,6 och 7,5 % (s. 17–18). Det är alltså inte räntans spann bland projekten. 5,2 % är ett medelvärde för hela projekt, inte en särskild siffra för en marknadsdel. 0 % är PRD:ns val (B16), förklarat nedan.

#### vad kalkylräntan ska täcka

Tabell 20. Vad en dels kalkylränta ska täcka [#](#tabell-20)

<a id="tabell-20"></a>

| del av kapitalet | räntan ska täcka |
|---|---|
| **lånat** | **bankräntan**, med avgifter, och bankens risktillägg som redan ligger i den |
| **medlemmarnas insatser** | vad medlemmarna kräver för att avstå pengarna (vad de annars hade gett), och ett tillägg för den risk medlemmarna bär |

**Minsta nivån** för en del är de två vägda efter andelarna:

> delens kalkylränta ≥ andel lån × bankränta (real) + andel insatser × medlemmarnas krav

**Minsta nivån räcker inte som ränta.** Medlemmarna bär utfallet för hela föreningen, också för en del som helt är lånad. Räntan bör därför ligga över bankräntan och ersätta den risken. I förvalet 50 / 50 är marknadsdelen helt lånad: skillnaden mellan 5,2 % och bankräntan är vad som blir kvar till medlemmarna för risken, om utfallet blir som antaget.

Bankräntan måste räknas om till **real** ränta innan den jämförs: med 5 % bankränta och 2 % inflation (antaganden) är den cirka 2,9 %. Exempel: m = 30 % och q = 50 % gör att medlemsdelens 60 miljoner består av 36 i insatser och 24 i lån. Även med 0 % krav från medlemmarna måste medlemsdelens ränta då vara minst 0,4 × 2,9 = cirka 1,2 %, vilket höjer elpriset omkring 2,3 öre/kWh. Under lånets betalningstid kan kassan ändå kräva mer.

Kalkylen har ingen bankränta och kan därför **inte kontrollera** minsta nivån. Den visar en varning vid varje del som har lån: ”Delen har banklån. Kalkylräntan måste minst täcka bankräntan på den lånade andelen. 0 % räcker inte när banken tar ränta.”

#### när medlemmarna betalar hela parken: ingen bankränta

Med m = 100 % finns inget lån och **ingen bankränta**. Kalkylräntan är då helt medlemmarnas eget krav. Den försvinner inte för att banken gör det: pengarna kunde ha gett något annat, och medlemmarna bär nu **hela** risken utan en långivare vid sidan.

Tabell 21. Vad kalkylräntan och annan kalkyl ska täcka när medlemmarna betalar allt. Indelningen är PRD:ns förslag, och inga källor här anger hur stort tillägget för en enskild risk bör vara [#](#tabell-21)

<a id="tabell-21"></a>

| sak | medlemsdelen | marknadsdelen | hanteras i första hand genom |
|---|---|---|---|
| **Alternativ avkastning:** vad pengarna annars hade gett, utöver inflationen | ja | ja | kalkylräntan |
| **Vind och produktion:** blåsfattiga år, sämre läge eller förluster än beräknat | ja: kostnaden delas på färre kWh | ja | kalkylräntan och bufferten |
| **Teknik och livslängd:** stora fel, kortare liv än 25 år | ja | ja | kalkylräntan, försäkring och buffert |
| **Elpris och prisfaktor:** vad den sålda elen ger | liten del: skillnaden mellan köp- och säljpris | **ja, den största** | marknadsdelens högre ränta |
| **Kostnader** som blir högre än väntat | förs vidare i priset | ja | priset i medlemsdelen, räntan i marknadsdelen |
| **Prisjämförelsen:** medlemselen blir dyrare än annan el | ja: besparingen kan försvinna | – | kalkylräntan och en känslighetsbild |
| **Medlemmar och efterfrågan:** medlemmar slutar köpa eller vill ha ut insatsen | ja | ja | stadgar, buffert och kalkylräntan |
| **Inlåsta pengar:** insatsen kan vara svår att sälja, och återbetalningen kan begränsas ([avsnitt 8](#8-skatt)) | ja | ja | kalkylräntan |
| **Skatt och regler,** till exempel uttagsbeskattning | ja | ja | egen rad för skatten, osäkerheten i räntan |
| **En enda park:** ingen riskspridning | ja | ja | kalkylräntan |
| **Projekt och bygge,** om medlemmarna betalar före idrifttagningen | ja | ja | villkorad teckning ([avsnitt 10](#10-tidslinje)) |

**Räkna varje risk en gång.** Täcks en risk av en buffert, en försäkring eller av att kostnaden förs vidare i priset ska den inte också höja räntan. **Kalkylräntan ska inte heller täcka** att kapitalet kommer tillbaka (det gör annuiteten även vid 0 %), att en ny park blir dyrare än den allmänna prisökningen ([förnyelsen i 6.11](#611-leva-vidare)) eller nedmonteringen (egen post).

#### vad 0 % för medlemsdelen betyder

- **0 % real är inte ”gratis kapital”.** Priset ger tillbaka kapitalet, 148 kr per år för 3 700 kr i dagens penningvärde, så att insatsen kan behålla sitt värde eller produktionen förnyas.
- **Ingen avkastning betalas i pengar.** Medlemmen får den som **lägre elpris**. Hur stor den blir står i [avsnitt 6.12](#612-per-elomrade).
- **0 % betyder inte att risken är borta.** Medlemmen accepterar att ersättningen för risken är den väntade besparingen. Blir besparingen liten eller negativ finns ingen annan ersättning.
- **0 % går bara när medlemsdelen saknar lån** (m minst lika stor som q).

**Varför inte ta ut avkastningen via priset?** Ränta kan läggas in i priset och betalas tillbaka som ränta på insatsen. Men priset på el har **moms**, och pengarna tillbaka har inte fått momsen med sig ([tabell 33](#tabell-33)). Skatten på ränta på insatser behöver också utredas. Det kan ändå behövas när medlemmarnas andel av kapitalet och av elen skiljer sig.

#### fallen

Tabell 22. Snabbval. Andel av kapitalet från andelsägare (m) och andel av elen som medlemsel (q) är två fria reglage [#](#tabell-22)

<a id="tabell-22"></a>

| snabbval | m / q | lån | medlemsdelens ränta | marknadsdelens ränta |
|---|---|---|---|---|
| **Hälften var** (förval) | 50 / 50 | 50 %, på marknadsdelen | medlemmarnas krav, förval 0 % | ska täcka bankräntan och risken |
| **Andelsägarna betalar allt, hälften säljs** | 100 / 50 | inget | medlemmarnas krav | medlemmarnas högre krav. Överskott och förlust är deras |
| **Allt är medlemsel** | 100 / 100 | inget | medlemmarnas krav | ingen marknadsdel |
| **Utan andelsägare** | 0 / 0 | upp till hela | ingen medlemsdel | investerarens krav, för lån och eget kapital |

Vid **100 / 50** satsar medlemmarna cirka **7 400 kr för varje 1 000 kWh medlemsel** per år: 3 700 kr för den egna elen och 3 700 kr för den el som säljs.

#### förtydligande vid fälten

Vid **Kalkylränta** (marknadsdelen), i alla kalkyler:

> **Kalkylräntan ska täcka kostnaden för allt kapital under hela livslängden:** bankräntan på det som är lånat och ägarnas avkastningskrav på sitt kapital, med ersättning för risk. Lägg därför inte till någon bankränta. Finns inga lån täcker räntan bara ägarnas krav. Kalkylräntan visar inte när ett lån ska betalas, och inte om pengarna räcker ett enskilt år.

Vid **Medlemsdelens kalkylränta**:

> **0 % betyder att priset ger tillbaka insatsens värde men ingen ränta.** Din avkastning är att elen blir billigare. Har medlemsdelen banklån måste räntan minst täcka bankräntan på den lånade andelen.

I huvudkalkylen ska den första texten stå intill texten om att förvalet 12,15 % är ett äldre jämförelsevärde, betydligt högre än 5,2 %.

#### kassakontroll: möjlig senare utveckling

**Utan bankränta visar kalkylen om avkastningskravet nås, men inte om pengarna räcker till ett lån ett visst år.** En verklig förening behöver göra den kontrollen med bankens villkor innan den lånar. Lån betalas ofta på annan tid än livslängden. [Energimyndigheten (2016, s. 36)](https://www.energimyndigheten.se/contentassets/9f658fbcc1d24014bbe6fbeb70f80cba/er-2016_17-produktionskostnader-for-vindkraft-i-sverige.pdf#page=36) återger att det enligt intervjuer verkar vanligt att planera avskrivning och amortering över 25 år. [Lüers et al. (2025, s. 25)](https://www.windguard.de/files/cto_layout/img/unternehmen/veroeffentlichungen/2025/Kostensituation%20der%20Windenergie%20an%20Land%20%E2%80%93%20Stand%202025.pdf#page=25) anger för tyska projekt i genomsnitt 19 år, vanligen 15–20, och [Westmill Wind Farm Co-operative (2005)](https://westmillenergy.coop/wp-content/uploads/2024/12/Share_Prospectus_Westmill.pdf) räknade i sitt prospekt med ett möjligt lån på tio år. En kassakontroll ingår inte i kalkylen nu.

<a id="610-teorier"></a>

### 6.10 teorier om el, kostnader, insats och pris i en andelsägd förening [#](#610-teorier)

Sökningen har inte gett någon samlad teori för just en vindkraftsförening med rätt till el. Byggstenarna finns i den kooperativa teorin, i redovisningens teori om att bevara kapital och i en svensk regel för vatten och avlopp. Urvalet är inte en fullständig forskningsgenomgång.

Tabell 23. Byggstenar [#](#tabell-23)

<a id="tabell-23"></a>

| byggsten | vad den säger | vad den ger föreningen |
|---|---|---|
| **Kooperativa principer** ([International Cooperative Alliance, u.å.](https://ica.coop/en/cooperatives/cooperative-identity), princip 3) | medlemmarna bidrar rättvist till kapitalet och styr det demokratiskt. Minst en del är vanligen gemensam egendom. Insatskapital ger vanligen begränsad ersättning. Överskott kan gå till utveckling och reserver, delvis odelbara, till medlemmar i förhållande till deras affärer med föreningen och till annat som medlemmarna beslutar | stöd för en förnyelsereserv och för återbäring efter användning |
| **Kapital i förhållande till användning**, ”base capital plan” ([Barton och Schmidt, 1988, s. 43](https://nationalaglawcenter.org/wp-content/uploads/assets/bibarticles/bartonschmidt_equity.pdf#page=6)) | varje medlem har ett kapitalmål efter hur mycket hen använder föreningen. Den som har för mycket kan få tillbaka, den som har för lite får inget uttag förrän målet nås | principen bakom B10, och en metod när förbrukningen ändras |
| **Leveransrätter**, ”New Generation Cooperatives” ([Harris, Stefanson och Fulton, 1996, s. 17 och 19](https://ageconsearch.umn.edu/record/46188/files/Vol%2011%201996%20Article%202.pdf)) | andelen ger en bestämd mängd leverans och är kopplad till kapitalinsatsen. Första priset är kapitalet delat med antalet enheter. De beskrivna föreningarna har följt rådet att ta 30–50 % av kapitalet från sådana andelar och resten från lån eller preferensandelar. Andelarna kan oftast säljas med styrelsens godkännande, till ett pris efter väntat utbyte | **närmaste förebilden:** insats per kWh och år, lån för resten och överlåtbara andelar. Skillnad: där gäller det jordbrukares rätt och skyldighet att leverera in råvara, här hushållets rätt att få el |
| **Horisontproblemet och fripassagerarproblemet** ([Olesen, 2005](https://ageconsearch.umn.edu/record/24489/files/cp05ol01.pdf), som återger Cook 1995) | horisontproblemet: medlemmens anspråk på en investerings utbyte är kortare än investeringens livslängd. Fripassagerarproblemet: någon får nytta av en investering utan att ha bidragit fullt. Leveransrätter beskrivs som ett sätt att motverka båda (Harris m.fl., s. 19). Olesen menar att full inlösen löser horisontproblemet, men att majoriteten kan välja ett inlösenbelopp till sin egen fördel och därmed investera för mycket | förnyelsen kräver att en medlem som lämnar kan få andelens värde, och att en ny medlem betalar för det |
| **Kapacitetsbevarande princip** ([Hellström, 2025, s. 3](https://ei.se/download/18.6899b088196f63db43144a4/1748329870912/Konsultrapport-Metodutveckling-el-och-gasn%C3%A4t-Kapitalv%C3%A4rderingsmetod-och-%C3%B6verg%C3%A5ngseffekter-J%C3%B6rgen-Hellstr%C3%B6m.pdf#page=3), om elnät) | kapitalet värderas till vad det kostar att återskapa anläggningen i dagens priser. Motsatsen utgår från det historiska anskaffningsvärdet | förnyelseavsättningen i [6.7](#67-naturlig-insats) ska räknas på återanskaffningsvärdet |
| **Självkostnad med fond för bestämd investering** ([lag 2006:412, 30 §](https://lagen.nu/2006:412), vatten och avlopp) | avgifterna får inte överstiga nödvändiga kostnader. Pengar får fonderas för nyinvesteringar om det finns en fastställd plan som visar åtgärd, kostnad och när pengarna ska användas | **en jämförelse, inte en regel för vindkraft.** En bra mall för en förnyelseplan som medlemmarna kan pröva |
| **Försäljning till självkostnad** ([REScoop.eu, u.å.](https://www.rescoop.eu/uploads/rescoop/downloads/Model-25_-Cooperative-Cases_ECOPOWER.pdf), Ecopower, uppgifter till omkring 2015) | kooperativet sålde elen till självkostnad. En andel kostade 250 euro och utdelningen var högst 6 % | exempel där ersättningen för kapitalet hålls skild från elpriset |

**Svar på de fyra frågorna.** Det som står under ”förslag” är min tillämpning av byggstenarna, inte något en källa föreskriver för vindkraft.

Tabell 24. Fyra frågor [#](#tabell-24)

<a id="tabell-24"></a>

| fråga | förslag | stöd | att se upp med |
|---|---|---|---|
| Hur hanteras elen? | all produktion läggs ihop. Andelen q blir medlemsel med en fast mängd eller en kvotdel per andel, resten säljs | leveransrätter; [avsnitt 7.4](#74-mangd) och [7.5](#75-prisbildning) | fast mängd lägger vind- och prisrisken på föreningen |
| Hur fördelas kostnaderna? | gemensamma kostnader efter delarnas storlek. Ett lån hör till den del det finansierar | B11; kapital efter användning | risken delas inte juridiskt ([6.8](#68-tva-delar)) |
| Vad betalar en ny medlem? | andelens del av det egna kapitalet, räknat med återanskaffningsvärde: i en ny park insatsen, senare ett pris som följer förnyelsefonden och slitaget. Samt andel i buffert och startkostnader | leveransrätter; kapacitetsbevarande; fripassagerarproblemet | enligt lagen kan återbetalningen av insatsen vara begränsad ([avsnitt 8](#8-skatt)). Hur ett högre inträdespris ska utformas kräver jurist |
| Vad kostar elen? | medlemsdelens självkostnad med förnyelseavsättning. Vid förvalet 0 % hålls ersättning för insatsen utanför priset och beslutas för sig | självkostnad med fond; Ecopower | uttagsskatt mot marknadsvärdet ([avsnitt 8](#8-skatt)) |

**Vad upplägget kallas** och hur det syns i en förenings handlingar står i [avsnitt 6.11](#611-leva-vidare).

<a id="611-leva-vidare"></a>

### 6.11 föreningen som lever vidare: benämning, uttalanden, nyckelord och visning [#](#611-leva-vidare)

**Inriktningen (B13):** föreningen vill finnas kvar efter att den första parken är uttjänt. Medlemmarna sparar under tiden, via elpriset eller på annat sätt, till ny produktion.

#### vad kallas principen?

**Ingen etablerad benämning på hela upplägget, en rätt till el i all framtid, har hittats.** Redovisningens teori har däremot namn på den avgörande frågan: **vilket kapital ska bevaras?** Den skiljer på finansiellt kapitalbevarande, mätt i kronor eller i köpkraft, och fysiskt kapitalbevarande, där förmågan att producera ska finnas kvar. Överskott räknas först när det valda kapitalet är bevarat ([Australian Accounting Standards Board, 2019, punkt 8.3–8.4](https://standards.aasb.gov.au/node/342), som återger det internationella föreställningsramverket). Den svenska elnätsrapporten kallar det senare för en **kapacitetsbevarande** princip ([Hellström, 2025, s. 3](https://ei.se/download/18.6899b088196f63db43144a4/1748329870912/Konsultrapport-Metodutveckling-el-och-gasn%C3%A4t-Kapitalv%C3%A4rderingsmetod-och-%C3%B6verg%C3%A5ngseffekter-J%C3%B6rgen-Hellstr%C3%B6m.pdf#page=3)).

Tabell 25. Tre saker som kan bevaras. Exempel för 1 000 kWh per år: insats 3 700 kr, 25 år, och 2 % årlig prisökning både allmänt och för en ny park (antagande) [#](#tabell-25)

<a id="tabell-25"></a>

| vad som bevaras | namn | mål efter 25 år | vad det räcker till |
|---|---|---|---|
| Kronbeloppet | nominellt kapitalbevarande | 3 700 kr | insatsen tillbaka i kronor. Köpkraften motsvarar cirka 2 260 kr i dagens värde |
| Köpkraften | köpkraftsbevarande | 6 070 kr | lika mycket att handla för som från början |
| Förmågan att producera | **kapacitetsbevarande** (fysiskt kapitalbevarande) | priset på ny kapacitet för 1 000 kWh, här 6 070 kr | rätten kan fortsätta utan ny insats |

De två sista får samma belopp bara för att exemplet antar samma prisökning. Blir ny vindkraft billigare eller dyrare än annat skiljer de sig.

Närliggande kooperativa begrepp är **odelbara reserver** och ”asset lock”: reserver som aldrig delas ut till medlemmarna, inte heller vid upplösning ([Canadian Worker Co-operative Federation, 2021](https://canadianworker.coop/wp-content/uploads/2021/10/indivisible-reserves-CWCF-Part-1-Oct-6-2021.pdf)). De håller kvar kapital i kooperativet men säger inte att det räcker till en ny park.

Delarna av upplägget kan benämnas så här:

- **leveransrätt:** rätten, knuten till kapitalinsatsen ([avsnitt 6.10](#610-teorier)),
- **kapacitetsbevarande:** föreningen behåller förmågan att producera,
- **förnyelsefond:** sparade pengar för ny produktion, och
- **generationsskifte** eller ”repowering”: gamla verk byts mot nya.

Arbetsnamnet i PRD:n är **bestående leveransrätt med kapacitetsbevarande**. Det är ett eget namn, inte en vedertagen term. SVEF använder uttrycket ”Evig El”.

#### har föreningen bevarat insatsens värde även om den inte bygger nytt?

**Inte automatiskt.** Kronbeloppet finns kvar bara om priset har täckt avskrivningen, inga förluster har ätit av kapitalet, pengarna inte har delats ut eller använts till annat, och tillgångarna är värda vad de är bokförda till. Köpkraften kräver dessutom uppräkning eller avkastning.

**Ett exempel visar varför man måste se i balansräkningen.** Jönköping Energi Vind skriver i sina svar till medlemmarna att priskalkylen tar höjd för värdeminskningen, så att föreningen får ekonomiska förutsättningar att investera i ett nytt verk, och att priset även ska bevara medlemskapitalets värde på lång sikt ([JE Vind, u.å. b](https://www.jevind.se/)). En utredning om inlösen redovisar bokslutet 2024-12-31 ([Jönköping Energi, 2025, s. 3](https://cdn.gracestudio.io/jevind/Utredning_inloesen_andelar_20250304_Publ_version_3e8bc3a691/Utredning_inloesen_andelar_20250304_Publ_version_3e8bc3a691.pdf#page=3)): medlemsinsatser 33,5 miljoner kronor och eget kapital 13,9 miljoner. Räkneexemplet ger en medlem som går ur **41,5 %** av insatsen. Föreningen höjde priset från 2023 och angav ökade profilkostnader, alltså skillnaden mellan vad produktionen säljs för och vad medlemselen kostar ([JE Vind, u.å. c](https://cdn.gracestudio.io/jevind/Fragor_och_svar_kring_prisjustering_2023_540bd9f020/Fragor_och_svar_kring_prisjustering_2023_540bd9f020.pdf)). Det är mekanismen i [avsnitt 7.5](#75-prisbildning).

**Att bevara insatsen och att kunna leverera elen är två olika krav.** Vilket som är strängast beror på hur stor insatsen är jämfört med vad produktionen bakom andelen kostar.

Tabell 26. Vad som behövs efter 25 år för en andel om 1 000 kWh per år, med 2 % prisökning (antagande) [#](#tabell-26)

<a id="tabell-26"></a>

| krav | insats 3 700 kr (byggkostnadens andel) | insats 14 000 kr (SVEF:s andelspris, [tabell 5](#tabell-5)) |
|---|---|---|
| Insatsen tillbaka i kronor | 3 700 kr | 14 000 kr |
| Insatsen med samma köpkraft | cirka 6 070 kr | cirka 22 970 kr |
| Ny produktion för 1 000 kWh per år | cirka 6 070 kr | cirka 6 070 kr |
| Ny produktion för 2 000 kWh per år, om lika mycket såld el ska följa med, utan lån | cirka 12 140 kr | cirka 12 140 kr |

- Vid **3 700 kr** är det ett lägre krav att ge tillbaka kronorna än att förnya produktionen.
- Vid **14 000 kr** är det tvärtom: att ge tillbaka 14 000 kr kräver mer pengar än att förnya produktion för 1 000 eller 2 000 kWh. Beloppet motsvarar efter 25 år cirka 8 530 kr i dagens värde.
- Avskrivningen i elpriset ger bara tillbaka vad anläggningen kostade. Den del av en insats som är högre än så finns kvar bara om den har lagts i tillgångar som behåller sitt värde, och inte har gått till kostnader eller förluster. Det syns i balansräkningen.
- Räkningen säger inget om SVEF:s balansräkning eller villkor för återbetalning ([fråga Ö12](#17-oppna-fragor)).

**Kalkylen visar därför två besked, båda enligt planen:** om sparandet i elpriset räcker för att **bevara insatsens värde** (kronorna, och med samma köpkraft) och om det räcker för att **förnya produktionen** (förnyelsetäckningen). Det ena kan vara uppfyllt utan det andra. Kalkylen följer inte föreningens eget kapital år för år (B16). Om insatsen **verkligen** är bevarad syns i föreningens balansräkning, där eget kapital jämförs med insatserna ([tabell 28](#tabell-28)).

#### har föreningar uttalat att de ska leva för evigt?

**Ja, några uttrycker inriktningen, på olika sätt och med olika styrka.** Urvalet är litet.

Tabell 27. Vad föreningar uttalar om tiden efter verken [#](#tabell-27)

<a id="tabell-27"></a>

| förening | uttalande | bindande och pengar, enligt underlaget här |
|---|---|---|
| **SVEF** | ”Evig El”: ett varumärke för att löpande återinvesteringar i förnybar el ska ge ett evigt flöde av el ([Malmberg, u.å.](https://niclasmalmberg.wordpress.com/evig-el/)). Vice ordföranden uppger i en artikel att andelarna ska vara minst lika lönsamma för barnbarnen och deras barn ([Malmberg, 2023](https://matochklimat.nu/vindkraftskooperativet-som-gar-mot-strommen/)) | nya investeringar har gjorts: ett förvärv av tre verk, 10,5 MW, meddelades 2019 ([VINDKRAFTSnyheter, 2019](https://www.vindkraftsnyheter.se/20190802/5751/evig-el-koper-projektet-tradet)). Stadgar och balansräkning ingår inte i underlaget |
| **VästanVind** | stadgarnas § 3: föreningen ska bygga upp ett kapital som säkrar bland annat drift, demontering och **återuppförande** av verken ([VästanVind, u.å.](https://www.lawinsider.com/sv/contracts/9XENIJyQM9N)) | står i en stadgetext återgiven hos en tredje part. Texten hänvisar till 1987 års lag och kan vara äldre än dagens stadgar. Pengarna ingår inte i underlaget |
| **Jönköping Energi Vind** | priset ska ge förutsättningar att investera i ett nytt verk ([JE Vind, u.å. b](https://www.jevind.se/)) | stadgarna anger ändamålet utan krav på förnyelse (§ 2). Fritt eget kapital får fonderas, föras i ny räkning eller delas ut (§ 22). Upplösning kräver två stämmor, en majoritet på nio tiondelar vid den senare och energibolagets godkännande (§ 24). Stadgetexten hänvisar till 1987 års lag ([JE Vind, u.å. a](https://cdn.gracestudio.io/jevind/stadgar_jevind_0dd96c784c/stadgar_jevind_0dd96c784c.pdf)). Bokfört eget kapital 2024: 41,5 % av insatserna |
| **Kvarkenvinden** | inget löfte: stämman avgör efter livslängden om verken ska uppgraderas med mer pengar från medlemmarna eller rivas ([Kvarkenvinden, u.å.](https://kvarkenvinden.se/fragor-och-svar/)) | öppet |
| **Kalmarsund Vind 2** | ska verka för ny förnybar produktion när behov finns (§ 1) ([Kalmarsund Vind 2, u.å.](https://kalmarenergi.se/vind/kalmarsundvind/stadgar/)) | återbetalningen ska beakta avskrivning (§ 4). En paragraf om ny produktion är alltså inte samma sak som bevarad insats |
| **Dala Vindkraft** | ordföranden uppgav 2022 att medlemskapet upphör när verket rivs ([Dalakraft, 2022](https://www.dalakraft.se/2022/07/01/om-du-flyttar-eller-vindkraftverket-rivs/)) | rätten har ett slut |

#### nyckelord: så ser man om en förening är byggd för att kunna bygga nytt

**Tre frågor, i den ordningen:** 1) Finns löftet? 2) Binder stadgarna föreningen? 3) Finns pengarna?

Tabell 28. Var man letar och efter vad [#](#tabell-28)

<a id="tabell-28"></a>

| var | sökord | tyder på förnyelse | varningstecken |
|---|---|---|---|
| Webbplats och frågor och svar | förnya, nytt verk, återinvestera, uttjänt, tjänat ut, generationsskifte, repowering, evig, kommande generationer, bevara medlemskapitalets värde | ett uttalat mål med beskrivet sätt | ”stämman avgör”, ”skjuta till mer pengar”, ”rivas”, ”medlemskapet upphör” |
| Stadgar: ändamål | långsiktigt, ny produktion, ersätta, återuppförande, bygga upp kapital | förnyelse ingår i ändamålet | bara drift och försäljning av befintliga verk |
| Stadgar: medlemspris | avskrivningar, värdeminskning, återanskaffning, självkostnad | priset **ska** täcka avskrivning och förnyelse | ”utöver avskrivningar” som miniminivå, eller inget krav |
| Stadgar: vinst och fonder | förnyelsefond, investeringsfond, fond för visst ändamål, fonderas, återbäring, insatsränta | avsättning **ska** göras, till bestämt ändamål | ”fonderas och/eller” delas ut, alltså frivilligt |
| Stadgar: utträde | återbetalning, avskrivningar, nedskrivningar, nominellt belopp, överlåtelse | villkor som håller kapitalet kvar eller låter andelen säljas | stora uttag möjliga utan plan, eller insats som skrivs ned med tiden |
| Stadgar: upplösning | likvidation, majoritet, behållna tillgångar | höga krav för att upplösa, odelbara reserver | lätt att upplösa och dela ut |
| Årsredovisning, förvaltningsberättelsen | investering, förnyelse, plan, livslängd | förnyelseplan med belopp och tid | inget om tiden efter verken |
| Årsredovisning, siffrorna | eget kapital mot medlemsinsatser, ansamlad förlust, avskrivningstid, kassa och placeringar, nya anläggningar | eget kapital minst lika stort som insatserna, och sparade medel eller nyare anläggningar | eget kapital tydligt lägre än insatserna |

- En **avsättning för nedmontering** är pengar för att riva, inte för att bygga nytt.
- Lagen kräver att stadgarna anger grunderna för vinstfördelning och hur återstående tillgångar fördelas vid upplösning ([lag 2018:672, 3 kap. 1 §](https://lagen.nu/2018:672)). Där finns alltså två av ställena att läsa.
- Förnyelsen behöver inte ske genom en fond. En förening med verk av olika ålder kan **förnya löpande**. Då visar anläggningarnas ålder och värde mer än kassan.

Tabell 29. Förslag till nivåer för hur säker förnyelsen är. Nivåerna är PRD:ns egna [#](#tabell-29)

<a id="tabell-29"></a>

| nivå | betyder |
|---|---|
| 0 | rätten har ett slut, eller frågan är öppen |
| 1 | målet är att betala tillbaka insatsen |
| 2 | uttalat mål att förnya, utan krav i stadgarna |
| 3 | krav i stadgarna att bygga upp kapital för förnyelse |
| 4 | krav i stadgarna, förnyelseplan och årligen redovisad täckning |

Nivån säger hur starkt **löftet** är. Om pengarna räcker visas av förnyelsetäckningen. **Inget exempel på nivå 4 har hittats.**

#### hur kalkylen ska visa det (förslag)

**Fält:**
- **Inriktning efter verkens livslängd:** avveckla och betala tillbaka kronbeloppet · bevara köpkraften · **förnya produktionen** · inte beslutad. Förvalet är **förnya produktionen** (B14).
- **Hur bindande:** nivå 0–4.
- **Prisökning för en ny park** och **allmän prisökning** (%/år), och **avkastning efter skatt på sparade medel** (%/år). Alla märks som antaganden.

**Resultat:**
1. En **etikett överst** i föreningens del av kalkylen, till exempel ”Inriktning: förnya produktionen · nivå 2, ej bindande”.
2. **Förnyelsen som egen rad i medlemspriset**, i öre/kWh, skild från driften.
3. Ett diagram år 0–25 med **behov** och **planerat sparande**, och från år 1 talet **förnyelsetäckning**: vad avsättningen i priset ger, med valda antaganden, delat med den förbrukade delen av återanskaffningsvärdet. För en enda park vid år t är behovet återanskaffningsvärdet år t × t / 25. Byggs ny produktion under tiden räknas dess återstående värde med bland det sparade. Täckningen blir under 100 % när till exempel en ny park väntas bli dyrare än den allmänna prisökningen, eller när det sparade ger för liten avkastning.
4. **Marknadsdelens överskott eller underskott** mot avkastningskravet, eftersom det avgör om det sparade kan finnas kvar. Föreningens eget kapital år för år kräver lånets villkor och ingår inte (B16).
5. Vid år 25: vad planen saknar, i miljoner kronor och i kronor per andel, och vad en medlem då skulle behöva skjuta till.
6. En varning när inriktningen är att förnya och den planerade täckningen är under 100 %.

Tabell 30. Vad förnyelsen kostar första året per 1 000 kWh för att nå 6 070 kr. Drift 123 kr tillkommer. Antaganden som i [tabell 25](#tabell-25) [#](#tabell-30)

<a id="tabell-30"></a>

| sätt att spara | avsättning första året, kr | med drift, öre/kWh |
|---|---|---|
| räknas upp 2 % per år, sparat ger 2 % | 151 | 27,4 |
| räknas upp 2 % per år, ingen avkastning | 190 | 31,3 |
| lika belopp varje år, sparat ger 2 % | 190 | 31,3 |
| lika belopp varje år, ingen avkastning | 243 | 36,6 |

**Allt detta är en plan.** Om pengarna verkligen finns kvar syns i föreningens balansräkning, eftersom förluster på marknadsdelen tas ur samma förening. **Investerarvyns lönsamhetstal ändras inte** av inriktningen. Det som ändras är medlemspriset och hur mycket föreningen sparar. Det som sparas utöver den bokförda avskrivningen blir ett överskott i redovisningen, och skatten på det ska utredas ([fråga Ö28](#17-oppna-fragor)).

<a id="612-per-elomrade"></a>

### 6.12 förval per elområde: insats, pris på andelsel och spotpris [#](#612-per-elomrade)

**Räknat utan nätkostnad** (nätläget Ingen). Andelsägarsidan startar sedan B30 i nätläget Bas ([nätläget Bas](#natlage-bas-forval)), så sidans förvalda tal skiljer sig något.

**Beslut B15.** Räkningen gäller grundexemplet som **två verk på 5 MW**, med huvudkalkylens kod och förval 2026-11-30 och elområdets standardvärden för spotpris, prisfaktor och fastighetsskatt.

**Insats:** **3 700 kr för 1 000 kWh per år**, byggkostnadens andel. Den är lika i alla områden eftersom samma byggkostnad och kapacitetsfaktor (0,37) antas. Verklig vind och kostnad skiljer sig mellan platser. Buffert och startkostnader tillkommer och saknar förval. Med bufferten i [avsnitt 6.7](#67-naturlig-insats) blir det cirka 4 400 kr före startkostnader. **Läggs bufferten till i insatsen sjunker avkastningen i procent.**

Tabell 31. Pris på andelsel första året med medlemsdelens kalkylränta 0 %, öre/kWh, **rent elpris** (utan energiskatt, moms och nätavgift), i dagens penningvärde [#](#tabell-31)

<a id="tabell-31"></a>

| del | SE1 | SE2 | SE3 | SE4 |
|---|---|---|---|---|
| drift (11 öre/kWh och 42 100 kr/MW) | 12,3 | 12,3 | 12,3 | 12,3 |
| kapitalet tillbaka: annuitet vid 0 % över 25 år (förnyelseavsättningen) | 14,8 | 14,8 | 14,8 | 14,8 |
| administration (kalkylens driftpåslag) | 3,0 | 3,0 | 3,0 | 3,0 |
| nedmontering (600 kkr/MW fördelat på 25 år, utan ränta) | 0,7 | 0,7 | 0,7 | 0,7 |
| fastighetsskatt, schablon för år 1 | 1,0 | 0,9 | 1,4 | 1,6 |
| arrende, 3,5 % av intäkten | 0,8 | 0,9 | 1,6 | 1,9 |
| närboendeersättning, kalkylens antagna bostäder | 0,2 | 0,2 | 0,4 | 0,4 |
| **pris på andelsel** | **32,8** | **32,9** | **34,2** | **34,7** |

Delarna är avrundade, så en summa kan skilja 0,1 från raderna.

- **Förnyelsen:** 14,8 öre är i dagens penningvärde. I löpande priser, med 2 % prisökning och 2 % avkastning på det sparade (antaganden), är det 15,1 öre första året ([avsnitt 6.11](#611-leva-vidare)).
- **Arrende och närboendeersättning** räknas på parkens intäkt på marknaden (spotpris × prisfaktor), inte på medlemspriset. Om det är rätt underlag för medlemselen är öppet ([fråga Ö10](#17-oppna-fragor)).
- **De räknas på spotpriset vid start.** Ett annat antaget startpris eller elområde ger därför ett något annat medlemspris. Prisbanan och senare spotpriser ändrar inte priset i kalkylen. Hur ersättningarna ska stämmas av mot utfallet är öppet ([fråga Ö25](#17-oppna-fragor)).
- **Fastighetsskatten** är en annan efter de första fyra åren i kalkylen.
- **Saknas:** buffert, bygdemedel (förvalt 0 kr i kalkylen), startkostnader, nätkostnader (nätläget är Ingen) och uttagsskatt. Varje post som tillkommer i priset sänker avkastningen nedan.
- Priset är **inte garanterat.**

#### medlemmens avkastning på insatt kapital

**Vid 0 % är avkastningen att elen blir billigare** (B17). Den räknas så här:

> avkastning i procent = (spotpris + påslag − pris på andelsel) × 1,25 × 1 000 kWh / 3 700 kr

Momsen räknas med, eftersom hushållet sparar den också. Energiskatten är lika med och utan andelar.

Tabell 32. Avkastningen första året på 3 700 kr för 1 000 kWh, medlemsdelens kalkylränta 0 %. Påslaget 8 öre är kalkylens förval [#](#tabell-32)

<a id="tabell-32"></a>

| steg | SE1 | SE2 | SE3 | SE4 |
|---|---|---|---|---|
| antaget spotpris, öre | 30 | 35 | 55 | 60 |
| utan andelar: spotpris och påslag, öre | 38 | 43 | 63 | 68 |
| pris på andelsel, öre | 32,8 | 32,9 | 34,2 | 34,7 |
| **lägre elpris, öre/kWh exkl. moms** | **5,2** | **10,1** | **28,8** | **33,3** |
| **lägre elpris, öre/kWh med moms** | **6,5** | **12,6** | **36,0** | **41,6** |
| kronor per år | 65 | 126 | 360 | 416 |
| **avkastning på 3 700 kr** | **1,8 %** | **3,4 %** | **9,7 %** | **11,3 %** |
| för jämförelse: andelsel mot spotpriset utan påslag, öre exkl. moms (minus = dyrare) | −2,8 | +2,1 | +20,8 | +25,3 |
| efter ett eget krav på 4 % av insatsen (148 kr), kronor per år | −83 | −22 | +212 | +268 |
| samma sak i öre/kWh med moms (minus = dyrare än utan andelar) | −8,3 | −2,2 | +21,2 | +26,8 |
| slutkostnad för elen med energiskatt 36 öre och moms: andelsel och utan andelar, öre | 86 och 93 | 86 och 99 | 88 och 124 | 88 och 130 |

**Vad procenttalet förutsätter:**

- **Insatsen behåller sitt värde.** Då är besparingen ren avkastning, och eftersom värdet är räknat i dagens penningvärde är den **real**. Går värdet förlorat helt eller delvis är avkastningen lägre.
- **Allt andelen ger används.** El som hushållet inte förbrukar ger ingen besparing.
- **Det är första året** med dagens antagna priser. Det är inte en internränta över 25 år, och det är inte garanterat.
- Skatt för hushållet har inte utretts. En jämförelse med annat sparande ska göras efter skatt.

Tabell 33. Om medlemsdelen i stället har en kalkylränta över 0 %: pris, lägre elpris och avkastning via priset, SE4 [#](#tabell-33)

<a id="tabell-33"></a>

| medlemsdelens ränta | pris på andelsel, öre | lägre elpris, öre exkl. moms | avkastning via lägre elpris |
|---|---|---|---|
| 0 % | 34,7 | 33,3 | 11,3 % |
| 2 % | 38,8 | 29,2 | 9,9 % |
| 4 % | 43,6 | 24,4 | 8,3 % |
| 5,2 % | 46,7 | 21,3 | 7,2 % |

Pris på andelsel för alla områden vid 2 %: 36,9, 37,1, 38,4 och 38,8 öre (SE1–SE4). Vid 4 %: 41,7, 41,8, 43,1 och 43,6. Vid 5,2 %: 44,8, 44,9, 46,2 och 46,7.

Vid 4 % betalar medlemmen i SE4 8,9 öre mer per kWh, med moms 11,1 öre eller 111 kr per 1 000 kWh och år. Räntedelen utan moms är i genomsnitt över 25 år 89 kr per år (annuiteten 237 kr minus 148 kr för kapitalet). Det är vad som i genomsnitt kan komma tillbaka som ränta på insatsen. **Momsen, 22 kr, kommer inte tillbaka.** Procenttalet i tabellen och räntan ska därför inte bara läggas ihop: 8,3 % och i genomsnitt 2,4 % blir 10,7 %, mot 11,3 % vid 0 %.

#### marknadsdelen och vad den gör med avkastningen

Tabell 34. Marknadsdelen första året med kalkylräntan 5,2 % real, öre/kWh [#](#tabell-34)

<a id="tabell-34"></a>

| post | SE1 | SE2 | SE3 | SE4 |
|---|---|---|---|---|
| intäkt: spotpris × prisfaktor | 22,5 | 26,3 | 46,8 | 54,0 |
| krav: drift, kapitalkostnad 26,8 och samma övriga poster som i priset | 44,8 | 44,9 | 46,2 | 46,7 |
| **över eller under kravet** | **−22,3** | **−18,6** | **+0,5** | **+7,3** |
| miljoner kronor per år (16 206 MWh) | −3,6 | −3,0 | +0,1 | +1,2 |
| marknadsdelens verkliga reala avkastning över 25 år, om priser och produktion står stilla | negativ | negativ | cirka 5,4 % | cirka 7,8 % |
| uttagsskatt på medlemselen, öre/kWh, om den ska betalas | 0 | 0 | 2,6 | 4,0 |

Marknadsdelen tillhör föreningen, så den påverkar vad medlemmen får. Hur mycket beror på fallet.

Tabell 35. Medlemmens avkastning första året när marknadsdelen räknas med, kronor per 1 000 kWh medlemsel. Förutsätter att allt överskott når medlemmen och att allt underskott bärs av hen [#](#tabell-35)

<a id="tabell-35"></a>

| fall | SE1 | SE2 | SE3 | SE4 |
|---|---|---|---|---|
| **50 / 50:** lägre elpris | 65 | 126 | 360 | 416 |
| **50 / 50:** marknadsdelen över eller under kravet 5,2 % | −223 | −186 | +6 | +73 |
| **50 / 50:** summa på 3 700 kr | −158 kr, −4,3 % | −60 kr, −1,6 % | 366 kr, 9,9 % | 489 kr, 13,2 % |
| **100 / 50:** lägre elpris | 65 | 126 | 360 | 416 |
| **100 / 50:** marknadsdelens intäkt minus drift, övriga poster och 148 kr för kapitalets värde | −103 | −66 | +125 | +193 |
| **100 / 50:** summa på 7 400 kr | −38 kr, −0,5 % | 60 kr, 0,8 % | 485 kr, 6,6 % | 609 kr, 8,2 % |
| **100 / 100:** lägre elpris, på 3 700 kr | 65 kr, 1,8 % | 126 kr, 3,4 % | 360 kr, 9,7 % | 416 kr, 11,3 % |

- **50 / 50:** medlemmen har inga pengar i marknadsdelen men bär ändå dess utfall, eftersom föreningens enda eget kapital är insatserna. Raden förutsätter att bankens ränta ryms i 5,2 %. Den är högre eller lägre för medlemmarna om banken i verkligheten tar mindre eller mer. **Det högre procenttalet i SE4 kommer av belåningen:** samma belåning gör förlusterna i SE1 och SE2 större.
- **100 / 50:** inget lån. Här jämförs lika med lika: kapitalets värde bevaras i båda halvorna, och resten är avkastning. Talet är lägre än den reala avkastningen över 25 år i [tabell 34](#tabell-34), som räknar att kapitalet betalas tillbaka successivt.
- **Överskott når inte medlemmen av sig självt.** Det kan gå till buffert, förnyelse och skatt eller delas ut efter beslut ([fråga Ö30](#17-oppna-fragor)). Uttagsskatt och föreningens inkomstskatt ingår inte.

**I kalkylen** visas insats, pris på andelsel, **medlemmens avkastning i kronor, procent och öre/kWh** och marknadsdelens utfall **tillsammans** för valt elområde, med en varning när marknadsdelen inte når sitt krav.

<a id="formel-m-q"></a>

#### formeln för alla val av m och q [#](#formel-m-q)

**Beslut B23.** [Tabell 35](#tabell-35) visar tre val av m och q. Kalkylen räknar alla val med samma formel, för första året och per 1 000 kWh medlemsel:

> summa = lägre elpris (med moms) + marknadsdelens resultat

> marknadsdelens resultat = (intäkt − drift och övriga poster − lånade pengar i marknadsdelen × a(r, n) − medlemmarnas egna pengar i marknadsdelen × 1/n) / (q × E) × 1 000

- Intäkt, drift och övriga poster avser marknadsdelens el, (1 − q) × E.
- **Lånade pengar** i marknadsdelen kostar annuiteten a(r, n) med marknadsdelens kalkylränta r (förval 5,2 % real) över livslängden n (förval 25 år).
- **Medlemmarnas egna pengar** där räknas bara med återbetalningen, 1/n per år. De är (m − q) × I när m är större än q, annars 0. De lånade pengarna är (1 − q) × I minus medlemmarnas egna pengar i delen.
- Insats per 1 000 kWh medlemsel = m × I / (q × E) × 1 000. I är investeringen och E hela produktionen.
- Med q = 0 finns ingen medlemsel, och talen per 1 000 kWh visas inte.
- Marknadsdelens resultat har ingen moms, som i tabell 35.
- Är medlemsdelens kalkylränta över 0 % ingår räntan i priset och minskar det lägre elpriset. Ränta som senare kan betalas tillbaka på insatsen räknas **inte** med i summan ([6.3](#63-formler)). Sidan säger det.

**Formeln för andra val än 50 / 50, 100 / 50 och 100 / 100 är en utvidgning av tabell 35.** Den ger tabellens tre fall så när som på avrundning: tabellen utgår från insatsen 3 700 kr och delvis avrundade öretal, medan kalkylen räknar med oavrundade tal (insatsen är då cirka 3 702 kr).

**När procent visas (B23).** Procent av insatsen visas bara när m är minst lika med q och m är över 0. Annars visas en förklaring. Kronor och öre/kWh visas för alla val med medlemsel.

**Ägande och uttag (B24).** Det naturliga är att medlemmarnas andel av ägandet motsvarar uttaget i kWh, q = m. Det är förvalet, och q följer m tills läsaren ändrar q (B10).

- **q mindre än m** är ett rimligt val. En medlem kan till exempel äga en andel som motsvarar 2 000 kWh per år men få lägre pris på 1 000 kWh. Resten säljs på marknaden. Vid m / q = 100 / 50 har föreningen inget banklån.
- **q större än m** är tillåtet. Kalkylen varnar tydligt: medlemmarna tar ut en större andel el än de äger, en del av medlemsdelen är lånad, vid 0 % medlemsränta finns lånets ränta inte med, och **kronsumman är därför för hög.** Procent visas inte.

<a id="jamfor-agande"></a>

#### jämförelsen mellan att äga uttaget och att äga allt [#](#jamfor-agande)

**Beslut B25.** Sidan har en tabell (Tabell 7 på andelsägarsidan) som jämför **m = q** med **m = 100 %** vid valt q. Vid förvalet blir det 50 / 50 mot 100 / 50, och vid q = 30 % 30 / 30 mot 100 / 30. Kolumnerna följer valt q, **inte** valt m, och sidan säger det. Elområde, medlemsdelens kalkylränta och övriga val är desamma i båda kolumnerna.

- **Rader,** per 1 000 kWh medlemsel och för första året: insats, summa första året och avkastning.
- **Kolumnen skillnad:** extra insats, extra summa och avkastningen på den extra insatsen (extra summa / extra insats).
- **Vid q = 100 %** är kolumnerna lika, och **vid q = 0** finns inget att jämföra. Då visas en förklaring i stället för talen.
- **Förklaringar** vid hovring, tangentbordsfokus och tryck, för begreppen och för varje värde, med uträkningen i aktuella tal ur samma resultat som tabellen.

**Vad den extra insatsen ger.** Priset på andelsel och det lägre elpriset är desamma i båda kolumnerna, så skillnaden ligger i marknadsdelen: lånet kostar annuiteten a(r, n), medlemmarnas egna pengar bara återbetalningen 1/n. Därför gäller

> avkastning på den extra insatsen = a(r, n) − 1/n

där a(r, n) är annuiteten på 1 krona. Med r = 5,2 % och n = 25 år blir det 7,24 % − 4,00 % = **3,24 %**. Talet beror **bara** på marknadsdelens kalkylränta och livslängden: inte på q, elområdet, elpriset eller medlemsdelens kalkylränta. Det säger därför inte att helheten går ihop. Det är lägre än 5,2 % eftersom räntan betalas på en skuld som minskar: jämnt utslagen över 25 år blir den i snitt 3,24 % av det ursprungliga lånet per år, och kalkylen använder det snittet också första året. Resultatet bygger på att lånet kostar r realt. Tar banken mindre blir vinsten av att slippa lånet mindre. Tar banken mer blir den större, men då täcker kalkylräntan inte lånet.

I SE4 med förvalen: insatsen går från cirka 3 700 till cirka 7 400 kr och summan från 489 till 609 kr, alltså cirka 120 kr mer.

<a id="forklaringar-och-jamforpris"></a>

#### förklaringar i sammanställningen och jämförelsepriset i klartext [#](#forklaringar-och-jamforpris)

**Beslut B26.** Varje rad i sammanställningen (jämförelsetabellen) har en förklaring med uträkningen i aktuella tal, vid hovring, fokus och tryck. Raderna om parken ligger i den gemensamma kärnan och gäller alla kalkyler. Resultaten ändras inte.

- **Raderna om parken** (produktion, intäkt, investering, kapitalkostnad, kostnad per kWh, överskott, LCOE, nuvärde och internränta) gäller hela parken som om all el såldes. De beror inte på m, q eller medlemsdelens kalkylränta, och andelsägarsidan säger det.
- **Vad kostar en kWh?** Förklaringen till pris på andelsel och till LCOE visar bryggan. I SE4 med förvalen: kostnad per kWh 39,1 öre (drift 12,3 och kapital 26,8) plus administration, nedmontering, fastighetsskatt, arrende och närboendeersättning, 7,6 öre, är **46,7 öre**: hela kostnaden med 5,2 % på allt kapital, lika med marknadsdelens krav och med priset vid medlemsränta 5,2 %. **Pris på andelsel, 34,7 öre,** är samma poster med kapitalet bara tillbaka (14,8 i stället för 26,8). Skillnaden, 12,0 öre, är ränta som inte tas ut: avkastning som medlemmarna avstår på egna pengar, eller, om delen är lånad, en kostnad som måste täckas på annat sätt. LCOE är 40,8 öre och skiljer sig från 39,1 genom det som händer efter år 1: degraderingen, nedmonteringen och restvärdet.
- **Marknadsdelen över eller under kravet:** (intäkt − krav) × marknadsdelens el, år 1. Noll betyder att delen precis ger sin kalkylränta, plus mer än så och minus att kravet inte nås. Minus är inte i sig en kontant förlust.

**Beslut B27.** Vid fältet Elhandelspåslag visas **jämförelsepriset i klartext**, vad el antas kosta hushållet utan andelar år 1: spotpris plus påslag, och slutkostnaden med energiskatt och moms. I SE4 med förvalen 68 öre respektive 130 öre. Förvalet 68 öre (60 + 8) är **inte ändrat**.

Sidan har en tabell (Tabell 8 på andelsägarsidan) med SCB:s månadsstatistik, rörligt månadsavtal och villa utan elvärme, öre/kWh utan elskatt, moms och nätavgift ([Statistiska centralbyrån, 2026](https://www.statistikdatabasen.scb.se/pxweb/sv/ssd/START__EN__EN0301__EN0301A/SSDManadElhandelpris/)). Underlaget och hämtningsskriptet ligger i [`underlag/`](https://github.com/kentlundgren/Vindkraft/tree/main/vindkraftskalkyl/underlag).

| år | SE1 | SE2 | SE3 | SE4 |
|---|---|---|---|---|
| 2022 | 85,2 | 88,1 | 161,4 | 185,0 |
| 2023 | 67,6 | 68,0 | 81,7 | 98,6 |
| 2024 | 48,2 | 47,8 | 61,6 | 77,8 |
| 2025 | 38,9 | 38,7 | 72,5 | 89,0 |
| medel 2022–2025 (48 månader) | 60,0 | 60,7 | 94,3 | 112,6 |
| sidans förval: schablonspotpris och påslag 8 öre | 38 | 43 | 63 | 68 |

Talen är inte direkt samma sak som spotpris plus påslag. Det är erbjudna priser för nytecknade avtal, utan elskatt, moms och rabatt, och ska användas med försiktighet tillsammans med halvårsstatistikens faktiska priser, där fasta avgifter ingår ([Energimyndigheten, 2025](https://www.scb.se/contentassets/1e73cca715aa4bfba4f951d86537bf59/en0301/en0301_kd_2025_v1_20250324.pdf#page=11)). En andelsägare kan ha fasta avgifter eller påslag också med andelar. Jämförelsepriset bör därför inte utan vidare höjas till talen i tabellen. **Om förvalet ska ändras är inte beslutat.**

<a id="spotpriser-historik"></a>

#### spotpriser 2022–2025 och skillnaden mot kundpriset [#](#spotpriser-historik)

**Beslut B28.** Andelsägarsidan visar spotpriset 2022–2025 (sidans Tabell 9) och hur mycket SCB:s kundpris låg över det samma år (sidans Tabell 10), för förståelsen av jämförelsepriset. **Antaganden och beräkningar ändras inte.** Inga scenarier och ingen regel för prisändringar läggs in.

Spotpris, årsmedel, öre/kWh utan moms:

| år | SE1 | SE2 | SE3 | SE4 | källa |
|---|---|---|---|---|---|
| 2022 | 62,8 | 65,9 | 137,4 | 161,7 | euro per MWh ([Energimarknadsinspektionen, 2024, s. 49](https://ei.se/download/18.70efaa71927169d1c6220f/1728627957132/Sveriges-el-och-naturgasmarknad-2023-Ei-R2024-11.pdf#page=49)), omräknat med årsmedelkursen ([Sveriges riksbank, u.å.](https://api.riksbank.se/swea/v1/ObservationAggregates/SEKEURPMI/Y/2022-01-01/2025-12-31)) |
| 2023 | 45,9 | 45,9 | 59,3 | 74,5 | som 2022 |
| 2024, cirka | 28,5 | 28,0 | 41,0 | 57,0 | härlett ur spann och prisskillnader i en text ([Energiföretagen Sverige, 2024](https://www.energiforetagen.se/pressrum/pressmeddelanden/2024/elaret-2024-lagre-priser-som-vande-uppat--vindkraften-over-40-twh/)) |
| 2025 | 18,4 | 18,2 | 51,2 | 66,9 | tabell ([Energiföretagen Sverige, 2025](https://www.energiforetagen.se/pressrum/pressmeddelanden/2025/elaret-2025-rekordbilligt-i-norr-och-dyrare-i-soder/)) |
| medel 2022–2025, cirka | 38,9 | 39,5 | 72,2 | 90,0 | |
| medel 2023–2025, cirka | 30,9 | 30,7 | 50,5 | 66,1 | |
| sidans spotantagande | 30 | 35 | 55 | 60 | |

Att räkna om ett årsmedelpris med en årskurs ger ett ungefärligt tal. Systempriset 2023 blir så 64,8 öre, mot 64 öre i texten för 2024. Tabell 5 i Ei:s rapport för 2024 används inte, eftersom dess rader inte stämmer med varandra eller med rapportens öretal.

Jämfört med medlet 2023–2025 ligger spotantagandet 0,9 öre under i SE1, 4,3 öre över i SE2, 4,5 öre över i SE3 och 6,1 öre under i SE4. Antagandena är inte räknade ur dessa tal. De har funnits i kalkylen sedan 2026-07-03.

Kundpris (rörligt avtal, villa utan elvärme, B27) minus spotpris samma år, öre/kWh, räknat på oavrundade tal:

| år | SE1 | SE2 | SE3 | SE4 |
|---|---|---|---|---|
| 2022 | 22,5 | 22,3 | 24,0 | 23,3 |
| 2023 | 21,8 | 22,1 | 22,3 | 24,1 |
| 2024, cirka | 19,7 | 19,8 | 20,6 | 20,8 |
| 2025 | 20,5 | 20,5 | 21,3 | 22,1 |
| medel 2022–2025, cirka | 21,1 | 21,2 | 22,1 | 22,6 |
| sidans påslag | 8 | 8 | 8 | 8 |

För villa med elvärme är skillnaden cirka 14–18 öre alla år och områden. Skillnaden är större än sidans 8 öre alla år, **men hela skillnaden är inte ett påslag som försvinner med andelar.** SCB visar erbjudna priser för nya avtal och spotpriset är ett enkelt medel för året. I skillnaden kan bland annat ingå elhandlarens påslag, kostnaden för att leverera efter hushållets förbrukningsprofil och, om de räknas in i månadsstatistiken, fasta avgifter utslagna per kWh. Det sista är en slutsats som inte är belagd för månadsstatistiken. En andelsägare kan ha kvar delar av skillnaden. Underlaget ligger i [`underlag/spotpris_ar.json`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/underlag/spotpris_ar.json).

<a id="parkens-storlek"></a>

#### parkens storlek och nätkostnaden [#](#parkens-storlek)

**Beslut B29.** Andelsägarsidan har **tre knappar** för parkens storlek, i ordningen **två verk, 10 MW (förval)** = 2 × 5 MW, ett verk, 4 MW = 1 × 4 MW och fem verk, 20 MW = 5 × 4 MW.

- Varje knapp sätter **både antal verk och effekt per verk.** Investeringen följer med samma kostnad per MW, och fastighetsskattens båda fält räknas om med elområdets schablon för den nya effekten. Elpris, prisfaktor, räntor, m, q och andra val ändras inte.
- En knapp är markerad när både antal och effekt stämmer. Andra värden markerar ingen.
- **Att slå på, ändra eller ladda om ett nätval byter aldrig park.** En nätadress utan angiven storlek öppnar 2 × 5 MW. `_Verk_1` och `_Verk_5` betyder ett och fem verk om 4 MW, och en annan storlek skrivs `_Park_<antal>x<MW>`.
- Beteendet är ett val per sida (`data-parkval` på knappraden i `natkostnader_ui.js`). Huvudkalkylen, Önnerup och Långhult beter sig som förut.

**Den löpande nätkostnaden är en egen post** bland prisets delar och i marknadsdelens krav, skild från driften. Summorna är desamma. Nätens engångstillägg visas för sig när det är skilt från 0. Det ingår i investeringen och därmed i insats, lån och kapitalkostnad.

I SE4 med förvalen (10 MW, 50 / 50):

| nätläge | pris på andelsel, öre | summa, kr per 1 000 kWh | marknadsdelen över kravet, öre/kWh | löpande nätkostnad, öre/kWh |
|---|---|---|---|---|
| ingen | 34,7 | 489 | +7,3 | 0 |
| bas, typfallet för 10 MW (fall B) | 35,0 | 483 | +7,0 | 0,28 |

Engångstillägget är 0 kr när engångskostnaden antas ingå i investeringen.

<a id="natlage-bas-forval"></a>

#### nätläget Bas är förval på andelsägarsidan [#](#natlage-bas-forval)

**Beslut B30.** Andelsägarsidan startar i **nätläget Bas** med typfallet för parkens effekt (för 10 MW fall B). Adressen utan tillägg visar samma tal som `#Natkostnad_Bas_Typfall`, och inget läggs till i adressen vid start. Ingen går att välja. Adressen för Ingen skrivs ut (`#Natkostnad_Ingen_Typfall`), så att omladdning ger Ingen igen. Huvudkalkylen, Önnerup och Långhult är oförändrade.

I SE4 med förvalen (10 MW, 50 / 50): pris på andelsel **35,0 öre**, summa **483 kr** per 1 000 kWh, avkastning cirka **13,0 %** och marknadsdelen **+7,0 öre** över kravet.

**Förbehållen** visas både vid nätvalet och vid resultatet, och följer valt fall:

- **Anslutningen:** ”Bara löpande nätkostnad. Anslutningen ingår inte, eftersom beloppet saknas.” Texten visas när fallet saknar engångsdel och inget engångsbelopp är ifyllt. Engångskostnaden visas då som uppgift saknas, inte som 0 kr. Fältet ”Ingår engångskostnaden redan i investeringsutgiften?” står på ja, och sidan säger att det är ett obelagt antagande att anslutningen ryms i 12 000 kkr/MW. Systemkraven saknar också belopp.
- **Område och antaganden:** fall B gäller södra Sverige. Att avståndet är 20 km och att Svenska kraftnäts avgifter läggs ovanpå Vattenfalls är antaganden. Nätfallet byts inte med elområdet, så vid SE1–SE3 säger sidan att exemplet gäller södra Sverige och inte visar vad nätet kostar i det valda området.
- **Nettot är skillnaden mellan två stora belopp.** Fall B, 10 MW, år 1: fast 680 000 + effekt 19,1 kr/kW × 10 000 kW = 191 000 + avstånd 2,89 × 20 × 10 000 = 578 000, tillsammans 1 449 000 kr, minus inmatningsersättningen 4,19 öre × 32 412 000 kWh = 1 358 063 kr, netto 90 937 kr per år. Med 10 % lägre ersättning blir nettot cirka 227 000 kr.

**PRD:ns tidigare tabeller och exempel,** bland annat [tabell 12](#tabell-12), [31](#tabell-31), [34](#tabell-34) och [35](#tabell-35) och jämförelsen i [6.12](#jamfor-agande), är **räknade utan nätkostnad** (nätläget Ingen) och behålls så. Testerna räknar dem i det läget.

<a id="7-priser"></a>

## 7. priserna [#](#7-priser)

### 7.1 fem priser med egna namn [#](#71-fem-priser)

<a id="71-fem-priser"></a>

Tabell 36. Prisbegreppen [#](#tabell-36)

<a id="tabell-36"></a>

| nr | namn i kalkylen | betydelse |
|---|---|---|
| P1 | Spotpris i elområdet (årsmedel) | Börspriset, utan påslag, skatt och moms. Elområde och år ska anges. |
| P2 | Parkens realiserade pris | P1 × prisfaktor. Det projektören får för sin el. |
| P3 | Hushållets spotpris | Spotpriset viktat med **när hushållet använder el**. Kan avvika från P1. |
| P4 | Medlemspris | Det andelsägaren betalar för andelselen. |
| P5 | Hushållets jämförelsepris | Vad samma kWh hade kostat utan andelar. |

Vid varje pris visas **område, år, om det är med eller utan moms, vad som ingår och källa eller märkningen antagande**.

<a id="72-lika"></a>

### 7.2 jämför lika med lika [#](#72-lika)

**Namn och visningsregel (beslut B8).** Det jämförbara priset kallas **rent elpris**: priset för själva elen, **utan energiskatt, moms och nätavgift**.

1. **Först** visas medlemspriset som rent elpris, bredvid spotpriset.
2. **Därefter** visas slutkostnaden: rent elpris plus energiskatt, och moms på summan.
3. Nätavgiften visas inte i jämförelsen, eftersom den förutsätts vara densamma med och utan andelar.

Spotpriset är också rent, men det är börspriset. Ett hushåll utan andelar betalar dessutom elhandlarens påslag och får ett pris som beror på när elen används. Den rättvisaste jämförelsen är därför **rent medlemspris mot spotpris plus påslag**, och kalkylen visar spotpriset och påslaget var för sig. Fasta avgifter visas för sig, i båda alternativen.

För SVEF i SE4 från 2026-12-01 är 130 öre inklusive moms lika med **104 öre i rent elpris**, om energiskatten inte ingår. De tidigare visade 67,5 öre är 54 öre. Höjningen är alltså 50 öre.

**Energiskatten ingår sannolikt inte.** Skyldig att betala energiskatten är bland andra den som framställer elen och den som är nätinnehavare ([lag 1994:1776, 11 kap. 5 §](https://data.riksdagen.se/dokument/sfs-1994-1776.html)). För el som når hushållet över elnätet tas skatten normalt ut av nätbolaget på elnätsfakturan. Den sista meningen är en tolkning som ska kontrolleras mot en faktura ([fråga Ö11](#17-oppna-fragor)). Källorna om medlemspriset säger "inklusive moms" men räknar inte upp vad som ingår ([SVEF, u.å.](https://www.svef.nu/); [Gislaved Energi, u.å.](https://www.gislavedenergi.se/el/elhandel/vindandelar/)). Gislaved Energi nämner att andelsägare dessutom får lägre fast avgift och rabatt på elen utöver andelarna.

104 öre är ändå inte exakt samma sak som spotpriset: ett vanligt elavtal har också påslag, och hushållets förbrukning har en egen tidsprofil.

Tabell 37. Typhushållet i SE4, 2 500 kWh andelsel, årlig besparing med de två medlemspriserna. Antaget: spotpris 60 öre, påslag 8 öre, energiskatt 36 öre, moms 25 % [#](#tabell-37)

<a id="tabell-37"></a>

| tolkning av medlemspriset | 67,5 öre | 130 öre |
|---|---|---|
| Energiskatten ingår: jämförs med (60 + 8 + 36) × 1,25 = 130 öre | +1 563 kr | 0 kr |
| Energiskatten tillkommer (45 öre med moms) | betalar 112,5 öre: +438 kr | betalar 175 öre: −1 125 kr |
| Spotpris där besparingen är noll, om skatten ingår | 10 öre | 60 öre |
| Spotpris där besparingen är noll, om skatten tillkommer | 46 öre | 96 öre |

Går priset från 67,5 till 130 öre betalar typhushållet **1 563 kr mer per år**, oavsett tolkning.

Siffrorna är **inte** en medlems verkliga utfall. Spotpriset 60 öre är ett antagande och elfakturans övriga delar saknas. Tabellen visar att kalkylen måste veta **vad priset innehåller** och **från vilket datum det gäller** innan en besparing visas. Nätavgiften är densamma med och utan andelar och räknas inte med.

Energiskatten för 2026 är 36,0 öre/kWh, och i vissa delar av norra Sverige kan hushåll få befrielse med 9,6 öre ([Skatteverket, u.å.](https://www.skatteverket.se/foretag/skatterochavdrag/punktskatter/energiskatter/skattpael)). Skattesatsen för 2027 ska kontrolleras när den är beslutad ([fråga Ö7](#17-oppna-fragor)). Kalkylen ska ha ett fält med årtal, inte ett fast tal utan år.

### 7.3 lägen för medlemspriset [#](#73-lagen)

<a id="73-lagen"></a>

Tabell 38. Val i kalkylen [#](#tabell-38)

<a id="tabell-38"></a>

| läge | indata | vad som visas om risken |
|---|---|---|
| **Stabilt pris** (förval, B9) | medlemsdelens kostnad (B11): drift och ersättningar, administration, kapitalet tillbaka med medlemsdelens kalkylränta (avskrivning eller förnyelseavsättning, aldrig båda), nedmontering och buffert, och arrende och närboendeersättning räknade på spotpriset vid start (B15) | priset följer kostnaderna och ändras inte med senare spotpriser (arrende och närboendeersättning räknas på startvärdet). Medlemmens avkastning och marknadsdelens utfall visas |
| **Styrelsepris** (kan ändras) | pris i dag, antaget år för ändring och ny nivå | tydlig text: priset är inte garanterat |
| **Avtalat fast pris** | pris, antal år, årlig uppräkning, vad som gäller efter avtalstiden | vad kunden förlorar om spotpriset blir lägre än avtalat, och vem som bär produktionsbortfall |
| **Kvartspris minus rabatt** | rabatt i öre, hushållets avvikelse från medelpriset, golv 0 | följer marknaden, ingen prissäkring |
| **Procent av spot** | procentsats | följer marknaden |
| **Överskottet räknas av** | samma kostnader, minus överskottets netto varje år | priset går motsatt spotpriset och kan bli nära noll eller negativt ([avsnitt 7.6](#75b-oberoende)) |

I alla lägen visas besparingen vid **tre prisbanor (låg, bas, hög)** och **brytpunkten**: det spotpris där besparingen är noll. Läsaren ska se att ett fast pris är en försäkring som kan kosta pengar.

Ordet **garanterat** används bara om priset är avtalat, och då med uppgift om vem som garanterar och vad som händer om den parten går i konkurs.

### 7.4 mängden el [#](#74-mangd)

<a id="74-mangd"></a>

- Produktionen varierar mellan år. En andel kan vara en **fast mängd** (SVEF:s 100 kWh) eller en **kvotdel** av produktionen ([Kvarkenvinden, 2026](https://kvarkenvinden.se/foreningen/medlemskap/)). Valet avgör vem som bär ett blåsfattigt år.
- Andelsel över förbrukningen kan gå förlorad. Kalkylen varnar när andelsmängden är över en vald gräns, förvalt 90 % av förbrukningen (rekommendationen hos [Kvarkenvinden, 2026](https://kvarkenvinden.se/foreningen/medlemskap/) och [Falkenberg Energi, u.å.](https://www.falkenberg-energi.se/elhandel/bra-miljoval/vindkraft/vindandelar/)). Typhushållet ligger på 50 %.
- Den summerade andelselen får inte överstiga q × förväntad produktion. Annars visas en varning.
- Månadsfördelningen modelleras inte i första versionen. Sidan säger det.

### 7.5 varför medlemspriset kan ändras när spotpriset ändras [#](#75-prisbildning)

<a id="75-prisbildning"></a>

Kapitalkostnaden för verken ändras inte för att spotpriset dubblas. Det vore hela förklaringen **om medlemmen fick elen direkt från verket, i samma ögonblick och i samma elområde**. En förening som säljer sin produktion och köper medlemmarnas el har två priser att hålla reda på. Förenklat:

- Produktionen säljs för priset **där verken står och när de producerar**.
- Medlemmens el köps för priset **där medlemmen bor och när hen använder den**.

Nettokostnad per kWh = produktionskostnad − försäljningspris + inköpspris

Tabell 39. Påhittade tal i öre/kWh exkl. moms som visar sambandet. Produktionskostnaden är 30 i alla rader [#](#tabell-39)

<a id="tabell-39"></a>

| läge | säljer för | köper för | föreningens nettokostnad |
|---|---|---|---|
| Samma pris vid försäljning och inköp | 60 | 60 | 30 |
| Samma sak, spotpriset dubblat | 120 | 120 | 30 |
| Säljer billigt (annat område, blåsiga timmar), köper dyrt | 40 | 90 | 80 |
| Samma sak, inköpspriset högre | 40 | 150 | 140 |

De två första raderna visar att spotpriset tar ut sig självt. De två sista visar att det slår igenom när försäljningspris och inköpspris går isär. Med ett förbestämt pris för en bestämd mängd el bär **föreningen** den skillnaden: område, tidsprofil och mängd. Uppgiften att SVEF-medlemmarnas el har kostat betydligt mer i inköp än medlemspriset passar den bilden ([Gislaved Energi, 2026](https://www.gislavedenergi.se/nyheter/alla-vara-kunder-som-ar-andelsagare-i-evig-el/)). Hur stor del av elen som köps in och var verken producerar är inte utrett ([fråga Ö20](#17-oppna-fragor)). Tabellen är alltså en förklaringsmodell, inte SVEF:s kalkyl.

Två saker till kan flytta priset:

- **Uttagsskatten** räknas på skillnaden mellan marknadsvärde och medlemspris och växer därför när marknadspriset stiger ([avsnitt 8](#8-skatt)). Dala Vindkraft anger att deras pris tar hänsyn till uttagsbeskattningen ([Dala Vindkraft, u.å.](https://dalavindkraft.se/lonsamhetskalkyl/)).
- **Avsättningar** för underhåll, nedmontering och ny produktion, som styrelsen beslutar om.

**Krav på kalkylen:** medlemspriset delas upp i sina kostnadsdelar. Skillnaden mellan inköp och försäljning och uttagsskatten visas **för sig, utanför det stabila priset** ([7.6](#75b-oberoende)). Läsaren ska kunna ändra försäljningspris och inköpspris var för sig.

<a id="75b-oberoende"></a>

### 7.6 är medlemspriset oberoende av spotpriset? [#](#75b-oberoende)

**Kostnaden för att producera** elen från en byggd park beror till största delen inte på spotpriset: avskrivning, lån, service och försäkring är desamma vare sig elen är dyr eller billig. **Medlemspriset blir ändå inte automatiskt oberoende.** Spotpriset kan nå det på fyra sätt:

1. **Inköp och försäljning sker till olika priser** ([avsnitt 7.5](#75-prisbildning)).
2. **Överskottet säljs till marknadspris.** Med q = 50 % är det halva produktionen.
3. **Vissa kostnader är en andel av intäkten**, till exempel ett arrende i procent och närboendeersättningen enligt lagen.
4. **Uttagsskatten** räknas mot marknadsvärdet ([avsnitt 8](#8-skatt)).

Tabell 40. Grundexemplet med ett rent medlemspris som hålls på 27 öre/kWh och q = 50 %. Första årets utfall utöver avkastningskraven. Produktionskostnad 10,7 miljoner kronor: drift 4,0 (huvudkalkylens 11 öre/kWh och 42 100 kr/MW) och kapitalkostnad 2,4 (medlemsdelen, 0 %) och 4,3 (marknadsdelen, 5,2 % real), alltså 33,1 öre/kWh för hela parken [#](#tabell-40)

<a id="tabell-40"></a>

| föreningen säljer produktionen för, öre | köper medlemselen för, öre | utöver avkastningskraven, miljoner kr | rent medlemspris som skulle ge noll, öre |
|---|---|---|---|
| 20 | 20 | −3,1 | 46 |
| 30 | 30 | −1,5 | 36 |
| 60 | 60 | +3,4 | 6 |
| 90 | 90 | +8,2 | −24 |
| 40 | 90 | −8,0 | 76 |

Tabellen utelämnar arrende, andra ersättningar, fastighetsskatt, administration, avsättningar och skatt. Talen är påhittade priser mot en förenklad kostnad. Den visar sambandet, inte vad en förening kan ta betalt.

**Slutsatser:**

- Priset **kan** hållas stabilt. Då är det **föreningens resultat och eget kapital** som rör sig med marknaden, och föreningen behöver en buffert.
- Säljs och köps elen till samma pris tar medlemsdelen ut sig själv. **Överskottet gör det inte:** vid högt spotpris tjänar föreningen på det, vid lågt förlorar den.
- Räknas hela överskottet av i medlemspriset (”noll i resultat varje år”) rör sig priset **motsatt** spotpriset: dyr el ger billigare medlemsel. I tabellens tredje och fjärde rad blir priset nära noll eller negativt.
- Går försäljningspris och inköpspris isär kan resultatet försämras trots att elen på marknaden är dyr, som i sista raden.

**Valt förval (B9): stabilt pris.** Så här ska det räknas:

- **I priset:** medlemsdelens kostnader. Arrende och närboendeersättning räknas på det antagna spotpriset vid start (B15, [avsnitt 6.12](#612-per-elomrade)). Därtill medlemsdelens drift, fasta ersättningar, administration och avsättningar för nedmontering och buffert samt kapitalet tillbaka med medlemsdelens kalkylränta, förval 0 % (B16). Det är avskrivningen vid 0 %, och kräver inriktningen mer **ersätts** den av en förnyelseavsättning, så att förnyelsen inte betalas två gånger ([avsnitt 6.11](#611-leva-vidare)).
- **Mot resultatet och eget kapital:** det som beror på marknaden: försäljningen av marknadsdelens el, skillnaden mellan försäljningspris och inköpspris för medlemselen och uttagsskatten.
- **Stabilt betyder inte oföränderligt.** Priset ändras när kostnaderna ändras, till exempel driften eller en ändrad kalkylränta, men inte för att spotpriset ändras. Det är inte ett garanterat pris.
- **Bufferten ska synas.** Kalkylen visar marknadsdelens utfall mot sitt krav vid låg, bas och hög prisbana och varnar vid underskott. Föreningens eget kapital och kassa år för år kräver lånets villkor och ingår inte (B16).

Hur arrende och närboendeersättning ska stämmas av när spotpriset senare avviker från startvärdet, och om priset ska jämnas ut över åren, är öppet ([fråga Ö25](#17-oppna-fragor)). Styrelsepris och avtalat fast pris finns kvar som valbara lägen.

<a id="8-skatt"></a>

## 8. skatt och juridik [#](#8-skatt)

Allt i avsnittet är **frågor att pröva med jurist eller skatterådgivare**, inte svar.

**Uttagsbeskattning.** En överlåtelse till pris under marknadsvärdet utan att det är affärsmässigt motiverat räknas som uttag ([inkomstskattelagen 1999:1229, 22 kap. 3 §](https://data.riksdagen.se/dokument/sfs-1999-1229.html)). Regeringsrätten fann att en vindkraftskooperativ förening som sålde el till medlemmar under marknadsvärdet skulle uttagsbeskattas. Marknadsvärdet var det pris föreningen kunnat få på den allmänna elmarknaden ([Regeringsrätten, 2010](https://lagen.nu/dom/ra/2010:63)). HSB Vind anger att föreningen därför fakturerar ett pris på marknadsnivå ([HSB Vind Umeå, u.å.](https://www.hsb.se/norr/brf/hsb-vind/faq/)).

Räkneexempel för grundexemplets medlemsel, 16 206 MWh, med statlig inkomstskatt för juridiska personer på 20,6 % ([inkomstskattelagen, 65 kap. 10 §](https://data.riksdagen.se/dokument/sfs-1999-1229.html)). Med förvalet i SE4, marknadsvärde 54 öre och medlemspris 34,7 öre, motsvarar skillnaden en skatt på omkring **0,6 miljoner kronor per år** ([6.12](#612-per-elomrade)). Med marknadsvärdet 60 öre blir den omkring 1,1 miljoner vid priset 27 öre och 1,6 miljoner vid 12 öre. Det förutsätter överskott att beskatta. Investerarkalkylen räknar i övrigt före inkomstskatt. Skatten ska därför visas som en egen rad med den förklaringen. I jämförelsen med form B (senare) räknas p_min både med och utan den.

**Öppet:** domen gäller en förening och försäljning till medlemmar. Gäller samma sak för en projektör (form B) som ger rabatt i utbyte mot kapital i förväg? Kan rabatten då vara affärsmässigt motiverad? [Fråga Ö3](#17-oppna-fragor).

Kalkylen ska ha en brytare **"räkna med uttagsskatt på skillnaden"**, förvalt **på** i alla lägen där priset är under marknadsvärdet.

**Hushållets skatt.** Återbäring från en ekonomisk förening som minskar hushållets levnadskostnader ska inte tas upp till beskattning ([inkomstskattelagen, 42 kap. 14 §](https://data.riksdagen.se/dokument/sfs-1999-1229.html)). Det säger inget säkert om ett rabatterat pris från ett annat bolag, ränta eller utdelning. [Fråga Ö4](#17-oppna-fragor).

**Föreningens kapital** ([lag 2018:672 om ekonomiska föreningar](https://lagen.nu/2018:672)):

- Den som går ur har rätt att få ut sina medlemsinsatser sex månader efter att medlemskapet upphörde, inom de gränser lagen anger (10 kap. 11 §). Rätten får begränsas i stadgarna (10 kap. 13 §, med undantag i lagen).
- En **förlagsinsats** kan skjutas till även av andra än medlemmar. Innehavaren kan få den inlöst tidigast efter fem år och med två års uppsägning (11 kap. 1, 2 och 4 §§).
- Stadgarna kan tillåta **investerande medlemmar**, som bidrar med insats utan att delta i verksamheten på samma sätt (1 kap. 8 §).

**Erbjudandet till allmänheten.** EU:s förordning om gräsrotsfinansiering gäller inte erbjudanden över 5 miljoner euro, räknat över tolv månader ([förordning (EU) 2020/1503, artikel 1.2 c](http://data.europa.eu/eli/reg/2020/1503/oj)). Om andelar, förlagsinsatser eller lån från hushåll kräver prospekt eller tillstånd har inte utretts. Grundexemplets 60 miljoner kronor, eller 84 vid 70 % insatser, är belopp där frågan måste besvaras före varje erbjudande. [Fråga Ö6](#17-oppna-fragor).

**Energigemenskaper.** EU:s förnybartdirektiv ger slutkunder, särskilt hushåll, rätt att delta i en gemenskap för förnybar energi, och medlemsstaterna ska ge ett möjliggörande ramverk ([direktiv (EU) 2018/2001, artikel 22](http://data.europa.eu/eli/dir/2018/2001/oj)). Hur det har genomförts i Sverige är inte utrett här. [Fråga Ö8](#17-oppna-fragor).

<a id="9-bank"></a>

## 9. banken och projektören [#](#9-bank)

Andelsägarkapital är inte automatiskt samma sak som eget kapital för en långivare. PRD:n ska få fram följande, helst genom samtal med en bank och en projektör:

- **Kan kapitalet krävas tillbaka?** Medlemsinsatser kan det enligt huvudregeln ([avsnitt 8](#8-skatt)). Kalkylen visar vad som händer om en del begärs ut.
- **Efterställs kapitalet banken?**
- **Lånar banken mer eller billigare** när hushåll bär en del? I kalkylen kan det prövas genom att ändra marknadsdelens kalkylränta.
- **Intäkternas säkerhet:** ett långt avtal med många hushåll kan ge stabilare intäkt för q × E, men många små motparter kostar att administrera och kan sluta betala.
- **Teckningsgraden:** vad händer om bara 40 % tecknas när målet var 70 %? Kalkylen har fältet **tecknad andel** skilt från **erbjuden andel**, och visar hur mycket mer som måste lånas.
- **Kostnader för andelarna:** erbjudande, juridik, medlemsregister, fakturering, balansansvar och en elhandlare som samarbetspartner. I exemplen sköts avräkningen av ett elhandelsbolag ([Kvarkenvinden, 2026](https://kvarkenvinden.se/foreningen/medlemskap/); [Gislaved Energi, u.å.](https://www.gislavedenergi.se/el/elhandel/vindandelar/)). Två fält: engångskostnad och årlig kostnad.

<a id="10-tidslinje"></a>

## 10. andelsägandet under planeringen [#](#10-tidslinje)

Tidpunkten avgör vilken risk andelsägaren tar. Kapital före tillstånd kan förloras helt om parken inte byggs.

Tabell 41. Förslag till steg [#](#tabell-41)

<a id="tabell-41"></a>

| steg | när | vad hushållet gör | risk |
|---|---|---|---|
| 1. Information | samråd | får se kalkylen med m, pris och risk | ingen |
| 2. Intresseanmälan | före tillstånd | anmäler utan att betala och utan att bindas | ingen |
| 3. Villkorad teckning | efter tillstånd och kommunens tillstyrkan, före investeringsbeslut | tecknar med villkor: återgång om målet för teckning inte nås eller om beslut inte tas | låg, om pengarna hålls åtskilda |
| 4. Inbetalning | vid investeringsbeslut | betalar | byggrisk |
| 5. Drift | efter idrifttagning | köper el | pris, produktion, motpart |

Förebild för tidpunkten: den danska ordningen krävde att erbjudandet för vind på land lämnades tidigast när den kommunala planen var godkänd och senast före nätanslutningen, med minst åtta veckors erbjudandetid ([Energistyrelsen, u.å.](https://ens.dk/ansvarsomraader/stoette-til-vedvarende-energi/fremme-af-udbygning-med-vindmoeller/koeberetsordningen)).

Att förening bildas och registreras före inbetalning, och vad som händer med insatser om den inte bildas, styrs av [lag 2018:672](https://lagen.nu/2018:672), 2 kap.

Frågor att senare följa: om ett tydligt erbjudande om andelar påverkar den lokala acceptansen och kommunens beslut. PRD:n påstår inte att det gör det.

<a id="11-granssnitt"></a>

## 11. gränssnitt [#](#11-granssnitt)

### 11.1 den nya sidan [#](#111-sida)

<a id="111-sida"></a>

**Fil:** `vindkraftskalkyl/vindkraftskalkyl_andelsagare.html`, en kopia av huvudkalkylen. Den använder `kalkylkarna.js` och `berakningar.js`. Det nya räknas i en egen fil, `berakningar_andelsagare.js`, så att huvudkalkylen inte ändras. I fas 4 flyttas det till kärnan (B4). Texter och räkneexempel vänder sig i första hand till hushåll (B22). Tills sidan är komplett är den märkt som utkast och länkas inte från menyn Kalkyler eller startsidan (B19).

Sidan följer projektets checklista för ny kalkyl: indatagrupper och fältordning, elområde, versionsrad, hörnlänkar, brödsmulor, `dokument.json`, delningsbild, numrerade tabeller, alfabetisk källförteckning och tester.

### 11.2 fält [#](#112-falt)

<a id="112-falt"></a>

De nya fälten läggs i den befintliga gruppen **Andelsägare**. Regeln om gemensamma indatagrupper tillåter nya fält i en befintlig grupp men ingen ny grupp. Det befintliga fältet **Kalkylränta** i **Anläggning & investering** är marknadsdelens. Banklånets andel är inget eget fält. Den räknas fram som 100 % − m när m är över 0. Det finns **inga fält för bankränta, lånetid eller amortering** (B16).

Tabell 42. Nya fält (namn och förval fastställs i fas 1) [#](#tabell-42)

<a id="tabell-42"></a>

| grupp | fält | förval |
|---|---|---|
| Andelsägare | Ägarform | C, föreningen äger allt (övriga i fas 5) |
| Andelsägare | Medlemsinsatsernas andel av investeringen, erbjuden (%) | 50 i den nya sidan, 0 i övriga kalkyler (B4, B10) |
| Andelsägare | Tecknad del av erbjudandet (%) | 100 |
| Andelsägare | Andel av produktionen som blir medlemsel (%) | följer insatsernas andel, 50 i den nya sidan; kan ändras för sig (B10) |
| Andelsägare | Läge för medlemspris ([tabell 38](#tabell-38)) | stabilt pris |
| Andelsägare | Avtalstid, uppräkning, pris efter avtalstiden | – |
| Andelsägare | Medlemsprisets innehåll (energiskatt ingår: ja eller nej) | nej, märkt som tolkning |
| Andelsägare | Föreningens försäljningspris och inköpspris för el ([7.5](#75-prisbildning)) | lika, märkt antagande |
| Andelsägare | Hushållets förbrukning och andelsel (kWh/år) | 5 000 och 2 500 |
| Andelsägare | Hushållets avkastningskrav (%) | 4, märkt antagande |
| Andelsägare | Återbetalad del av insatsen vid periodens slut (%) | 0 |
| Andelsägare | Uttagsskatt på prisskillnaden | på |
| Andelsägare | Kostnad för andelarna, engång och per år | uppgift saknas, med varning |
| Andelsägare | Inriktning efter verkens livslängd ([6.11](#611-leva-vidare)) | förnya produktionen (B14) |
| Andelsägare | Hur bindande inriktningen är, nivå 0–4 | 0 |
| Andelsägare | Prisökning för en ny park, allmän prisökning och avkastning efter skatt på sparade medel (%/år) | antaganden, märkta |
| Andelsägare | Snabbval för m och q ([6.9](#69-lanetid)) | hälften var (50 / 50) |
| Andelsägare | Medlemsdelens kalkylränta, real (0–1) | 0 |
| Anläggning & investering | Projektering och projektpremie (Mkr/MW), ingår i investeringskostnaden: ja eller nej | 1,8 och uppgift saknas; ja |
| Anläggning & investering | Kalkylränta (marknadsdelen), real (0–1) | 0,052 i den nya sidan; övriga kalkyler oförändrade |

De befintliga fälten Insats per andel och Föreningens driftpåslag ändras i kopian: insatsen räknas fram, och driftpåslaget blir raden administration i det stabila priset, förval 3 öre/kWh. Investerarvyns lönsamhetstal räknas på hela parken med fältet Kalkylränta, och med 0 % insatser räknar sidan som dagens kalkyl.

### 11.3 resultat [#](#113-resultat)

<a id="113-resultat"></a>

1. **Föreningens balansräkning** vid start: anläggning mot insatser och banklån, med soliditet. Under den antalet hushåll.
2. **Köpeskillingen uppdelad:** bygge, projektering och projektpremie, i miljoner kronor och per MW.
3. **Medlemspriset uppdelat** i delar, enligt förebilden i [tabell 8](#tabell-8).
4. **Priserna** P1–P5 sida vid sida.
5. **Medlemmens avkastning** (B17): lägre elpris i öre/kWh med och utan moms, kronor per år och procent på insatsen, och vad marknadsdelen lägger till eller tar bort. **Marknadsdelen:** intäkt mot avkastningskrav. Varning vid varje del med lån.
6. **Hushållet:** insats, årlig besparing vid låg, bas och hög prisbana, brytpunkt, återbetalningstid, nuvärde.
7. **Risklista** som följer ägarformen.
8. **Förnyelsen** ([avsnitt 6.11](#611-leva-vidare)): inriktning och nivå, förnyelseraden i priset, behov mot sparat och vad som saknas år 25.
9. **Elområdet** ([avsnitt 6.12](#612-per-elomrade)): insats, pris på andelsel med sina delar, jämförelsen mot spotpriset och marknadsdelens resultat tillsammans.

Ett negativt resultat för hushållet visas lika tydligt som ett positivt.

### 11.4 perspektiv som påverkas [#](#114-perspektiv)

<a id="114-perspektiv"></a>

| perspektiv | påverkan |
|---|---|
| Investeraren | I form C är det föreningen som äger parken och får investerarens intäkter och kostnader. Projektörens ersättning ingår i köpeskillingen |
| Andelsägaren | Hela fliken görs om |
| Markägaren | Oförändrat för parken, om arrendet räknas på marknadsintäkten. Räknas det på intäkten från medlemspriset ändras det. [Fråga Ö10](#17-oppna-fragor) |
| Närboende | Samma fråga som för markägaren: hur räknas lagens ersättning när en del av elen går till medlemmar till självkostnad? [Fråga Ö10](#17-oppna-fragor) |
| Kommun och samhälle | Ingen räknad effekt. Lokalt ägande kan beskrivas i text |

Startsidans text om andelsägaren uppdateras när den nya sidan publiceras.

<a id="12-faser"></a>

## 12. faser [#](#12-faser)

Tabell 43. Faser [#](#tabell-43)

<a id="tabell-43"></a>

| fas | innehåll | klart när |
|---|---|---|
| 0 | Denna PRD | genomläst som helhet och godkänd av Kent |
| 1. Underlag | svar på öppna frågor, underlag från SVEF (stadgar, villkor, vad priset innehåller), källfil `KALLOR_andelsagande.md`, fältnamn, formler och exempelfall | källorna är lästa i original |
| 2. Räknekärna | `berakningar_andelsagare.js` med tester, G5 rättad i den nya sidan, G6 enligt B21, fråga Ö25 avgjord | testerna går igenom |
| 3. Ny sida | `vindkraftskalkyl_andelsagare.html` enligt checklistan | godkänd lokalt |
| 4. Till kärnan | samma sak i huvudkalkylen, Långhult och Önnerup, 0 % förvalt | nyckeltalen oförändrade vid 0 % |
| 5. Fler former | delat ägande (A), elrätt utan ägande (B) med jämförelsen i 6.6, lån (D) och delägande i bolag (F5) | egna källor och tester |
| 6. Spridning | startsida, läsarsida om ägarformer, eventuellt blogg och LinkedIn | på Kents initiativ |

**Första delen (B18)** byggs parallellt med fas 1 och är början på fas 2 och 3. Den är byggd 2026-11-30 (jämförelsen enligt B25 kom 2026-12-01, sidans version 1.1) som [andelsägarsidan](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl_andelsagare.html), med testet [`test_andelsagare.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/test_andelsagare.js).

- **Val:** elområde, medlemsinsatsernas andel (m), andelen medlemsel (q) med snabbvalen, medlemsdelens kalkylränta och marknadsdelens kalkylränta.
- **Resultat för år 1:** insats, pris på andelsel med sina delar, medlemmens avkastning i kronor, procent och öre/kWh, jämförelsen mot spotpriset, och marknadsdelens intäkt mot avkastningskravet.
- **Varningar:** när marknadsdelen inte når sitt krav, när en del har lån, när q är större än m (B24), att kassan inte kontrolleras, att ersättningarna är låsta vid startpriset (B20) och att sidan är ett utkast.
- **Facit för testerna:** [tabell 31](#tabell-31), [tabell 34](#tabell-34) och [tabell 35](#tabell-35).
- **Klar när:** testerna går igenom, huvudkalkylens resultat är oförändrade och sidan är provad lokalt. Resten av [avsnitt 11.3](#113-resultat) kommer senare.

<a id="121-flytten"></a>

### 12.1 flytten till huvudkalkylen [#](#121-flytten)

**Beslut B31 och B32.** Flytten är fas 4 för huvudkalkylen och Önnerup. Resten av [avsnitt 11.3](#113-resultat) byggs efteråt. **Genomförd 2026-12-01** (huvudkalkylen och Önnerup version 2.0). Avsnitten 4, 6.12 och 11.1 och beslut B19, B29 och B30 beskriver experimentsidan och läget före flytten.

**Förvalsknappar i huvudkalkylen:**

| knapp | vad den sätter |
|---|---|
| Förval | 2 × 5 MW, kalkylränta 0,052, prisfaktor 0,9, elområde SE4 med spotpris 0,60 kr/kWh, nätläget Bas, fastighetsskatt 252 986 och 154 371 kr per verk, m = q = 0 |
| Ursprungsvärden (jämför med kentlundgren.se) | 1 × 4 MW, kalkylränta 0,1215, prisfaktor 1, nätläget Ingen, fastighetsskatt 0, spotpris 0,60 kr/kWh, kapacitetsfaktor 0,37, livslängd 25 år, rörlig drift 0,11 kr/kWh, fast drift 42 100 kr/MW, investering 12 000 kkr/MW, m = q = 0 |
| Andelsägarexemplet | förvalet med m = q = 50 % |

Knapparna för parkens storlek (B29) följer med.

**Så fungerar knapparna:** Förval är värdena i sidans HTML. Varje knapp ställer först tillbaka alla fält till dem och byter sedan sina egna värden, så att resultatet inte beror på vad läsaren ändrat innan. Valet kan länkas med `?forval=ursprung` och `?forval=andelsagare`. Önnerup har ingen knapprad; knappen Andelsägarexemplet i fliken sätter där bara m = q = 50 %.

**Kontrollerat 2026-12-01:** med ursprungsvärdena ger huvudkalkylens räkning samma produktion (12 964,8 MWh), intäkt (7 778 880 kr), driftskostnad (1 594 528 kr), investering (48 000 000 kr), kapitalkostnad (6 183 781 kr), kostnad per kWh (0,60 kr) och överskott (571 kr per år) som formlerna i den ursprungliga kalkylen. Jämförelsen gäller överskottet **före lokala poster**: arrende, närboendeersättning, nuvärde och internränta finns inte i originalet.

**Så ska flytten göras:**

1. **Granskning** av experimentsidans räkning, texter och källor. Fynden redovisas, och Kent säger till innan nästa steg.
2. **En räknefil** delas av kalkylerna. Ingen kopia av andelsmodellen.
3. **Den gamla andelsägarfliken ersätts.** Dess återbetalningstid och nuvärde tas bort tills de byggs rätt ([avsnitt 11.3](#113-resultat), punkt 6).
4. **Utan andelsägare** visar fliken en kort förklaring och knappen Andelsägarexemplet, och andelsägarraderna i nyckeltalstabellen döljs.
5. Texten säger att **investerarens tal gäller hela parken,** som om all el såldes på marknaden, och inte ändras av m eller q.
6. Andelsägarfliken är **märkt som utkast,** med varningarna att kassan inte kontrolleras och att priset inte är garanterat.
7. **Önnerup** får samma flik med 0 % som förval och behåller sina egna övriga förval.
8. **Den gamla adressen** `vindkraftskalkyl_andelsagare.html` leder till huvudkalkylen med andelsägarexemplet ifyllt.
9. **Startsidans** text om andelsägaren uppdateras.

**Förbehåll tillagda efter granskningen (B33).** Fliken säger att modellen utgår från att medlemmarna får sin el till produktionens kostnad, med ett räkneexempel: säljs elen för spotpris × prisfaktor och köps in för spotpriset försvinner i SE4 med förvalen 60 kr per 1 000 kWh medlemsel, eller 75 kr om det läggs i priset med moms. Den säger också att buffert och startkostnader inte ingår i insatsen, och visar vad procenttalet blir utan lån (8,1 % mot 13,0 %).

**Kvar till senare:** Vattenfalls tariff för 2027 ändrar nätfallen A, B, I och J. Den är inte införd.

**Klar när:** med samma indata och 0 % andelsägare är investerarens tal oförändrade, knappen Ursprungsvärden ger talen ovan, knappen Andelsägarexemplet ger samma tal som experimentsidan version 1.6, alla testsviter går igenom och sidorna är provade i webbläsaren.

**Följd att känna till:** huvudkalkylens publicerade förvalsresultat ändras tydligt. Utan lokala poster går kostnaden per kWh från 60 till cirka 39 öre. Texter som återger de gamla talen som förval behöver ses över.

<a id="13-acceptans"></a>

## 13. acceptanskriterier [#](#13-acceptans)

1. Med andelsägarandel 0 % och samma indata, också kalkylräntan, är LCOE, nuvärde, internränta och återbetalningstid för investeraren identiska med huvudkalkylens.
2. Förvalet i den nya sidan: 120 miljoner kronor med 50 % insatser och 50 % lån ger 60 miljoner i insatser, 60 miljoner i lån och soliditeten 50 % vid start, och q = 50 %. Ändrar läsaren m följer q med tills q har ändrats för sig. Med 70 % insatser och 30 % lån blir beloppen 84 och 36 miljoner och soliditeten 70 %.
3. m + b är 100 % i form C när någon av dem är över 0. q kan inte överstiga 100 %.
4. Kalkylen har inga fält för bankränta, lånetid eller amortering. Varje del med lån (m under 100 %) har varningen att dess kalkylränta måste täcka bankräntan, och sidan säger att kassan inte kontrolleras.
5. Kapitalet räknas en gång (G1). Ett test visar att medlemspriset vid 0 % innehåller kapitalet tillbaka en gång och ingen ränta, att en högre medlemsränta höjer priset enligt annuiteten, att priset aldrig innehåller både avskrivning och förnyelseavsättning, och att priset är oförändrat när prisbanan eller senare spotpriser ändras. Ett annat startpris eller elområde ändrar bara fastighetsskatten, arrendet och närboendeersättningen i priset.
6. Insats per andel, antal andelar och antal hushåll stämmer med [tabell 12](#tabell-12).
7. Balansräkningens två sidor är lika vid start, och [tabell 32](#tabell-32) återges av ett test, med avkastningen i kronor, procent och öre/kWh.
8. Medlemspriset visas först som rent elpris (utan energiskatt, moms och nätavgift) bredvid spotpriset och påslaget, och därefter som slutkostnad. Förvalet är att energiskatten tillkommer, märkt som tolkning, och läsaren kan ändra det.
9. Ordet garanterat visas bara i läget avtalat fast pris.
10. Varje pris visar område, år, moms och innehåll.
11. Varje nytt fält är märkt som källa, lagstadgat, schablon eller antagande.
12. `node test_kalkylkarna.js`, `node test_natkostnader.js` och de nya testerna går igenom.
13. Förnyelseavsättningen återger [tabell 30](#tabell-30), den planerade täckningen är 100 % för det sparsätt och de antaganden avsättningen är räknad med, och en ändrad inriktning ändrar aldrig LCOE, nuvärde, internränta eller återbetalningstid.
14. Med huvudkalkylens förval och elområdenas standardvärden återger kalkylen [tabell 31](#tabell-31), [tabell 34](#tabell-34) och [tabell 35](#tabell-35), och varnar när marknadsdelen inte når sitt krav. Medlemsdelens kalkylränta ändrar aldrig investerarvyns tal.
15. För varje val av m och q med q över 0 visas summan i kronor och öre/kWh enligt B23, procent bara när m är minst lika med q och m är över 0, och en varning när q är större än m. Ett test återger tabell 35 för alla tre fallen i alla fyra elområdena.
16. Tabell 7 på sidan jämför m = q med m = 100 % vid valt q enligt B25. Ett test visar att SE4 med förvalen ger cirka 120 kr extra summa och 3,2 % på den extra insatsen, och att talet är a(r, n) − 1/n i alla elområden.
17. Varje rad i sammanställningen i alla fyra kalkylsidorna har en förklaring, och beräkningens resultat är oförändrade (B26). Tabell 8 stämmer med SCB-underlaget, kontrollerat av ett test (B27).
18. Sidans tabeller över spotpris och skillnaden mot kundpriset räknas ur underlagen i `underlag/` av ett test, och spotschablonerna och påslaget är oförändrade (B28).
19. (Efter flytten gäller punkt 19 och 20 huvudkalkylen, och Önnerup och Långhult beter sig som förut.) Andelsägarsidan startar med 2 × 5 MW också med en nätadress utan storlek, de tre knapparna sätter antal, effekt och fastighetsskatt, och huvudkalkylen, Önnerup och Långhult beter sig som förut. Det prövas av `test_natgranssnitt.js` (B29).
20. Andelsägarsidan startar i nätläget Bas och ger i SE4 med förvalen 35,0 öre, 483 kr, 13,0 % och +7,0 öre. En adress för Ingen ger Ingen efter omladdning, förbehållen följer valt fall och elområde, och huvudkalkylen, Önnerup och Långhult är oförändrade (B30).

<a id="14-spec"></a>

## 14. SPEC.md-checkpoint [#](#14-spec)

**Behövs ett SPEC.md-steg härifrån? Inte nu.** Frågan prövas igen efter fas 1. Form C med två delar har flera gränsfall (teckningsgrad, m skilt från q, återbetalning av insatser, förnyelsefonden, noll i nämnaren när q = 0 och i förnyelsetäckningen år 0). Kan de beskrivas med formler, tabeller och exempelfall i en ny version av PRD:n, som i [PRD för nätkostnader](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/PRD_natkostnader.md), räcker det. Byggs en kassakontroll senare är den det troligaste skälet till en SPEC.md.

<a id="15-risker"></a>

## 15. risker [#](#15-risker)

| risk | hantering |
|---|---|
| Sidan läses som ett erbjudande eller råd | tydlig text om att den är ett räkneverktyg, inga teckningsknappar |
| En förenings villkor ändras | varje uppgift har hämtdatum, förvalen märks |
| Besparingen överdrivs | lika delar i båda priserna, tre prisbanor, brytpunkt |
| Juridiken avgör mer än ekonomin | skattebrytare, öppna frågor, jurist före varje verkligt erbjudande |
| ”Rätt till el i all framtid” läses som en garanti | rätten beskrivs som villkorad, med inriktning, nivå och täckning synliga |
| Förnyelsepengarna går till förluster | marknadsdelens underskott visas intill den planerade täckningen, sidan säger att det är en plan, och stadgarnas krav anges |
| Avkastningen i procent läses som utlovad ränta | den visas som första årets besparing, med förutsättningarna intill |
| Kassan räcker inte till lånet trots att kravet nås | sidan säger att kassan inte kontrolleras; en verklig förening måste göra det med bankens villkor |
| För många fält | visa grundfält först, resten under "fler val" |
| Personuppgifter eller en medlems fakturor hamnar i repot | repot är publikt. Bara typhushåll och publicerade villkor |

<a id="16-kallor"></a>

## 16. källförteckning [#](#16-kallor)

Australian Accounting Standards Board (2019) *Conceptual framework for financial reporting, chapter 8: concepts of capital and capital maintenance.* Tillgänglig på: <https://standards.aasb.gov.au/node/342> (hämtad 2026-11-30). *(Finansiellt och fysiskt kapitalbevarande.)*

Barton, D.G. och Schmidt, R.L. (1988) ’An evaluation of equity redemption alternatives in centralized cooperatives’, *Journal of Agricultural Cooperation*, 3, s. 39 och framåt. Tillgänglig på: <https://nationalaglawcenter.org/wp-content/uploads/assets/bibarticles/bartonschmidt_equity.pdf> (hämtad 2026-11-30). *(Metoder för medlemskapital, däribland kapital i förhållande till användning.)*

Canadian Worker Co-operative Federation (2021) *Indivisible reserves.* Webbinarium, 2021-10-06. Tillgänglig på: <https://canadianworker.coop/wp-content/uploads/2021/10/indivisible-reserves-CWCF-Part-1-Oct-6-2021.pdf> (hämtad 2026-11-30). *(Odelbara reserver och asset lock i kooperativ.)*

Dala Vindkraft (u.å.) *Lönsamhetskalkyl.* Tillgänglig på: <https://dalavindkraft.se/lonsamhetskalkyl/> (hämtad 2026-11-30). *(Medlemspris, andelspris, vad priset tar hänsyn till och föreningens egen kalkyl.)*

Dala Vindkraft (2025) *Årsredovisning för Dala Vindkraft Ekonomisk förening, räkenskapsåret 2024.* Tillgänglig på: <https://dalavindkraft.se/wp-content/uploads/2025/04/AR-Dala-Vindkraft-Ek-forening-2024-revisionsberattelsen-signerad.pdf> (hämtad 2026-11-30). *(Balansräkning, resultaträkning, medlemspris 2020–2024 och styrelsens beskrivning av elhandel och uttagsskatt.)*

Dalakraft (2022) *Om du flyttar eller vindkraftverket rivs.* Artikel 2022-07-01. Tillgänglig på: <https://www.dalakraft.se/2022/07/01/om-du-flyttar-eller-vindkraftverket-rivs/> (hämtad 2026-11-30). *(Återköp av andelar i Dala Vindkraft och vad som händer när verket rivs.)*

Dalavind (2024) *Privatpersoner kommer kunna investera i vindkraft i Orsa och Ljusdal.* Tillgänglig på: <https://dalavind.se/2024/04/08/privatpersoner-kommer-kunna-investera-i-vindkraft-i-orsa-och-ljusdal/> (hämtad 2026-11-30). *(Dala Vindkraft ekonomisk förenings modell med förutbestämt elpris.)*

Direktiv (EU) 2018/2001 *om främjande av användningen av energi från förnybara energikällor.* Tillgänglig på: <http://data.europa.eu/eli/dir/2018/2001/oj>. *(Artikel 22 om gemenskaper för förnybar energi.)*

EnBW (u.å.) *Windkraft: Beteiligungsmöglichkeiten.* Tillgänglig på: <https://www.enbw.com/unternehmen/themen/windkraft/windpark-beteiligung.html> (hämtad 2026-11-30). *(Tyska former för boendes deltagande, beskrivna av ett energibolag som själv erbjuder sådana.)*

Energiforsk (2021) *El från nya anläggningar.* Rapport 2021:714. Tillgänglig på: <https://energiforsk.se/media/30970/el-fra-n-nya-anla-ggningar-energiforskrapport-2021-714.pdf> (hämtad 2026-11-30). *(Investeringskostnaden för landbaserad vindkraft och vad den innehåller.)*

Energimyndigheten (2016) *Produktionskostnader för vindkraft i Sverige.* ER 2016:17. Tillgänglig på: <https://www.energimyndigheten.se/contentassets/9f658fbcc1d24014bbe6fbeb70f80cba/er-2016_17-produktionskostnader-for-vindkraft-i-sverige.pdf> (hämtad 2026-11-30). *(Antagandet om projektutveckling och finansiering per MW.)*

Energimyndigheten (2021) *Åtgärder för lokal nytta vid vindkraftsetableringar.* Underlag till nationell strategi för en hållbar vindkraftsutbyggnad. Tillgänglig på: <https://www.energimyndigheten.se/globalassets/fornybart/strategi-for-hallbar-vindkraftsutbyggnad/atgarder-for-lokal-nytta-vid-vindkraftsetableringar_20210218.pdf> (hämtad 2026-11-30). *(Kooperativt ägande, utvecklingen 2009–2015, risker och alternativet med långt elavtal.)*

Energistyrelsen (u.å.) *Køberetsordningen.* Tillgänglig på: <https://ens.dk/ansvarsomraader/stoette-til-vedvarende-energi/fremme-af-udbygning-med-vindmoeller/koeberetsordningen> (hämtad 2026-11-30). *(Den danska köprätten: andel, pris, förtur, tidpunkt och upphörande.)*

Energy4All (u.å.) *Shared ownership projects will be crucial to meet the UK's community energy goals.* Tillgänglig på: <https://energy4all.co.uk/shared-ownership-consultation-response/> (hämtad 2026-11-30). *(Brittiskt exempel på en förening med andel i en vindparks intäkter.)*

Falkenberg Energi (u.å.) *Köp vindandelar.* Tillgänglig på: <https://www.falkenberg-energi.se/elhandel/bra-miljoval/vindkraft/vindandelar/> (hämtad 2026-11-30). *(Pris som andel av rörligt månadsmedelpris, andelspris, rekommenderat innehav och villkor för inlösen.)*

Förordning (EU) 2020/1503 *om europeiska leverantörer av gräsrotsfinansieringstjänster för företag.* Tillgänglig på: <http://data.europa.eu/eli/reg/2020/1503/oj>. *(Gränsen 5 miljoner euro i artikel 1.2 c.)*

Gislaved Energi (2026) *Alla våra kunder som är andelsägare i Evig El.* Nyhet 2026-11-18. Tillgänglig på: <https://www.gislavedenergi.se/nyheter/alla-vara-kunder-som-ar-andelsagare-i-evig-el/> (hämtad 2026-11-30). *(Höjningen från 2026-12-01 och det angivna skälet.)*

Gislaved Energi (u.å.) *Vindandelar.* Tillgänglig på: <https://www.gislavedenergi.se/el/elhandel/vindandelar/> (hämtad 2026-11-30). *(SVEF:s andelsstorlek, prismodeller, förbestämda priser från 2026-12-01 och fördelning över året.)*

Harris, A., Stefanson, B. och Fulton, M. (1996) ’New generation cooperatives and cooperative theory’, *Journal of Cooperatives*, 11. Tillgänglig på: <https://ageconsearch.umn.edu/record/46188/files/Vol%2011%201996%20Article%202.pdf> (hämtad 2026-11-30). *(Leveransrätter knutna till medlemmens kapital, och hur de förhåller sig till fripassagerar- och horisontproblemen.)*

Hellström, J. (2025) *Metodutveckling el och gasnät: kapitalvärderingsmetod och övergångseffekter.* Konsultrapport till Energimarknadsinspektionen, 2025-03-21. Tillgänglig på: <https://ei.se/download/18.6899b088196f63db43144a4/1748329870912/Konsultrapport-Metodutveckling-el-och-gasn%C3%A4t-Kapitalv%C3%A4rderingsmetod-och-%C3%B6verg%C3%A5ngseffekter-J%C3%B6rgen-Hellstr%C3%B6m.pdf> (hämtad 2026-11-30). *(Kapacitetsbevarande och förmögenhetsbevarande princip för kapital.)*

HIER (u.å. a) *50% lokaal eigendom: veelgestelde vragen.* Tillgänglig på: <https://www.hier.nu/participatie-en-lokaal-eigendom/50-lokaal-eigendom-veelgestelde-vragen> (hämtad 2026-11-30). *(Det nederländska målet om lokalt ägande och att det är en strävan.)*

HIER (u.å. b) *Windpark Krammer: het grootste coöperatieve energieproject van Nederland.* Tillgänglig på: <https://www.hier.nu/voorbeelden-van-collectieve-windprojecten/windpark-krammer-het-grootste-cooperatieve-energieproject> (hämtad 2026-11-30). *(Ägandet i Windpark Krammer och obligationerna till medlemmar och boende.)*

HSB Vind Umeå (u.å.) *FAQ.* Tillgänglig på: <https://www.hsb.se/norr/brf/hsb-vind/faq/> (hämtad 2026-11-30). *(Villkor för andelar, andelspris, prissättning och uttagsskatt.)*

HSB Vind Umeå (2023) *Skenande elpriser i Sverige! Investera i vindkraft för en hållbar miljö.* Broschyr. Tillgänglig på: <https://www.hsb.se/contentassets/19631bd45d6f456bab9217d53e29ae69/hsb-vind-broschyr-2023-04-06.pdf> (hämtad 2026-11-30). *(Prismodell och elpris för 2023.)*

Inkomstskattelag (1999:1229). Tillgänglig på: <https://data.riksdagen.se/dokument/sfs-1999-1229.html> (hämtad 2026-11-30). *(Uttag i 22 kap. 3 §, återbäring i 42 kap. 14 § och skattesatsen i 65 kap. 10 §.)*

International Cooperative Alliance (u.å.) *Cooperative identity, values and principles.* Tillgänglig på: <https://ica.coop/en/cooperatives/cooperative-identity> (hämtad 2026-11-30). *(De kooperativa principerna, särskilt medlemmarnas ekonomiska deltagande.)*

Interreg Europe (u.å.) *Ecopower – a cooperative success story in harvesting wind (Belgium).* Tillgänglig på: <https://www.interregeurope.eu/good-practices/ecopower-cooperative-success-story-in-harvesting-wind-belgium> (hämtad 2026-11-30). *(Ecopowers andelar, finansiering och medlemmar.)*

JE Vind (u.å. a) *Stadgar för Jönköping Energi Vind Ekonomisk förening.* Tillgänglig på: <https://cdn.gracestudio.io/jevind/stadgar_jevind_0dd96c784c/stadgar_jevind_0dd96c784c.pdf> (hämtad 2026-11-30). *(Ändamål, insats, disposition av vinst och upplösning.)*

JE Vind (u.å. b) *Jönköping Energi Vindförening*, frågor och svar. Tillgänglig på: <https://www.jevind.se/> (hämtad 2026-11-30). *(Föreningens uttalanden om nytt verk och medlemskapitalets värde.)*

JE Vind (u.å. c) *Justerade priser Jönköping Energi Vind Ekonomisk förening.* Tillgänglig på: <https://cdn.gracestudio.io/jevind/Fragor_och_svar_kring_prisjustering_2023_540bd9f020/Fragor_och_svar_kring_prisjustering_2023_540bd9f020.pdf> (hämtad 2026-11-30). *(Prishöjningen från 2023 och skälen.)*

Jönköping Energi (2025) *Utredning avseende inlösen av andelar JE Vind Ekonomisk förening*, 2025-02-07. Tillgänglig på: <https://cdn.gracestudio.io/jevind/Utredning_inloesen_andelar_20250304_Publ_version_3e8bc3a691/Utredning_inloesen_andelar_20250304_Publ_version_3e8bc3a691.pdf> (hämtad 2026-11-30). *(Reglerna om återbetalning av insatser, med föreningens balansräkning 2024 som exempel.)*

Kalmarsund Vind 2 (u.å.) *Stadgar för Kalmarsund Vind 2 ekonomisk förening.* Tillgänglig på: <https://kalmarenergi.se/vind/kalmarsundvind/stadgar/> (hämtad 2026-11-30). *(Insats, återbetalning med avskrivning och vad medlemspriset minst ska täcka.)*

Kvarkenvinden (u.å.) *Frågor och svar.* Tillgänglig på: <https://kvarkenvinden.se/fragor-och-svar/> (hämtad 2026-11-30). *(Vad som händer med andelarna efter verkens livslängd.)*

Kvarkenvinden (2026) *Medlemskap.* Tillgänglig på: <https://kvarkenvinden.se/foreningen/medlemskap/> (hämtad 2026-11-30). *(Modell med andel av verklig produktion och årlig driftsavgift.)*

Larsen, J.H.M., Soerensen, H.C., Christiansen, E., Naef, S. och Vølund, P. (2005) *Experiences from Middelgrunden 40 MW Offshore Wind Farm.* Copenhagen Offshore Wind, 26–28 oktober 2005. Tillgänglig på: <https://www.middelgrunden.dk/wp-content/uploads/2021/03/Artikel-Copenhagen-Offshore-7-Middelgrund.pdf> (hämtad 2026-11-30). *(Kooperativets del av parken, andelarna och betalningen.)*

Lag (1994:1776) om skatt på energi. Tillgänglig på: <https://data.riksdagen.se/dokument/sfs-1994-1776.html> (hämtad 2026-11-30). *(Vem som är skyldig att betala energiskatt på el, 11 kap. 5 §.)*

Lag (2006:412) om allmänna vattentjänster. Tillgänglig på: <https://lagen.nu/2006:412> (hämtad 2026-11-30). *(30 § om självkostnad och fond för framtida nyinvesteringar, som jämförelse.)*

Lag (2018:672) om ekonomiska föreningar. Tillgänglig på: <https://lagen.nu/2018:672> (hämtad 2026-11-30). *(Investerande medlemmar, återbetalning av insatser och förlagsinsatser.)*

Lag (2026:1113) om intäktsdelning från vindkraftsanläggningar. Tillgänglig på: <https://data.riksdagen.se/dokument/sfs-2026-1113.html> (hämtad 2026-11-30). *(Intäktsdelningen till närboende, som hålls skild från andelsägandet.)*

LEKA MV (2026) *Bürger- und Gemeindenbeteiligungsgesetz Mecklenburg-Vorpommern.* Tillgänglig på: <https://www.leka-mv.de/buegem-mv/> (hämtad 2026-11-30). *(Delstatens lag om delägande och ändringen 2026.)*

Lüers, S., Heyken, M., Wallasch, A.-K. och Eichler, B. (2025) *Kostensituation der Windenergie an Land. Stand 2025.* Deutsche WindGuard, rapport 2025-12-02. Tillgänglig på: <https://www.windguard.de/files/cto_layout/img/unternehmen/veroeffentlichungen/2025/Kostensituation%20der%20Windenergie%20an%20Land%20%E2%80%93%20Stand%202025.pdf> (hämtad 2026-11-30). *(Planeringskostnader och andra bikostnader för tysk landbaserad vindkraft.)*

Malmberg, N. (u.å.) *Evig el.* Tillgänglig på: <https://niclasmalmberg.wordpress.com/evig-el/> (hämtad 2026-11-30). *(Vad uttrycket Evig el står för.)*

Malmberg, N. (2023) *Vindkraftskooperativet som går mot strömmen.* Mat & Klimat, 2023-01-31. Tillgänglig på: <https://matochklimat.nu/vindkraftskooperativet-som-gar-mot-strommen/> (hämtad 2026-11-30). *(SVEF:s lån, investeringar, produktionsstrategi och andelspris.)*

Olesen, H.B. (2005) *The horizon problem reconsidered.* Konferensbidrag, 11th Congress of the EAAE, Köpenhamn, 24–27 augusti 2005. Tillgänglig på: <https://ageconsearch.umn.edu/record/24489/files/cp05ol01.pdf> (hämtad 2026-11-30). *(Horisontproblemet och fripassagerarproblemet i kooperativ, med inlösen av kapital.)*

Regeringsrätten (2010) *RÅ 2010 ref. 63.* Mål nr 8208-09, 2010-06-29. Tillgänglig på: <https://lagen.nu/dom/ra/2010:63>. *(Uttagsbeskattning av en vindkraftsförenings försäljning till medlemmar.)*

REScoop.eu (u.å.) *Cooperative case: Ecopower.* Tillgänglig på: <https://www.rescoop.eu/uploads/rescoop/downloads/Model-25_-Cooperative-Cases_ECOPOWER.pdf> (hämtad 2026-11-30). *(Ecopowers andelar, utdelningstak och elförsäljning till självkostnad.)*

Riksbanken (2026) *Växelkurs, kronor per euro, senaste observation.* Tillgänglig på: <https://api.riksbank.se/swea/v1/Observations/Latest/sekeurpmi> (hämtad 2026-11-30). *(Kursen för omräkningen av den tyska uppgiften.)*

RVO (u.å.) *Beleid voor windenergie op land in Nederland.* Tillgänglig på: <https://www.rvo.nl/onderwerpen/windenergie-op-land/nationaal-beleid> (hämtad 2026-11-30). *(Statlig beskrivning av målet om 50 % lokalt ägande.)*

Skatteverket (u.å.) *Skatt på el.* Tillgänglig på: <https://www.skatteverket.se/foretag/skatterochavdrag/punktskatter/energiskatter/skattpael> (hämtad 2026-11-30). *(Energiskatten 2026 och befrielsen i delar av norra Sverige.)*

Slättens Vind (u.å.) *Vindparker.* Tillgänglig på: <http://www.slattensvind.se/vindparker/> (hämtad 2026-11-30). *(Bolagsägande av verk och andelar i park.)*

SVEF (u.å.) *Sveriges Vindkraftkooperativ Ekonomisk Förening.* Startsidan. Tillgänglig på: <https://www.svef.nu/> (skärmbild av ett avsnitt, 2026-11-30). *(Andelspris, andelens storlek, medlemspris per elområde och föreningens inriktning.)*

Vallerstad Vind (u.å.) *Vallerstad vind ekonomisk förening.* Tillgänglig på: <https://vallerstadvind.se/> (hämtad 2026-11-30). *(Föreningspris 2026, andelspris och rekommenderat innehav.)*

Varbergsortens Elkraft (u.å.) *Vindandelar.* Tillgänglig på: <https://vbgelkraft.se/vindandelar/> (hämtad 2026-11-30). *(Pris som andel av månadspriset och andelspris vid bildandet.)*

VINDKRAFTSnyheter (2019) *Evig El köper projektet Trädet*, 2019-08-02. Tillgänglig på: <https://www.vindkraftsnyheter.se/20190802/5751/evig-el-koper-projektet-tradet> (hämtad 2026-11-30). *(SVEF:s förvärv av tre nya verk.)*

VästanVind (u.å.) *Stadgar för VästanVind Vindkraftskooperativ*, återgivna hos Law Insider. Tillgänglig på: <https://www.lawinsider.com/sv/contracts/9XENIJyQM9N> (hämtad 2026-11-30). *(Ändamålet att bygga upp kapital för bland annat återuppförande. Återgivningen hänvisar till 1987 års föreningslag.)*

Westmill Energy (u.å.) *Westmill Wind.* Tillgänglig på: <https://westmillenergy.coop/about/westmill-wind/> (hämtad 2026-11-30). *(Antal verk, produktion och hur parken finansierades.)*

Westmill Wind Farm Co-operative (2005) *Share prospectus*, 2005-11-21. Tillgänglig på: <https://westmillenergy.coop/wp-content/uploads/2024/12/Share_Prospectus_Westmill.pdf> (hämtad 2026-11-30). *(Andelsemissionen och det planerade banklånet.)*

Windpark Krammer (2021) *Prospectus obligatielening 2021.* Tillgänglig på: <https://www.windparkkrammer.nl/wp-content/uploads/2021/05/20210519-Prospectus-obligatielening-2021-Windpark-Krammer.pdf> (hämtad 2026-11-30). *(Ägarstruktur, projektfinansiering och obligationer.)*

Årsredovisningslag (1995:1554). Tillgänglig på: <https://data.riksdagen.se/dokument/sfs-1995-1554.html> (hämtad 2026-11-30). *(Insatser som bundet eget kapital och förskott från kunder som skuld.)*

<a id="17-oppna-fragor"></a>

## 17. öppna frågor [#](#17-oppna-fragor)

Tabell 44. Frågor att besvara [#](#tabell-44)

<a id="tabell-44"></a>

| nr | fråga | vem kan svara | behövs före |
|---|---|---|---|
| Ö1 | Besvarad: form C är grundformen (B5) och projektören säljer nyckelfärdigt (B6). | – | – |
| Ö2 | Besvarad: förvalet för q är 50 % och kan ändras (B7). | – | – |
| Ö3 | Hur slår uttagsbeskattningen i form B, när rabatten ges mot kapital i förväg? | skattejurist, Skatteverket | verkligt erbjudande |
| Ö4 | Hur beskattas hushållets fördel i de olika formerna? | skattejurist, Skatteverket | fas 5 |
| Ö5 | Finns förskottsbetald el (F10) som upplägg, och hur bedöms det juridiskt (lån, förskott, konsumentskydd)? | jurist | fas 5 |
| Ö6 | Kräver andelar, förlagsinsatser eller lån från hushåll prospekt eller tillstånd vid belopp i storleksordningen 60–84 miljoner kronor? | jurist, Finansinspektionen | verkligt erbjudande |
| Ö7 | Vilken energiskatt gäller 2027? | beslut och Skatteverket | fas 2 |
| Ö8 | Hur har reglerna om energigemenskaper genomförts i Sverige, och finns senare förslag? | Regeringskansliet, Energimyndigheten | fas 1 |
| Ö9 | Räknar en bank medlemskapital som eget kapital, vilka krav ställs, och hur ändras ränta och lånebelopp? | bank, projektör | fas 1 |
| Ö10 | Räknas arrende och närboendeersättning på medlemspriset eller på marknadsvärdet för andelselen? | lagen och förordningen, jurist, markägaravtal | fas 2 |
| Ö11 | SVEF: ingår energiskatten (se [7.2](#72-lika)), vilka påslag och avgifter tillkommer, och vad täcker andelspriset 1 400 kr? | faktura, SVEF, stadgar | fas 1 |
| Ö12 | SVEF: hur har det förbestämda priset ändrats över tid, kan insatsen återbetalas, och finns krav på mer kapital? | SVEF, stadgar, årsredovisningar | fas 1 |
| Ö13 | Bygger SVEF eller någon annan förening ny vind med kapital från blivande medlemmar redan i planeringen? | SVEF, föreningar, projektörer | fas 1 |
| Ö14 | Besvarad: hushåll kommer först (B22). | – | – |
| Ö15 | Ska andelar kunna säljas vidare, och till vilket pris? | stadgar | fas 5 |
| Ö16 | Vem sköter balansansvar och fakturering, och vad kostar det? | elhandlare | fas 1 |
| Ö17 | Vad händer med andelarna vid flytt till annat elområde? | förening, elhandlare | fas 3 |
| Ö18 | Besvarad: energiskatten rättas för sig i de tre kalkylerna (B21). | – | – |
| Ö19 | SVEF: hur räknades höjningen fram, och när kan priset sänkas igen? | SVEF, medlemsutskick, stämmohandlingar | fas 1 |
| Ö20 | SVEF: var producerar verken, hur stor del av medlemselen köps in, och hur hanteras skillnaden mellan elområden? | SVEF, årsredovisning | fas 1 |
| Ö21 | SVEF: hur ser dagens balansräkning ut (insatser, lån, anläggningar, dotterbolag)? | årsredovisningen | fas 1 |
| Ö22 | Vad tar en projektör i projektpremie för ett byggklart projekt i Sverige, och vad kostar projekteringen här? | projektörer, bank, branschorganisation | fas 1 |
| Ö23 | När i en nyckelfärdig affär betalar föreningen, och vilka säkerheter får den för förskott? | projektör, bank, jurist | verkligt erbjudande |
| Ö24 | Besvarad: stabilt pris är förval (B9). | – | – |
| Ö25 | Arrende och närboendeersättning ingår i priset räknade på spotpriset vid start (B15), och i första delen är de låsta vid det (B20). Hur stäms de av mot utfallet, och ska priset jämnas ut över åren eller följa varje års kostnad? | Kent | fas 2 |
| Ö26 | Besvarad: förvalet är m = 50 %, banklån 50 % och q = 50 %, och q följer m tills det ändras för sig (B10). | – | – |
| Ö27 | Besvarad: halvorna hålls isär (B11). | – | – |
| Ö28 | Hur beskattas pengar som sparas för förnyelse, och avkastningen på dem? Vad får stadgarna säga om fonden och om återbetalningen vid utträde? | revisor, skattejurist | verkligt erbjudande |
| Ö29 | Utgår: kalkylen har ingen bankränta eller lånetid (B16). | – | – |
| Ö30 | I vilken ordning går marknadsdelens överskott till buffert, förnyelse och medlemmar, hur bärs ett underskott, och bör delarna ha skilda juridiska ägare? | Kent, jurist | verkligt erbjudande |
| Ö31 | Besvarad: ett lån på medlemsdelen kräver att dess kalkylränta minst täcker bankräntan på den lånade andelen. Kalkylen varnar men kontrollerar inte (B16). | – | – |
| Ö32 | Besvarad: förvalet är att förnya produktionen, och bevarad insats visas för sig (B14). | – | – |
