# PRD – andelsägande i vindkraft: finansiering, priser och perspektiv

**Namn:** PRD_andelsagande
**Plats:** `vindkraftskalkyl/PRD_andelsagande.md`
**Avsändare:** Kent Lundgren
**Skapad:** 2026-11-30
**Uppdaterad:** 2026-11-30
**Version:** 0.1
**Status:** **Utkast, inte fryst.** Beslut som återstår står sist, i [avsnitt 17](#17-oppna-fragor).
**Typ:** Tilläggs-PRD till [vindkraftskalkylen](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl.html) (huvudversionen, GitHub Pages).

> Dokumentet säger *vad* som ska byggas och *varför*, innan kod. Det är inte en SPEC.md. Ställningstagandet till SPEC.md står i [avsnitt 14](#14-spec).
> Siffror och regler är hämtade ur angivna källor och är inte kvalitetssäkrade. Kontrollera mot källan. Räkneexemplen är illustrationer, inte råd om att köpa andelar.

---

<a id="1-bakgrund"></a>

## 1. bakgrund [#](#1-bakgrund)

En vindkraftspark behöver stort kapital när den byggs. Tanken i den här PRD:n är att det redan **när parken planeras** ska gå att visa att en del av kapitalet kan komma från blivande andelsägare, så att mindre behöver lånas av banken.

Grundexemplet: projektören behöver 120 miljoner kronor. Andelsägare bidrar med 70 %, det vill säga 84 miljoner kronor, och banken lånar ut 30 %, det vill säga 36 miljoner kronor.

Läsaren ska i kalkylen kunna ange hur stor andel andelsägarna bidrar med, se vilket spotpris som gäller, se vilket pris andelsägaren får köpa sin el till och hur säkert det priset är.

Ett typhushåll som används i exemplen: förbrukning 5 000 kWh per år, varav andelar motsvarar 2 500 kWh per år.

<a id="2-mal"></a>

## 2. mål och icke-mål [#](#2-mal)

**Mål**

1. Kalkylen visar hur kapitalet delas mellan **andelsägare, banklån och projektörens eget kapital**, och vad delningen betyder för projektören.
2. Kalkylen visar **vad andelsägaren får för sitt kapital**: pris, elmängd, besparing, risk och återbetalning.
3. De olika priserna ([avsnitt 7](#7-priser)) hålls isär och namnges lika överallt.
4. Läsaren får veta **i vilket intervall medlemspriset måste ligga** för att både projektören och andelsägaren ska tjäna på upplägget ([avsnitt 6](#6-modell)).
5. Andra former av andelsägande än kooperativ beskrivs och jämförs ([avsnitt 5](#5-agarformer)).
6. Med andelsägarnas andel 0 % och banklån 0 % blir alla nyckeltal för investeraren identiska med dagens.

**Icke-mål (första versionen)**

- Ingen juridisk eller skattemässig bedömning av ett visst upplägg. PRD:n anger vilka frågor en jurist behöver svara på.
- Inget erbjudande om andelar, ingen teckningslista och inga personuppgifter. Kalkylen är ett räkneverktyg.
- Ingen återgivning av en enskild förenings villkor som om de gällde andra.
- Ingen modell av elförbrukningen per timme. Första versionen räknar per år.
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

<a id="4-nulage"></a>

## 4. vad kalkylen gör i dag [#](#4-nulage)

Andelsägarfliken räknar i [`berakningar.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/berakningar.js) (avsnitt 3.8 i koden):

- elmängd = antal andelar × kWh per andel
- självkostnad per kWh = **investerarens** kostnad per kWh + föreningens driftpåslag
- marknadspris = (spotpris för hushållsel + elhandelspåslag + energiskatt) × (1 + moms)
- besparing = elmängd × (marknadspris − självkostnad)
- nettoresultat = besparing − insats × projektets kalkylränta

Med huvudkalkylens förvalda värden (version 1.39 på den publicerade sidan, läst 2026-11-30): 10 andelar, 10 000 kWh/år, insats 60 000 kr, självkostnad 0,63 kr/kWh, marknadspris 1,38 kr/kWh, besparing 7 550 kr/år och netto 260 kr/år.

Tabell 2. Brister som den nya modellen ska rätta [#](#tabell-2)

<a id="tabell-2"></a>

| nr | brist | varför det spelar roll |
|---|---|---|
| G1 | **Kapitalet räknas två gånger.** Självkostnaden bygger på investerarens kostnad per kWh, som innehåller annuiteten på hela investeringen. Dessutom betalar andelsägaren en insats och belastas med dess alternativkostnad. | Betalar andelsägarna en del av investeringen ska priset inte samtidigt täcka räntan på samma del. |
| G2 | **Insatsen hänger inte ihop med investeringen.** Förvalet 6 000 kr per 1 000 kWh är 6,00 kr per årlig kWh. Parkens investering är 3,70 kr per årlig kWh (48 miljoner kronor och 12 965 MWh/år). | Andelsägarna kan i kalkylen betala mer än anläggningen kostar. |
| G3 | **Elmängden jämförs inte med produktionen.** | Antalet andelar kan bli större än vad parken producerar. |
| G4 | **Arrende, närboendeersättning, fastighetsskatt och bygdemedel ingår inte i självkostnaden.** De dras först i investerarens överskott. | En förening som äger verket får själv betala dem. |
| G5 | **Två spotpriser utan förklaring.** Fältet för anläggningen och fältet för hushållsel är båda förvalda till 0,60 kr/kWh. När elområdet väljs byts anläggningens pris men inte hushållets (`fyllElomradeStandard` i [`kalkylkarna.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/kalkylkarna.js)). | Läsaren vet inte vilket spotpris som gäller för andelsägaren. Efter ett byte av område räknar andelsägarfliken kvar på 0,60. |
| G6 | **Energiskatten är förvald till 0,428 kr/kWh.** Skattesatsen för 2026 är 36,0 öre/kWh exkl. moms ([Skatteverket, u.å.](https://www.skatteverket.se/foretag/skatterochavdrag/punktskatter/energiskatter/skattpael)). Samma förval står i alla tre kalkylerna. | Marknadspriset och besparingen blir för höga. Med 0,36 blir marknadspriset 1,30 kr/kWh i stället för 1,38. |
| G7 | **Insatsens återbetalning saknas** i hushållets nuvärde. | Nuvärdet blir för lågt om insatsen betalas tillbaka, och risken att den inte gör det syns inte. |
| G8 | **Hushållet har samma avkastningskrav som projektet.** | Ett hushåll jämför med sitt eget alternativ, till exempel att amortera eller spara. |

G6 är fristående från andelsmodellen och kan rättas för sig.

<a id="5-agarformer"></a>

## 5. former av andelsägande [#](#5-agarformer)

Sökningen 2026-11-30 var ett urval i Sverige, Danmark, Tyskland, Nederländerna och Storbritannien. Den är inte heltäckande.

Tabell 3. Former, med exempel [#](#tabell-3)

<a id="tabell-3"></a>

| nr | form | vad andelsägaren får | exempel och källa |
|---|---|---|---|
| F1 | **Kooperativ med förutbestämt medlemspris** | Rätt att köpa en viss mängd el per år till ett pris som föreningen bestämmer | SVEF, via [Gislaved Energi (u.å.)](https://www.gislavedenergi.se/el/elhandel/vindandelar/): 1 andel = 100 kWh/år. [Dalavind (2024)](https://dalavind.se/2024/04/08/privatpersoner-kommer-kunna-investera-i-vindkraft-i-orsa-och-ljusdal/) om Dala Vindkraft ekonomisk förening, som säljer el till ett förutbestämt pris. |
| F2 | **Kooperativ med andel av verklig produktion och årlig driftsavgift** | Sin kvotdel av årets produktion. Medlemmen betalar en driftsavgift som stämman beslutar | [Kvarkenvinden (2026)](https://kvarkenvinden.se/foreningen/medlemskap/): målproduktion 1 000 kWh per andel och år, rekommenderat innehav cirka 90 % av förbrukningen. |
| F3 | **Pris som en procentsats av spotpriset** | Rabatt som följer marknaden | [Falkenberg Energi (u.å.)](https://www.falkenberg-energi.se/bra-miljoval/vindkraft/ek-forening/): andel 10 000 kr för 1 000 kWh/år, till halva bolagets rörliga månadsmedelpris enligt nuvarande prismodell. Sidan anger att besparing och återbetalning av insatsen inte är garanterade. |
| F4 | **Förening för företag eller bostadsrättsföreningar, med pris på marknadsnivå** | El till ett pris för ett år i taget, satt efter marknadspriset för att undvika förmånsbeskattning | [HSB Vind Umeå (u.å.)](https://www.hsb.se/norr/brf/hsb-vind/faq/) och [HSB Vind Umeå (2023)](https://www.hsb.se/contentassets/19631bd45d6f456bab9217d53e29ae69/hsb-vind-broschyr-2023-04-06.pdf): andel 6 600 kr, 1 000 kWh/år i 25 år enligt frågesidan, elpris 92 öre/kWh för 2023 enligt broschyren. |
| F5 | **Delägande i verk eller park genom bolag** | Del av överskottet, inte el | [Slättens Vind (u.å.)](http://www.slattensvind.se/vindparker/): bolaget äger verk i fyra former, bland annat helägda, delägda med markägare och andelar i park, där överskottet efter driftkostnader betalas ut till ägarna. För Storbritannien nämner [Energy4All (u.å.)](https://energy4all.co.uk/shared-ownership-consultation-response/) en förening som har en andel i intäkterna från en vindpark. |
| F6 | **Lagstadgad rätt att köpa andel i projektbolaget** | Delägande till kostpris, för boende i närheten | Danmark: minst 20 % till kostpris, förtur inom 4,5 km. Ordningen upphörde för anläggningar med bygglov från 2020-06-01 ([Energistyrelsen, u.å.](https://ens.dk/ansvarsomraader/stoette-til-vedvarende-energi/fremme-af-udbygning-med-vindmoeller/koeberetsordningen)). Mecklenburg-Vorpommern: minst 20 % av andelarna i projektbolaget, högst 500 euro per andel. Lagen gjordes om i mars 2026 så att kommun och projektör kan förhandla om formen, för verk med tillstånd efter 2026-04-29 ([LEKA MV, 2026](https://www.leka-mv.de/buegem-mv/)). |
| F7 | **Mål om lokalt ägande** | Beror på projektet | Nederländerna: strävan mot 50 % lokalt ägande av ny vind och sol på land, inte ett krav ([HIER, u.å.](https://www.hier.nu/participatie-en-lokaal-eigendom/50-lokaal-eigendom-veelgestelde-vragen); [RVO, u.å.](https://www.rvo.nl/onderwerpen/windenergie-op-land/nationaal-beleid)). |
| F8 | **Lån från boende till projektet** (efterställt lån, obligation, gräsrotsfinansiering) | Ränta och återbetalning, ingen el och ingen rösträtt | Tyskland: efterställda lån på oftast 250–10 000 euro i 3–10 år. Källan nämner också obligationer och gräsrotsfinansiering ([EnBW, u.å.](https://www.enbw.com/unternehmen/themen/windkraft/windpark-beteiligung.html)). Källan anger hög förlustrisk vid konkurs för efterställda lån. EnBW säljer själv sådana lån. |
| F9 | **Långt elavtal utan insats** | Fast eller prisreglerad el i 15–20 år, kapitalet ligger i elpriset | Förslag som alternativ till lagstadgat ägande ([Energimyndigheten, 2021, s. 21](https://www.energimyndigheten.se/globalassets/fornybart/strategi-for-hallbar-vindkraftsutbyggnad/atgarder-for-lokal-nytta-vid-vindkraftsetableringar_20210218.pdf#page=21)). |
| F10 | **Förskottsbetald el** (PRD:ns eget förslag att utreda) | Betalar en del av kapitalet i förväg och får el till lägre pris under avtalstiden | Ingen källa. Se [fråga Ö5](#17-oppna-fragor). |

Inte ägande: **intäktsdelningen till närboende** enligt [lagen (2026:1113)](https://data.riksdagen.se/dokument/sfs-2026-1113.html) ger en årlig ersättning utan insats. Den räknas redan i fliken Närboende och ska hållas åtskild från andelsägandet. En närboende kan vara båda.

**Bakgrund om utvecklingen.** Omkring 10 % av den svenska vindkraften var andelsägd 2009 och under 2 % 2015. Rapporten nämner Skatteverkets beslut 2008 om uttagsbeskattning, svagt intresse, att kunderna inte kände till möjligheten, upplevd kostnad och större parker med större ägare som möjliga förklaringar ([Energimyndigheten, 2021, s. 19–20](https://www.energimyndigheten.se/globalassets/fornybart/strategi-for-hallbar-vindkraftsutbyggnad/atgarder-for-lokal-nytta-vid-vindkraftsetableringar_20210218.pdf#page=19)). Samma rapport lyfter att en liten delägare i en stor park kan behöva skjuta till mer kapital om det går dåligt (s. 21).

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

**Tolkning, inte bekräftad:** talen på svef.nu gäller till och med 2026-11-30 och Gislaved Energis från 2026-12-01 ([fråga Ö19](#17-oppna-fragor)). Skillnaden visar varför kalkylen alltid ska ange **från vilket datum** ett medlemspris gäller.

- En andel kostar 1 400 kr och ger rätt till 100 kWh medlemsel per år ([SVEF, u.å.](https://www.svef.nu/)). För typhushållets 2 500 kWh är det 25 andelar och 35 000 kr till det priset.
- Föreningen bildades 1998 och har numera även solcellsparker. Den beskriver att den fortsätter att investera i ny förnybar elproduktion ([SVEF, u.å.](https://www.svef.nu/)).
- Det finns två modeller: **förbestämt medlemspris** och **kvartsmedlemspris** (medlemmens eget månadsmedel, räknat på uttaget per kvart, minus föreningens rabatt; priset blir aldrig negativt).
- SVEF:s styrelse bestämmer det förbestämda priset **och när det ändras**.
- Andelarna fördelas över året med en procentsats per månad. Det som inte används förs vidare till nästa månad och nollställs vid årsskiftet. Fördelningen ändras från 2027-01-01.
- Andelar kan köpas nya av SVEF eller av en medlem som säljer.

Det förbestämda priset är alltså **inte garanterat under en bestämd tid** enligt [Gislaved Energi (u.å.)](https://www.gislavedenergi.se/el/elhandel/vindandelar/). Det är skillnaden mellan de två lägena i beslut B3.

<a id="6-modell"></a>

## 6. finansieringsmodellen [#](#6-modell)

### 6.1 två saker som måste hållas isär [#](#61-tva-saker)

<a id="61-tva-saker"></a>

- **m** = andelsägarnas andel av **investeringen** (till exempel 70 %).
- **q** = andelen av **produktionen** som andelsägarna får rätt till.

Att andelsägarna betalar 70 % säger inte vad de får. Förvalet är **q = m**, så att den som betalar 70 % får rätt till 70 % av elen. Läsaren ska kunna ändra q för sig.

Kapitalet delas i tre delar som tillsammans är 100 %: andelsägare (m), banklån (b) och projektörens eget kapital (1 − m − b). Grundexemplet har m = 70 % och b = 30 %, alltså inget eget kapital. Fältet för eget kapital finns därför att en bank normalt inte kan antas låna ut hela resten. Det antagandet ska prövas ([fråga Ö9](#17-oppna-fragor)).

### 6.2 vem äger anläggningen? [#](#62-agande)

<a id="62-agande"></a>

Det här är det viktigaste öppna beslutet ([fråga Ö1](#17-oppna-fragor)). Samma pengaflöde kan ha olika juridisk form:

- **A. Delat ägande.** Föreningen äger q av parken (eller hela verk), projektören resten. Föreningen bär sin del av drift, risk och intäkter. Projektören lånar bara för sin del.
- **B. Projektören äger, andelsägarna får elrätt.** Andelsägarna betalar M i förskott eller som insats och får köpa el till avtalat pris. Projektören bär drift och produktionsrisk.
- **C. Föreningen äger allt** och finansierar med insatser och ett banklån.

**Förslag:** kalkylen räknar enligt **B** i första versionen, eftersom det svarar direkt mot grundfrågan (projektören lånar mindre) och kan byggas ovanpå dagens investerarkalkyl utan att den ändras. A och C kräver att kostnader och risk delas mellan två parter och kommer i en senare fas.

### 6.3 formler (modell B) [#](#63-formler)

<a id="63-formler"></a>

Beteckningar: I investering, E årlig produktion, M = m × I, L = b × I, a(r, n) = annuitetsfaktorn för räntan r i n år.

**Projektören**

- Investering att bära = I − M
- Årlig kapitalkostnad = L × a(låneränta, lånetid) + (I − M − L) × a(kalkylränta, livslängd)
- Intäkt år t = (1 − q) × E × realiserat pris(t) + q × E × medlemspris(t) exkl. moms
- Driftkostnader och ersättningar till andra ligger kvar hos projektören i modell B.

Lånetiden är i regel kortare än livslängden. Kassaflödet måste därför visas år för år, och kalkylen ska visa det sämsta året, inte bara ett genomsnitt.

**Andelsägarna**

- Insats per andel = M / (q × E / kWh per andel). Den räknas fram, och ett eget värde kan anges för jämförelse.
- Antal hushåll = q × E / kWh andelsel per hushåll
- Besparing år t = andelsel × (hushållets jämförelsepris(t) − medlemspris(t)), med båda priserna uppbyggda av samma delar ([avsnitt 7.2](#72-lika))
- Nuvärde = −insats + Σ besparing(t) / (1 + r_h)^t + återbetalad insats / (1 + r_h)^n, där **r_h** är hushållets eget avkastningskrav och återbetalningen kan sättas från 0 till 100 %.

### 6.4 grundexemplet i en 10 MW-park [#](#64-exempel)

<a id="64-exempel"></a>

Räkneexempel med huvudkalkylens förval för kapacitetsfaktor (0,37), investering (12 000 kkr/MW) och spotpris (0,60 kr/kWh). 10 MW ger 120 miljoner kronor.

Tabell 5. Grundexemplet, m = q = 70 % [#](#tabell-5)

<a id="tabell-5"></a>

| storhet | värde |
|---|---|
| Produktion per år | 32 412 MWh |
| Andelsägarnas kapital | 84 miljoner kr |
| Banklån | 36 miljoner kr |
| Andelsägarnas el | 22 688 MWh per år |
| Insats per andel om 100 kWh/år | cirka 370 kr |
| Antal hushåll med 2 500 kWh andelsel | cirka 9 080 |
| Insats per sådant hushåll | cirka 9 260 kr |
| Årlig annuitet på banklånet (antagande 5 % i 15 år) | cirka 3,5 miljoner kr |

**Lärdom 1:** finansieringsandelen avgör hur många hushåll som behövs. En park på 10 MW kräver här omkring 9 000 hushåll med 2 500 kWh var, eller några större medlemmar som företag, bostadsrättsföreningar eller kommuner. Kalkylen ska visa antalet hushåll direkt vid reglaget.

**Lärdom 2:** insatsen om cirka 370 kr per 100 kWh är bara byggkostnaden fördelad på elen. Den innehåller inga kostnader för att bilda och sälja andelar, ingen marginal och ingen reserv. En andel i SVEF kostar 1 400 kr per 100 kWh ([SVEF, u.å.](https://www.svef.nu/)). Talen ska inte jämföras rakt av: de avser olika saker (byggkostnad för en ny park mot en andel i en förening som funnits sedan 1998), och vad priset på 1 400 kr täcker är inte utrett.

### 6.5 förhandlingsutrymmet för medlemspriset [#](#65-utrymme)

<a id="65-utrymme"></a>

- **Projektörens lägsta pris** (nuvärdet oförändrat jämfört med utan andelsägare): p_min = realiserat pris − M × a(projektörens ränta, n) / (q × E)
- **Andelsägarens högsta pris** (nuvärdet noll, ingen återbetalning): p_max = hushållets jämförelsepris för energin − M × a(r_h, n) / (q × E)

Är p_max större än p_min finns ett pris där båda tjänar. Förutsättningen i p_min är att andelsägarnas pengar ersätter kapital med den räntan.

Tabell 6. Utrymmet i grundexemplet, öre/kWh exkl. moms, platt prisbana i 25 år [#](#tabell-6)

<a id="tabell-6"></a>

| antagande | resultat |
|---|---|
| p_min, ersatt kapital kostar 12,15 % (huvudkalkylens förval), realiserat pris 60 | 12 |
| p_min, ersatt kapital kostar 5,2 % (real ränta i Långhult och Önnerup), realiserat pris 60 | 33 |
| p_min, ersatt kapital kostar 5,2 %, realiserat pris 54 (prisfaktor 0,90, SE4) | 27 |
| p_max, r_h = 2 % | 49 |
| p_max, r_h = 4 % | 44 |
| p_max, r_h = 6 % | 39 |

I p_max är hushållets jämförelsepris 68 öre (spotpris 60 och påslag 8). Exemplet bortser från skatteeffekten i [avsnitt 8](#8-skatt), transaktionskostnader, risk och återbetalad insats.

**Lärdom 3:** utrymmet är störst när projektörens kapital är dyrt och hushållets avkastningskrav lågt. Det är den ekonomiska kärnan i förslaget och ska vara det tydligaste resultatet i den nya sidan. Det blir mindre eller försvinner om elen blir billigare, om hushållen kräver ersättning för risken eller om skatten slår till.

<a id="7-priser"></a>

## 7. priserna [#](#7-priser)

### 7.1 fem priser med egna namn [#](#71-fem-priser)

<a id="71-fem-priser"></a>

Tabell 7. Prisbegreppen [#](#tabell-7)

<a id="tabell-7"></a>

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

Besparingen beror helt på vad medlemspriset innehåller. Båda källorna om medlemspriset säger "inklusive moms". Det underlag som finns anger inte om energiskatt, påslag eller månadsavgift ingår ([SVEF, u.å.](https://www.svef.nu/); [Gislaved Energi, u.å.](https://www.gislavedenergi.se/el/elhandel/vindandelar/)). Gislaved Energi nämner att andelsägare dessutom får lägre fast avgift och rabatt på elen utöver andelarna.

Tabell 8. Typhushållet i SE4, 2 500 kWh andelsel, årlig besparing med de två medlemspriserna. Antaget: spotpris 60 öre, påslag 8 öre, energiskatt 36 öre, moms 25 % [#](#tabell-8)

<a id="tabell-8"></a>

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

Tabell 9. Val i kalkylen [#](#tabell-9)

<a id="tabell-9"></a>

| läge | indata | vad som visas om risken |
|---|---|---|
| **Styrelsepris** (kan ändras) | pris i dag, antaget år för ändring och ny nivå | tydlig text: priset är inte garanterat |
| **Avtalat fast pris** | pris, antal år, årlig uppräkning, vad som gäller efter avtalstiden | vad kunden förlorar om spotpriset blir lägre än avtalat, och vem som bär produktionsbortfall |
| **Kvartspris minus rabatt** | rabatt i öre, hushållets avvikelse från medelpriset, golv 0 | följer marknaden, ingen prissäkring |
| **Procent av spot** | procentsats | följer marknaden |
| **Självkostnad** | räknas ur drift, lån, avsättningar och föreningens påslag | varierar med kostnaderna och produktionen |

I alla lägen visas besparingen vid **tre prisbanor (låg, bas, hög)** och **brytpunkten**: det spotpris där besparingen är noll. Läsaren ska se att ett fast pris är en försäkring som kan kosta pengar.

Ordet **garanterat** används bara om priset är avtalat, och då med uppgift om vem som garanterar och vad som händer om den parten går i konkurs.

### 7.4 mängden el [#](#74-mangd)

<a id="74-mangd"></a>

- Produktionen varierar mellan år. En andel kan vara en **fast mängd** (SVEF:s 100 kWh) eller en **kvotdel** av produktionen ([Kvarkenvinden, 2026](https://kvarkenvinden.se/foreningen/medlemskap/)). Valet avgör vem som bär ett blåsfattigt år.
- Andelsel över förbrukningen kan gå förlorad. Kalkylen varnar när andelsmängden är över en vald gräns, förvalt 90 % av förbrukningen (rekommendationen hos [Kvarkenvinden, 2026](https://kvarkenvinden.se/foreningen/medlemskap/) och [Falkenberg Energi, u.å.](https://www.falkenberg-energi.se/bra-miljoval/vindkraft/ek-forening/)). Typhushållet ligger på 50 %.
- Den summerade andelselen får inte överstiga q × förväntad produktion. Annars visas en varning.
- Månadsfördelningen modelleras inte i första versionen. Sidan säger det.

<a id="8-skatt"></a>

## 8. skatt och juridik [#](#8-skatt)

Allt i avsnittet är **frågor att pröva med jurist eller skatterådgivare**, inte svar.

**Uttagsbeskattning.** En överlåtelse till pris under marknadsvärdet utan att det är affärsmässigt motiverat räknas som uttag ([inkomstskattelagen 1999:1229, 22 kap. 3 §](https://data.riksdagen.se/dokument/sfs-1999-1229.html)). Regeringsrätten fann att en vindkraftskooperativ förening som sålde el till medlemmar under marknadsvärdet skulle uttagsbeskattas. Marknadsvärdet var det pris föreningen kunnat få på den allmänna elmarknaden ([Regeringsrätten, 2010](https://lagen.nu/dom/ra/2010:63)). HSB Vind anger att föreningen därför fakturerar ett pris på marknadsnivå ([HSB Vind Umeå, u.å.](https://www.hsb.se/norr/brf/hsb-vind/faq/)).

Räkneexempel: säljer man i grundexemplet 22 688 MWh till 33 öre när marknadsvärdet är 60 öre, och statlig inkomstskatt för juridiska personer är 20,6 % ([inkomstskattelagen, 65 kap. 10 §](https://data.riksdagen.se/dokument/sfs-1999-1229.html)), motsvarar skillnaden en skatt på omkring **1,25 miljoner kronor per år**. Vid 12 öre är den omkring 2,2 miljoner kronor. Det förutsätter överskott att beskatta. Investerarkalkylen räknar i övrigt före inkomstskatt. Skatten ska därför visas som en egen rad med den förklaringen, och p_min räknas både med och utan den.

**Öppet:** domen gäller en förening och försäljning till medlemmar. Gäller samma sak för en projektör (modell B) som ger rabatt i utbyte mot kapital i förväg? Kan rabatten då vara affärsmässigt motiverad? [Fråga Ö3](#17-oppna-fragor).

Kalkylen ska ha en brytare **"räkna med uttagsskatt på skillnaden"**, förvalt **på** i alla lägen där priset är under marknadsvärdet.

**Hushållets skatt.** Återbäring från en ekonomisk förening som minskar hushållets levnadskostnader ska inte tas upp till beskattning ([inkomstskattelagen, 42 kap. 14 §](https://data.riksdagen.se/dokument/sfs-1999-1229.html)). Det säger inget säkert om ett rabatterat pris från ett annat bolag, ränta eller utdelning. [Fråga Ö4](#17-oppna-fragor).

**Föreningens kapital** ([lag 2018:672 om ekonomiska föreningar](https://lagen.nu/2018:672)):

- Den som går ur har rätt att få ut sina medlemsinsatser sex månader efter att medlemskapet upphörde, inom de gränser lagen anger (10 kap. 11 §). Rätten får begränsas i stadgarna (10 kap. 13 §, med undantag i lagen).
- En **förlagsinsats** kan skjutas till även av andra än medlemmar. Innehavaren kan få den inlöst tidigast efter fem år och med två års uppsägning (11 kap. 1, 2 och 4 §§).
- Stadgarna kan tillåta **investerande medlemmar**, som bidrar med insats utan att delta i verksamheten på samma sätt (1 kap. 8 §).

**Erbjudandet till allmänheten.** EU:s förordning om gräsrotsfinansiering gäller inte erbjudanden över 5 miljoner euro, räknat över tolv månader ([förordning (EU) 2020/1503, artikel 1.2 c](http://data.europa.eu/eli/reg/2020/1503/oj)). Om andelar, förlagsinsatser eller lån från hushåll kräver prospekt eller tillstånd har inte utretts. 84 miljoner kronor är ett belopp där frågan måste besvaras före varje erbjudande. [Fråga Ö6](#17-oppna-fragor).

**Energigemenskaper.** EU:s förnybartdirektiv ger slutkunder, särskilt hushåll, rätt att delta i en gemenskap för förnybar energi, och medlemsstaterna ska ge ett möjliggörande ramverk ([direktiv (EU) 2018/2001, artikel 22](http://data.europa.eu/eli/dir/2018/2001/oj)). Hur det har genomförts i Sverige är inte utrett här. [Fråga Ö8](#17-oppna-fragor).

<a id="9-bank"></a>

## 9. banken och projektören [#](#9-bank)

Andelsägarkapital är inte automatiskt samma sak som eget kapital för en långivare. PRD:n ska få fram följande, helst genom samtal med en bank och en projektör:

- **Kan kapitalet krävas tillbaka?** Medlemsinsatser kan det enligt huvudregeln ([avsnitt 8](#8-skatt)). Kalkylen visar vad som händer om en del begärs ut.
- **Efterställs kapitalet banken?**
- **Lånar banken mer eller billigare** när hushåll bär en del? Kalkylen har därför två låneräntor: utan och med andelsägare.
- **Intäkternas säkerhet:** ett långt avtal med många hushåll kan ge stabilare intäkt för q × E, men många små motparter kostar att administrera och kan sluta betala.
- **Teckningsgraden:** vad händer om bara 40 % tecknas när målet var 70 %? Kalkylen har fältet **tecknad andel** skilt från **erbjuden andel**, och visar hur mycket mer som måste lånas.
- **Kostnader för andelarna:** erbjudande, juridik, medlemsregister, fakturering, balansansvar och en elhandlare som samarbetspartner. I exemplen sköts avräkningen av ett elhandelsbolag ([Kvarkenvinden, 2026](https://kvarkenvinden.se/foreningen/medlemskap/); [Gislaved Energi, u.å.](https://www.gislavedenergi.se/el/elhandel/vindandelar/)). Två fält: engångskostnad och årlig kostnad.

<a id="10-tidslinje"></a>

## 10. andelsägandet under planeringen [#](#10-tidslinje)

Tidpunkten avgör vilken risk andelsägaren tar. Kapital före tillstånd kan förloras helt om parken inte byggs.

Tabell 10. Förslag till steg [#](#tabell-10)

<a id="tabell-10"></a>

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

**Fil:** `vindkraftskalkyl/vindkraftskalkyl_andelsagare.html`, en kopia av huvudkalkylen. Den använder `kalkylkarna.js` och `berakningar.js`. Det nya räknas i en egen fil, `berakningar_andelsagare.js`, så att huvudkalkylen inte ändras. I fas 4 flyttas det till kärnan (B4).

Sidan följer projektets checklista för ny kalkyl: indatagrupper och fältordning, elområde, versionsrad, hörnlänkar, brödsmulor, `dokument.json`, delningsbild, numrerade tabeller, alfabetisk källförteckning och tester.

### 11.2 fält [#](#112-falt)

<a id="112-falt"></a>

De nya fälten läggs i den befintliga gruppen **Andelsägare**. Regeln om gemensamma indatagrupper tillåter nya fält i en befintlig grupp men ingen ny grupp. Banklånet är en del av finansieringen och läggs i **Anläggning & investering**.

Tabell 11. Nya fält (namn och förval fastställs i fas 1) [#](#tabell-11)

<a id="tabell-11"></a>

| grupp | fält | förval |
|---|---|---|
| Andelsägare | Ägarform | kooperativ med medlemspris |
| Andelsägare | Andelsägarnas andel av investeringen, erbjuden (%) | 0 |
| Andelsägare | Tecknad del av erbjudandet (%) | 100 |
| Andelsägare | Andel av produktionen till andelsägarna (%) | följer investeringsandelen |
| Andelsägare | Läge för medlemspris ([tabell 9](#tabell-9)) | styrelsepris |
| Andelsägare | Avtalstid, uppräkning, pris efter avtalstiden | – |
| Andelsägare | Medlemsprisets innehåll (energiskatt ingår: ja eller nej) | måste väljas |
| Andelsägare | Hushållets förbrukning och andelsel (kWh/år) | 5 000 och 2 500 |
| Andelsägare | Hushållets avkastningskrav (%) | antagande, märkt |
| Andelsägare | Återbetalad del av insatsen vid periodens slut (%) | 0 |
| Andelsägare | Uttagsskatt på prisskillnaden | på |
| Andelsägare | Kostnad för andelarna, engång och per år | uppgift saknas, med varning |
| Anläggning & investering | Banklån, andel av investeringen (%) | 0 |
| Anläggning & investering | Låneränta utan och med andelsägare, lånetid | antaganden, märkta |

De befintliga fälten Insats per andel och Föreningens driftpåslag ändras i kopian: insatsen räknas fram, och driftpåslaget används i läget självkostnad.

### 11.3 resultat [#](#113-resultat)

<a id="113-resultat"></a>

1. **Kapitalet** i en stapel: andelsägare, bank, eget kapital. Under den: "Banklånet minskar från X till Y kr" och antalet hushåll.
2. **Förhandlingsutrymmet:** p_min och p_max på en prisaxel, med valt medlemspris markerat och en mening om vem som tjänar.
3. **Priserna** P1–P5 sida vid sida, uppdelade i delar.
4. **Projektören:** nuvärde, internränta, sämsta årets kassaflöde, med och utan andelsägare.
5. **Hushållet:** insats, årlig besparing vid låg, bas och hög prisbana, brytpunkt, återbetalningstid, nuvärde.
6. **Risklista** som följer ägarformen.
7. **Jämförelse av ägarformer** i en tabell med de fyra egenskaperna i [avsnitt 5](#5-agarformer).

Ett negativt resultat för hushållet visas lika tydligt som ett positivt.

### 11.4 perspektiv som påverkas [#](#114-perspektiv)

<a id="114-perspektiv"></a>

| perspektiv | påverkan |
|---|---|
| Investeraren (projektören) | Mindre eget kapital och lån, lägre intäkt på q × E, ny skatt och nya kostnader |
| Andelsägaren | Hela fliken görs om |
| Markägaren | Ingen i modell B, om arrendet räknas på marknadsintäkten. Räknas det på verklig intäkt sjunker det. [Fråga Ö10](#17-oppna-fragor) |
| Närboende | Samma fråga som för markägaren: räknas lagens ersättning på försäljning till medlemspris på samma sätt? [Fråga Ö10](#17-oppna-fragor) |
| Kommun och samhälle | Ingen räknad effekt. Lokalt ägande kan beskrivas i text |

Startsidans text om andelsägaren uppdateras när den nya sidan publiceras.

<a id="12-faser"></a>

## 12. faser [#](#12-faser)

Tabell 12. Faser [#](#tabell-12)

<a id="tabell-12"></a>

| fas | innehåll | klart när |
|---|---|---|
| 0 | Denna PRD | besluten Ö1 och Ö2 är tagna |
| 1. Underlag | svar på öppna frågor, underlag från SVEF (stadgar, villkor, vad priset innehåller), källfil `KALLOR_andelsagande.md`, fältnamn, formler och exempelfall | källorna är lästa i original |
| 2. Räknekärna | `berakningar_andelsagare.js` med tester, G5 rättad i den nya sidan, G6 beslutad för alla kalkyler | testerna går igenom |
| 3. Ny sida | `vindkraftskalkyl_andelsagare.html` enligt checklistan | godkänd lokalt |
| 4. Till kärnan | samma sak i huvudkalkylen, Långhult och Önnerup, 0 % förvalt | nyckeltalen oförändrade vid 0 % |
| 5. Fler former | delat ägande (A), förening som äger allt (C), delägande i bolag (F5) och lån (F8) | egna källor och tester |
| 6. Spridning | startsida, läsarsida om ägarformer, eventuellt blogg och LinkedIn | på Kents initiativ |

<a id="13-acceptans"></a>

## 13. acceptanskriterier [#](#13-acceptans)

1. Med andelsägarandel 0 % och banklån 0 % är LCOE, nuvärde, internränta och återbetalningstid för investeraren identiska med huvudkalkylens.
2. 120 miljoner kronor och 70 % ger 84 miljoner från andelsägare. Med 30 % banklån är lånet 36 miljoner och eget kapital 0.
3. m + b kan inte överstiga 100 %. q kan inte överstiga 100 %.
4. Lånets annuitet räknas på lånetiden, och kassaflödet efter lånetiden är utan den.
5. Kapitalet räknas en gång (G1). Ett test visar att andelsägarnas del inte ligger kvar i priset i läget självkostnad.
6. Insats per andel, antal andelar och antal hushåll stämmer med [tabell 5](#tabell-5).
7. p_min och p_max stämmer med [tabell 6](#tabell-6), och [tabell 8](#tabell-8) återges av ett test.
8. Ingen besparing visas innan det är valt vad medlemspriset innehåller.
9. Ordet garanterat visas bara i läget avtalat fast pris.
10. Varje pris visar område, år, moms och innehåll.
11. Varje nytt fält är märkt som källa, lagstadgat, schablon eller antagande.
12. `node test_kalkylkarna.js`, `node test_natkostnader.js` och de nya testerna går igenom.

<a id="14-spec"></a>

## 14. SPEC.md-checkpoint [#](#14-spec)

**Behövs ett SPEC.md-steg härifrån? Inte nu.** Frågan prövas igen efter fas 1. Modellen har gränsfall (lånetid mot livslängd, teckningsgrad, prislägen, skattebrytare, noll i nämnaren när q = 0). Kan de beskrivas med formler, tabeller och exempelfall i en ny version av PRD:n, som i [PRD för nätkostnader](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/PRD_natkostnader.md), räcker det. Modell A och C i fas 5, med två parters kassaflöden, är det troligaste skälet till en SPEC.md.

<a id="15-risker"></a>

## 15. risker [#](#15-risker)

| risk | hantering |
|---|---|
| Sidan läses som ett erbjudande eller råd | tydlig text om att den är ett räkneverktyg, inga teckningsknappar |
| En förenings villkor ändras | varje uppgift har hämtdatum, förvalen märks |
| Besparingen överdrivs | lika delar i båda priserna, tre prisbanor, brytpunkt |
| Juridiken avgör mer än ekonomin | skattebrytare, öppna frågor, jurist före varje verkligt erbjudande |
| För många fält | visa grundfält först, resten under "fler val" |
| Personuppgifter eller en medlems fakturor hamnar i repot | repot är publikt. Bara typhushåll och publicerade villkor |

<a id="16-kallor"></a>

## 16. källförteckning [#](#16-kallor)

Dalavind (2024) *Privatpersoner kommer kunna investera i vindkraft i Orsa och Ljusdal.* Tillgänglig på: <https://dalavind.se/2024/04/08/privatpersoner-kommer-kunna-investera-i-vindkraft-i-orsa-och-ljusdal/> (hämtad 2026-11-30). *(Dala Vindkraft ekonomisk förenings modell med förutbestämt elpris.)*

Direktiv (EU) 2018/2001 *om främjande av användningen av energi från förnybara energikällor.* Tillgänglig på: <http://data.europa.eu/eli/dir/2018/2001/oj>. *(Artikel 22 om gemenskaper för förnybar energi.)*

EnBW (u.å.) *Windkraft: Beteiligungsmöglichkeiten.* Tillgänglig på: <https://www.enbw.com/unternehmen/themen/windkraft/windpark-beteiligung.html> (hämtad 2026-11-30). *(Tyska former för boendes deltagande, beskrivna av ett energibolag som själv erbjuder sådana.)*

Energimyndigheten (2021) *Åtgärder för lokal nytta vid vindkraftsetableringar.* Underlag till nationell strategi för en hållbar vindkraftsutbyggnad. Tillgänglig på: <https://www.energimyndigheten.se/globalassets/fornybart/strategi-for-hallbar-vindkraftsutbyggnad/atgarder-for-lokal-nytta-vid-vindkraftsetableringar_20210218.pdf> (hämtad 2026-11-30). *(Kooperativt ägande, utvecklingen 2009–2015, risker och alternativet med långt elavtal.)*

Energistyrelsen (u.å.) *Køberetsordningen.* Tillgänglig på: <https://ens.dk/ansvarsomraader/stoette-til-vedvarende-energi/fremme-af-udbygning-med-vindmoeller/koeberetsordningen> (hämtad 2026-11-30). *(Den danska köprätten: andel, pris, förtur, tidpunkt och upphörande.)*

Energy4All (u.å.) *Shared ownership projects will be crucial to meet the UK's community energy goals.* Tillgänglig på: <https://energy4all.co.uk/shared-ownership-consultation-response/> (hämtad 2026-11-30). *(Brittiskt exempel på en förening med andel i en vindparks intäkter.)*

Falkenberg Energi (u.å.) *Köp vindandelar.* Tillgänglig på: <https://www.falkenberg-energi.se/bra-miljoval/vindkraft/ek-forening/> (hämtad 2026-11-30). *(Modell med pris som andel av rörligt månadsmedelpris.)*

Förordning (EU) 2020/1503 *om europeiska leverantörer av gräsrotsfinansieringstjänster för företag.* Tillgänglig på: <http://data.europa.eu/eli/reg/2020/1503/oj>. *(Gränsen 5 miljoner euro i artikel 1.2 c.)*

Gislaved Energi (u.å.) *Vindandelar.* Tillgänglig på: <https://www.gislavedenergi.se/el/elhandel/vindandelar/> (hämtad 2026-11-30). *(SVEF:s andelsstorlek, prismodeller, förbestämda priser från 2026-12-01 och fördelning över året.)*

HIER (u.å.) *50% lokaal eigendom: veelgestelde vragen.* Tillgänglig på: <https://www.hier.nu/participatie-en-lokaal-eigendom/50-lokaal-eigendom-veelgestelde-vragen> (hämtad 2026-11-30). *(Det nederländska målet om lokalt ägande och att det är en strävan.)*

HSB Vind Umeå (u.å.) *FAQ.* Tillgänglig på: <https://www.hsb.se/norr/brf/hsb-vind/faq/> (hämtad 2026-11-30). *(Villkor för andelar, andelspris, prissättning och uttagsskatt.)*

HSB Vind Umeå (2023) *Skenande elpriser i Sverige! Investera i vindkraft för en hållbar miljö.* Broschyr. Tillgänglig på: <https://www.hsb.se/contentassets/19631bd45d6f456bab9217d53e29ae69/hsb-vind-broschyr-2023-04-06.pdf> (hämtad 2026-11-30). *(Prismodell och elpris för 2023.)*

Inkomstskattelag (1999:1229). Tillgänglig på: <https://data.riksdagen.se/dokument/sfs-1999-1229.html> (hämtad 2026-11-30). *(Uttag i 22 kap. 3 §, återbäring i 42 kap. 14 § och skattesatsen i 65 kap. 10 §.)*

Kvarkenvinden (2026) *Medlemskap.* Tillgänglig på: <https://kvarkenvinden.se/foreningen/medlemskap/> (hämtad 2026-11-30). *(Modell med andel av verklig produktion och årlig driftsavgift.)*

Lag (2018:672) om ekonomiska föreningar. Tillgänglig på: <https://lagen.nu/2018:672> (hämtad 2026-11-30). *(Investerande medlemmar, återbetalning av insatser och förlagsinsatser.)*

LEKA MV (2026) *Bürger- und Gemeindenbeteiligungsgesetz Mecklenburg-Vorpommern.* Tillgänglig på: <https://www.leka-mv.de/buegem-mv/> (hämtad 2026-11-30). *(Delstatens lag om delägande och ändringen 2026.)*

Regeringsrätten (2010) *RÅ 2010 ref. 63.* Mål nr 8208-09, 2010-06-29. Tillgänglig på: <https://lagen.nu/dom/ra/2010:63>. *(Uttagsbeskattning av en vindkraftsförenings försäljning till medlemmar.)*

RVO (u.å.) *Beleid voor windenergie op land in Nederland.* Tillgänglig på: <https://www.rvo.nl/onderwerpen/windenergie-op-land/nationaal-beleid> (hämtad 2026-11-30). *(Statlig beskrivning av målet om 50 % lokalt ägande.)*

Skatteverket (u.å.) *Skatt på el.* Tillgänglig på: <https://www.skatteverket.se/foretag/skatterochavdrag/punktskatter/energiskatter/skattpael> (hämtad 2026-11-30). *(Energiskatten 2026 och befrielsen i delar av norra Sverige.)*

Slättens Vind (u.å.) *Vindparker.* Tillgänglig på: <http://www.slattensvind.se/vindparker/> (hämtad 2026-11-30). *(Bolagsägande av verk och andelar i park.)*

SVEF (u.å.) *Sveriges Vindkraftkooperativ Ekonomisk Förening.* Startsidan. Tillgänglig på: <https://www.svef.nu/> (skärmbild av ett avsnitt, 2026-11-30). *(Andelspris, andelens storlek, medlemspris per elområde och föreningens inriktning.)*

<a id="17-oppna-fragor"></a>

## 17. öppna frågor [#](#17-oppna-fragor)

Tabell 13. Frågor att besvara [#](#tabell-13)

<a id="tabell-13"></a>

| nr | fråga | vem kan svara | behövs före |
|---|---|---|---|
| Ö1 | Ska första versionen räkna enligt modell B (projektören äger, andelsägarna får elrätt) som föreslås i [6.2](#62-agande)? | Kent | fas 2 |
| Ö2 | Ska q följa m som förval, och ska läsaren kunna ändra q för sig? | Kent | fas 2 |
| Ö3 | Hur slår uttagsbeskattningen i modell B, när rabatten ges mot kapital i förväg? | skattejurist, Skatteverket | verkligt erbjudande |
| Ö4 | Hur beskattas hushållets fördel i de olika formerna? | skattejurist, Skatteverket | fas 5 |
| Ö5 | Finns förskottsbetald el (F10) som upplägg, och hur bedöms det juridiskt (lån, förskott, konsumentskydd)? | jurist | fas 5 |
| Ö6 | Kräver andelar, förlagsinsatser eller lån från hushåll prospekt eller tillstånd vid belopp i storleksordningen 84 miljoner kronor? | jurist, Finansinspektionen | verkligt erbjudande |
| Ö7 | Vilken energiskatt gäller 2027? | beslut och Skatteverket | fas 2 |
| Ö8 | Hur har reglerna om energigemenskaper genomförts i Sverige, och finns senare förslag? | Regeringskansliet, Energimyndigheten | fas 1 |
| Ö9 | Räknar en bank medlemskapital som eget kapital, vilka krav ställs, och hur ändras ränta och lånebelopp? | bank, projektör | fas 1 |
| Ö10 | Räknas arrende och närboendeersättning på medlemspriset eller på marknadsvärdet för andelselen? | lagen och förordningen, jurist, markägaravtal | fas 2 |
| Ö11 | SVEF: vad ingår i medlemspriset (energiskatt, påslag, avgifter), och vad täcker andelspriset 1 400 kr? | SVEF, stadgar, faktura | fas 1 |
| Ö12 | SVEF: hur har det förbestämda priset ändrats över tid, kan insatsen återbetalas, och finns krav på mer kapital? | SVEF, stadgar, årsredovisningar | fas 1 |
| Ö13 | Bygger SVEF eller någon annan förening ny vind med kapital från blivande medlemmar redan i planeringen? | SVEF, föreningar, projektörer | fas 1 |
| Ö14 | Vilken målgrupp kommer först: hushåll, bostadsrättsföreningar, företag eller kommuner? | Kent | fas 3 |
| Ö15 | Ska andelar kunna säljas vidare, och till vilket pris? | stadgar | fas 5 |
| Ö16 | Vem sköter balansansvar och fakturering, och vad kostar det? | elhandlare | fas 1 |
| Ö17 | Vad händer med andelarna vid flytt till annat elområde? | förening, elhandlare | fas 3 |
| Ö18 | Ska G6 (energiskatten) rättas i de tre befintliga kalkylerna redan nu, för sig? | Kent | när som helst |
| Ö19 | SVEF: gäller 67,5 öre (SE4) till och med 2026-11-30 och 130 öre från 2026-12-01, och varför ändras priset? | SVEF, medlemsutskick, faktura | fas 1 |
