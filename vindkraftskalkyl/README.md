# Vindkraftskalkyl – fem perspektiv

- **Live:** [https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/) (startsidan, med länkar till de tre kalkylerna)

Ett interaktivt webbaserat verktyg som beräknar och visualiserar vindkraftens
ekonomi **samtidigt ur fem perspektiv**: investeraren, markägaren,
kommunen/samhället, andelsägaren och den närboende.

Verktyget bygger vidare på Kent Lundgrens befintliga kalkyl
([kentlundgren.se/kalkyler/vindkraftskalkyl.html](https://kentlundgren.se/kalkyler/vindkraftskalkyl.html))
och kompletterar den med bland annat LCOE, payback, NPV, IRR och den nya
vindkraftsersättningen till närboende enligt NU20.

> Detta är README för själva verktyget. En mer allmän text om vindkraft finns i
> [repots huvud-README](../README.md).

## Live Page (kör verktyget i webbläsaren)

**Klicka här för att öppna verktyget direkt:**
**[Öppna Vindkraftskalkylen (Live Page)](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl.html)**

Adress: `https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl.html`

**Fall Långhult (kopia med värden ur Kaufmann & Westander, 2026): [Öppna Långhult-kalkylen (Live Page)](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl_langhult.html)**

Adress: `https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl_langhult.html`

**Fall Önnerup (tre verk i Lomma kommun, SE4): [Öppna Önnerup-kalkylen (Live Page)](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl_Onnerup.html)**

Önnerup-sidan [`vindkraftskalkyl_Onnerup.html`](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl_Onnerup.html) är huvudkalkylen med förvalda värden för Önnerupsprojektet och delar all beräkning med den (`berakningar.js` och `kalkylkarna.js`). Underlag: Mark- och miljööverdomstolens dom P 14634-20 (tre verk, totalhöjd 150 m, 22 704 MWh/år efter 10 % säkerhetsmarginal). Effekt per verk (3,3 MW) och antal bostäder per zon saknas i domen och är märkta som antagande eller saknas.

## Förval och förvalsknappar i huvudkalkylen

Förvalet är två verk på 5 MW, real kalkylränta 5,2 %, prisfaktor 0,9, elområde SE4 (spotpris 0,60 kr/kWh), nätläget Bas, fastighetsskattens schablon och inga andelsägare. Tre knappar överst bland indata byter mellan tre uppsättningar. En knapp ställer tillbaka alla fält och byter sedan sina egna värden.

| Knapp | Värden | Länk |
| --- | --- | --- |
| Förval | Sidans värden enligt ovan | [Öppna](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl.html) |
| Ursprungsvärden (jämför med kentlundgren.se) | 1 × 4 MW, kalkylränta 12,15 %, prisfaktor 1, utan nätkostnad och fastighetsskatt. Ger samma produktion, intäkt, driftskostnad, investering, kapitalkostnad, kostnad per kWh (60 öre) och överskott före lokala poster (571 kr per år) som [den ursprungliga kalkylen](https://kentlundgren.se/kalkyler/vindkraftskalkyl.html) | [Öppna](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl.html?forval=ursprung) |
| Andelsägarexemplet | Förvalen och m = q = 50 % | [Öppna](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl.html?forval=andelsagare) |

## Andelsägande (utkast)

Fliken Andelsägare i huvudkalkylen och Önnerup räknar med en förening av hushåll som äger hela parken (första delen enligt [PRD_andelsagande.md](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/PRD_andelsagande.md)). Förvalet är utan andelsägare: då visar fliken en förklaring och knappen Andelsägarexemplet, och andelsägarraderna i sammanställningen är dolda. Investerarens tal gäller hela parken, som om all el säljs, och beror inte på andelsägarvalen.

Med andelsägare visar fliken första året: insats, pris på andelsel med sina delar, medlemmens avkastning i kronor, öre/kWh och procent, jämförelsen mot spotpriset och marknadsdelen mot avkastningskravet. Tabell 7 jämför att äga lika mycket som uttaget med att äga hela investeringen. Tabell 8–10 visar SCB:s erbjudna priser, spotpriset och skillnaden mellan dem 2022–2025.

Delen är ett utkast. Kassan kontrolleras inte, priset är inte garanterat, och arrende och närboendeersättning är låsta vid startpriset. I priset saknas buffert, startkostnader, uttagsskatt och skillnaden mellan vad föreningen får för sin el och vad medlemmarnas el kostar att köpa in.

Den tidigare experimentsidan [`vindkraftskalkyl_andelsagare.html`](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl_andelsagare.html) skickar läsaren till huvudkalkylen med andelsägarexemplet ifyllt, och ett ankare i en gammal länk följer med.

## Fall Långhult (kopia av kalkylen)

Kopian [`vindkraftskalkyl_langhult.html`](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl_langhult.html) (Live Page) lägger in vindpark Långhult
(20 verk, Jönköpings och Gislaveds kommuner) med värden ur
[Kaufmann & Westander (2026)](https://fredolsenrenewables.com/media/1gpjqw0l/pm-intaektsdelning-vindpark-laanghult_gislaved.pdf),
*Intäktsdelning och ersättningar: Vindpark Långhult*, en konsultpromemoria från den 20 april 2026 som är publicerad av Fred. Olsen Renewables
(samma fil finns som [kopia i Kents repo Studier](https://github.com/kentlundgren/Studier/blob/main/2026_host/Policy_i_energi_och_klimat/Yttre_dialog/Intaktsdelning/pm-intaektsdelning-vindpark-laanghult_gislaved.pdf)).
Kalkylräntan 5,2 % real kommer ur [Energiforsk (2021)](https://energiforsk.se/media/30970/el-fra-n-nya-anla-ggningar-energiforskrapport-2021-714.pdf).
Varje indatafält är märkt med författare, år och sida (Kaufmann & Westander, 2026, s. N), lagstadgat eller antagande.
Filerna är `vindkraftskalkyl_langhult.html`, `stil_langhult.css` och `berakningar_langhult.js`. Finansmatematik, formatering och nätkostnader delas med huvudkalkylen via `kalkylkarna.js`, så att ett ändrat räknesätt slår igenom i båda. Närboendeersättningen räknas med zonmetoden i båda kalkylerna. Långhult har kvar den äldre andelsägarmodellen. Nätkostnaderna finns med i Långhult (grupp Nät och systemkrav), men förvalt läge är Ingen, så siffrorna följer Kaufmann & Westander (2026) tills läget väljs.

## 🗂️ Lokalt repo

`C:\Users\kentl\OneDrive\AI\Cursor\Intressen\Vindkraft\vindkraftskalkyl`

## Relaterade vindkraftskalkyler

Kent har flera vindkraftskalkyler på olika ställen, lokalt och på GitHub:

| Kalkyl | GitHub | Live Page | Lokal sökväg |
| --- | --- | --- | --- |
| **Vindkraftskalkyl – fem perspektiv** ← *du är här* | [kentlundgren/Vindkraft](https://github.com/kentlundgren/Vindkraft/tree/main/vindkraftskalkyl) | [Öppna](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl.html) | `C:\Users\kentl\OneDrive\AI\Cursor\Intressen\Vindkraft\vindkraftskalkyl` |
| Investeringskalkylator (4 MW, Gemini 3) | [kentlundgren/AI-teknik](https://github.com/kentlundgren/AI-teknik/tree/main/Vindkraft/260814/Gemini3) | [Öppna](https://kentlundgren.github.io/AI-teknik/Vindkraft/260814/Gemini3/vindkraftskalkyl_260814.html) | `C:\Users\kentl\OneDrive\AI\AI-teknik\Vindkraft\260814\Gemini3` |
| Ursprunglig vindkraftskalkyl | *(ej i git)* | [kentlundgren.se](https://kentlundgren.se/kalkyler/vindkraftskalkyl.html) | – |
| Vindkraftskalkyler (Python, tidigt utkast 2024) | *(ej i git)* | – | `C:\Users\kentl\PycharmProjects\Vindkraftskalkyler` |

## Kom igång lokalt

Öppna filen `vindkraftskalkyl.html` direkt i en webbläsare – inget byggsteg
eller någon server behövs.

## Filstruktur

Projektet består av tre huvudfiler i denna mapp, plus en förklaringsruta och en delningsbild:

| Fil | Ansvar |
| --- | --- |
| [`index.html`](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/) | Startsidan: presenterar poängen med kalkylerna (en park, fem parter) och länkar till dem. Formateringen ligger i `index.css` och versionsraden och teknikmodalen i `index.js`. Siffrorna på sidan kontrolleras av `test_kalkylkarna.js` mot riktvärdet och mot `projektkandidater/kandidater.md`. |
| `vindkraftskalkyl.html` | Struktur och innehåll (semantisk HTML5), inklusive delningstaggarna (Open Graph). |
| `stil.css` | All formatering (responsiv design, gula indatafält, flikar, förklaringsrutan). |
| `berakningar.js` | All beräknings- och interaktionslogik. |
| [`narboende_info.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/narboende_info.js) | Förklaringsruta för "närboende" (hovring, fokus, tryck) med länk till information om lag (2026:1113). |
| [`og-bild-langhult.jpg`](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/og-bild-langhult.jpg) | Delningsbild för Långhult-kalkylen, 1200×630 px. |
| [`og-bild-onnerup.jpg`](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/og-bild-onnerup.jpg) | Delningsbild för Önnerup-kalkylen, 1200×630 px. |
| [`og-bild.jpg`](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/og-bild.jpg) | Delningsbild, 1200×630 px, för länkförhandsvisning på LinkedIn, X och Facebook. |
| [`natkostnader/index.html`](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/natkostnader/) | Delningssida för nätkostnaderna: egen adress och egen bild för länkförhandsvisning, som skickar läsaren vidare till kalkylen med nätkostnaderna på (`#Natkostnad_Bas_Typfall_Verk_5`). |
| [`natkostnader/og-bild.jpg`](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/natkostnader/og-bild.jpg) | Delningsbild för nätkostnaderna, 1200×630 px. |
| [`natkostnader_berakning.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/natkostnader_berakning.js) | Ren beräkningsmodul för nätkostnader och systemkrav (engång i kr/MW, löpande i öre/kWh). Går att köra i Node. |
| [`natkostnader_ui.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/natkostnader_ui.js) | Gränssnitt: exempelfallsväljare, panelen "Nätkostnader i siffror". |
| [`natkostnader_hjalp.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/natkostnader_hjalp.js) | Förklaringsrutor vid hovring, fokus och tryck. |
| [`natkostnader_exempel.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/natkostnader_exempel.js) | Datafil med exempelfall och regelverk. Läses av både kalkylen och läsarsidan. |
| [`natkostnader_exempel.html`](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/natkostnader_exempel.html) | Läsarsida: exempelfall, källor, spridning och regelverk. Med [`natkostnader_exempel_sida.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/natkostnader_exempel_sida.js) och [`natkostnader_exempel.css`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/natkostnader_exempel.css). |
| [`kalkylkarna.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/kalkylkarna.js) | Gemensam kärna för alla kalkyler: annuitet, NPV, IRR, payback, LCOE, formatering, nätkopplingen, närboendeersättning (zoner enligt SFS 2026:1113, schablonen finns kvar men är inaktiv), realiserat pris (spotpris × prisfaktor) och kommunposterna fastighetsskatt, bygdemedel (projektkostnader) och kommunstöd (statligt). Laddas av både huvudkalkylen och Långhult. |
| [`natkostnader.css`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/natkostnader.css) | Gemensam formatering för nätkostnadsgruppen och panelen. |
| [`langhult/`](https://github.com/kentlundgren/Vindkraft/tree/main/vindkraftskalkyl/langhult) | Underlag och verktyg för fallet Långhult, med [`bostader_ur_ljudutredning.py`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/langhult/bostader_ur_ljudutredning.py) (bostäder per ersättningszon ur ljudutredningen) och en [README](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/langhult/README.md). Kalkylsidan, skriptet och stilarna ligger kvar här, eftersom sidans adress är delad. |
| [`onnerup/`](https://github.com/kentlundgren/Vindkraft/tree/main/vindkraftskalkyl/onnerup) | Motsvarande mapp för Önnerup, med en [README](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/onnerup/README.md). |
| [`underlag/hamta_scb_elpris.py`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/underlag/hamta_scb_elpris.py) och [`underlag/scb_elpris_villa_utan_elvarme.json`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/underlag/scb_elpris_villa_utan_elvarme.json) | Hämtar och sparar SCB:s månadspriser (rörligt avtal, villa utan elvärme, SE1–SE4, 2022–2025), underlag för Tabell 8 och 10 i fliken Andelsägare: `python underlag/hamta_scb_elpris.py`. |
| [`underlag/scb_elpris_villa_med_elvarme.json`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/underlag/scb_elpris_villa_med_elvarme.json) och [`underlag/spotpris_ar.json`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/underlag/spotpris_ar.json) | Samma priser för villa med elvärme (hämtas av skriptet ovan), och spotprisets årsmedel 2022–2025 med källor, inskrivet för hand. Underlag för Tabell 9 och 10. |
| [`underlag/SKV_A_2024_11.pdf`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/underlag/SKV_A_2024_11.pdf) | Skatteverkets allmänna råd SKV A 2024:11 (riktvärde, elprisfaktorer och fullasttimmar för fastighetsskatt på vindkraft), underlag för schablonen i `kalkylkarna.js`. |
| [`test_kalkylkarna.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/test_kalkylkarna.js) | Test för kärnan, och en kontroll att ingen kalkyl har egna kopior av dess funktioner: `node test_kalkylkarna.js`. |
| [`test_natgranssnitt.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/test_natgranssnitt.js) | Test av nätgränssnittet på alla fyra kalkylsidorna: ett nätval byter aldrig park, knapparna för parkens storlek och de delbara adresserna: `node test_natgranssnitt.js`. |
| [`test_natkostnader.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/test_natkostnader.js) | Test för nätkostnadsmodulen och datafilen: `node test_natkostnader.js`. |
| [`PRD_natkostnader.md`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/PRD_natkostnader.md) | PRD för nätkostnader (version 1.17, fryst). |
| [`PRD_andelsagande.md`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/PRD_andelsagande.md) | PRD för andelsägande: finansieringsandel, priser, ägarformer, skatt och öppna frågor (version 0.23, utkast, första delen byggd och flyttad till huvudkalkylen). |
| [`vindkraftskalkyl_andelsagare.html`](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/vindkraftskalkyl_andelsagare.html) | Den gamla adressen till experimentsidan: skickar vidare till huvudkalkylen med andelsägarexemplet ifyllt. |
| [`berakningar_andelsagare.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/berakningar_andelsagare.js) och [`stil_andelsagare.css`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/stil_andelsagare.css) | Andelsmodellen (medlemsdel och marknadsdel, summan för alla val av m och q), delad av huvudkalkylen och Önnerup, och formateringen för fliken och förvalsknapparna. |
| [`forvalsknappar.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/forvalsknappar.js) | Huvudkalkylens förvalsknappar och knappen Andelsägarexemplet i fliken. |
| [`test_andelsagare.js`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/test_andelsagare.js) | Test av andelsmodellen mot PRD:ns tabell 31, 34 och 35, av förvalsknapparnas värden mot den ursprungliga kalkylens formler och av flikens regler: `node test_andelsagare.js`. |
| [`KALLOR_natkostnader.md`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/KALLOR_natkostnader.md) | Källor och räkneexempel för nätkostnader. |
| [`dokument.json`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/dokument.json) | Lista över dokumenten i mappen för brödsmulorna (`brodsmulor.css`). |
| [`kalkylmeny.py`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/kalkylmeny.py) och [`kalkylmeny.css`](https://github.com/kentlundgren/Vindkraft/blob/main/vindkraftskalkyl/kalkylmeny.css) | Rullgardinen Kalkyler med länkar mellan huvudkalkylen och fallet Långhult. Listan "kalkyler" i `dokument.json`; kör `python kalkylmeny.py` efter `brodsmulor.py`. |

CSS länkas i `<head>` och JavaScript strax före `</body>`, båda med relativa
sökvägar. [Chart.js](https://www.chartjs.org/) laddas via CDN och används endast
för diagrammen.

## Funktioner

- **Fem perspektiv som flikar** – ett i taget, medan nyckeltalsrad och
  jämförelsetabell alltid ligger synliga.
- **Reaktiv omräkning utan ramverk** – all utdata räknas om automatiskt när ett
  indatafält ändras, via `addEventListener` (ingen React eller annat ramverk).
- **Jämförelsetabell** – kolumnerna *Senaste*, *Tidigare* och *Förändring* visar
  effekten av just den ändring man nyss gjort.
- **Nyckeltal** – LCOE, payback, NPV och IRR över livslängden.
- **Närboendeersättning (NU20)** – modellerar den nya lagen om intäktsdelning
  (prop. 2025/26:239, i kraft 1 juli 2026). Lagstadgade tal och antaganden/
  schabloner är tydligt märkta i gränssnittet.
- **Nätkostnader och systemkrav** – valfritt läge (ingen, låg, bas, hög), där
  "bas" är förvalt i huvudkalkylen och Önnerup och "ingen" i Långhult. Engångskostnader visas i
  kr per MW (jämfört med investeringsutgiften per MW) och löpande kostnader i öre
  per kWh, delat i fast och rörlig del. Exempelfall och regelverk redovisas på
  [läsarsidan](https://kentlundgren.github.io/Vindkraft/vindkraftskalkyl/natkostnader_exempel.html).
  Siffrorna är räkneexempel ur publicerade tariffer, inte kvalitetssäkrade.
- **Diagram** – kassaflöde per år och kostnadsnedbrytning där
  närboendeersättningen syns som en egen post.
- **Teknik & prompt-knapp** – en knapp nere till höger visar den ursprungliga
  prompten som verktyget skapades utifrån (transparens).

## Perspektiven i korthet

- **Investerare** – produktion, intäkter, drifts- och kapitalkostnad
  (annuitet), kostnad per kWh, överskott samt LCOE, payback, NPV och IRR.
- **Markägare** – årlig och total arrendeintäkt samt nuvärde av arrendet.
- **Kommun/samhälle** – summerade lokala intäkter och en schabloniserad post för
  samhällsnytta (undviken CO₂).
- **Andelsägare** (utkast) – en förening köper parken; insats, pris på andelsel,
  medlemmens avkastning och marknadsdelens utfall första året. Förvalt utan
  andelsägare.
- **Närboende** – vindkraftsersättning enligt avstånd till verk, med
  rimlighetskontroll mot lagens riktmärken (~38 000 kr/år i SE4, ~19 000 kr/år i
  SE1).

## Källor

- Regeringen (2026) *Proposition 2025/26:239 Vindkraft i kommuner.*
  [riksdagen.se](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/proposition/vindkraft-i-kommuner_hd03239/)
- Sveriges riksdag (2026) *Vindkraft i kommuner. Betänkande 2025/26:NU20.*
  [riksdagen.se](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/betankande/vindkraft-i-kommuner_hd01nu20/)
- Energimyndigheten (2024) *Kostnaden för att bygga vindkraft fortsätter att öka.*
  [energimyndigheten.se](https://www.energimyndigheten.se/nyhetsarkiv/2024/kostnaden-for-att-bygga-vindkraft-fortsatter-att-oka/)
- Energimyndigheten (2026) *Vindkraft.*
  [energimyndigheten.se](https://www.energimyndigheten.se/fornybart/vindkraft/)

## Teknik

Enbart HTML, CSS och JavaScript (vanilla, ES2020-nivå). Chart.js via CDN.
Inget byggsteg och inga övriga beroenden.
