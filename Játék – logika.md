# Játék — jutalmazási logika

**Munkanév:** játék
**Cél:** az ügyfelek jutalmazása minden elért mérföldkő után, Strava-szerűen: bármilyen kis előrelépés is jelvényt ér.
**Egyeztetve:** Marcival, 2026.12.04.
**Állapot:** a logika és a UI-terv lezárva; a prototípusban elkészült (2026.12.04.).

A pontértékek kiinduló javaslatok, de az arányaik (melyik ér többet) egyeztetett döntések. A tényleges számok a kipróbálás után hangolhatók.

---

## 1. Alapelv: két külön pálya

| | **Tünet-pálya** | **Teljesítmény-pálya** |
|---|---|---|
| Mit jutalmaz | a tünetek javulását | a szorgalmat (torna, nem hajolás, kitöltés) |
| Forma | csak jelvény és ünneplés | pontok és jelvények |
| Verseny | nincs, ez személyes | van (heti pontszám, örök ranglista) |
| Ha a tünet visszajön | a megszerzett jelvény megmarad | – |

Ami nem a tünetekről szól, hanem csak a teljesítményről, az pontot ér. A tünetek javulásáért pont nem jár, így senki sem nyer azzal, ha szépíti a bevallását.

## 2. Adatforrás

Minden a napi checklist-bejegyzésből jön (`ChecklistEntry`):
- `workouts`: az aznapi edzések, mindegyikhez a torna közbeni tünet-válasz (nem / húzódás / görcs / fájdalom / nyilallás / izomláz / más);
- `symptomIntensity`, `symptomDurationHours`: a tünet intenzitása és időtartama;
- `loadOptimization`: a „nem hajolás” százaléka (0–100, 1%-os lépésben);
- a tornaszint és annak léptetése (a GYT lépteti).

**Kiindulópont** a tünet-pályán: az **első checklistben rögzített nap** értéke.

## 3. Fogalmak

- **Tünetes edzés:** olyan edzés, amelynek tünet-válasza nem „nem”. **Az izomláz is tünet**, ugyanúgy számít, mint a többi.
- **Tünetmentes nap:** az intenzitás 0 **és** az időtartam „nincs”.
- **Edzésnap:** olyan nap, amelyen legalább egy edzés volt, tünetestől függetlenül.
- **Sorozat (streak):** egymást követő edzésnapok száma. **Pihenőnap nincs**, mert a gyakorlatok alacsony intenzitásúak és jólesők, a cél a napi torna. Egy kimaradt nap lenullázza a sorozatot, de a leghosszabb sorozat rekordként megmarad.
- **Hét:** hétfőtől vasárnapig.

## 4. Teljesítménypontok (naponta, a checklist mentésekor)

### 4.1 Edzés

A több torna csak akkor jó, ha nincs közben tünet. Tünet nélkül minél több, annál jobb; tünettel minél több, annál rosszabb.

| Aznapi edzés | Pont |
|---|---|
| tünet nélkül, első | +10 |
| tünet nélkül, minden további | +6 |
| tünetes (mindegyik) | −6 |

### 4.2 Nem hajolás

A cél, hogy minél közelebb legyen a 100%-hoz.

| Érték | Minősítés | Pont |
|---|---|---|
| 50% alatt | kifejezetten rossz | −3 |
| 50–69% | rossz | 0 |
| 70–79% | közepes | +2 |
| 80–89% | jó | +4 |
| 90%, vagy 90% fölött, ha aznap nem volt tünet nélküli edzés | nagyon jó | +6 |
| 91–100% **és** aznap legalább 1 tünet nélküli edzés | **king** | +10 |
| 96–100% **és** aznap legalább 3 tünet nélküli edzés | **hero** | +20 |

King és hero nap (2026.12.04., Marci): a king naphoz aznap legalább 1 edzés kell, a hero naphoz legalább 3; mindkettőbe csak a tünet nélküli edzés számít. A hero nap egyben king nap is (a king-sorozatba is beleszámít), de pontot csak egyszer kap: +20.

### 4.3 Kitöltés

A checklist kitöltése +2 pontot ér.

### 4.4 Bónuszok

- **Sorozat-mérföldkő** (3 / 7 / 14 / 21 / 30 / 60 / 90 / 180 / 365 nap): jelvény és egyszeri bónuszpont, amely a sorozat hosszával nő.
- **Szintlépés** (a GYT léptet): jelvény és bónuszpont.

### 4.5 Negatív pont

**Lehet mínusz**, mind a napi, mind a heti pontszám. Ez azt jelzi, hogy nem stagnálunk, hanem romlunk, ezért alsó határ nincs.

## 5. Jelvények

### 5.1 Teljesítmény-jelvények

- **Edzés:** első edzés; első nap 2× tünet nélkül; első nap 3× tünet nélkül.
- **Sorozat:** 3 / 7 / 14 / 21 / 30 / 60 / 90 / 180 / 365 nap.
- **King:** első king nap; 7 king nap egymás után.
- **Hero:** első hero nap; 7 hero nap egymás után.
- **Tökéletes hét:** a hét mind a 7 napján volt tünet nélküli edzés, és mind a 7 nap legalább 80% a nem hajolás.
- **Szintlépés:** minden új tornaszint.
- **Rekordok:** a 6.2 pont rekord-kategóriái; nem jelvényként, hanem a jelvényeim fülön és az örök ranglistán jelennek meg (ld. 7.1).

### 5.2 Tünet-jelvények (pont nélkül, a versenyből kimaradnak)

A javulást mindig az utolsó 7 nap átlagával mérjük az első checklist-naphoz képest, így egyetlen jó nap még nem ad jelvényt.
- **Első javulás:** a heti átlagintenzitás először alacsonyabb a kiindulónál.
- **Intenzitás −25% / −50% / −75%.**
- **Időtartam −25% / −50% / −75%.**
- **Első tünetmentes nap**, már ezt is ünnepeljük („1. tünetmentes napod!”).
- **Tünetmentes sorozat:** 3 / 7 / 14 tünetmentes nap egymás után, a „tünetem elmúlt” előtti lépcsők.
- **„Tünetem elmúlt”:** **30** tünetmentes nap egymás után.
- **Tartósan tünetmentes:** 60 / 90 tünetmentes nap egymás után.

## 6. Verseny

- **Önkéntes.** Aki csatlakozik, saját álnevet hoz létre. Aki nem csatlakozik, az a listákon sem szerepel.
- Tünetadat soha nem jelenik meg, csak teljesítmény.

### 6.1 Heti pontszám

- Hétfőnként nullázódik.
- **Az első 3 látszik** (dobogó). A saját pontszámát és helyezését mindenki látja.

### 6.2 Örök ranglista

**Rekordonként külön lista**. A rangsorban minden résztvevő benne van, de csak az első 5 név látszik, és mindenki látja a saját helyezését (ld. 7.1):
- leghosszabb edzés-sorozat (nap);
- legjobb heti pontszám;
- legtöbb tünet nélküli edzés egy napon;
- leghosszabb king-sorozat (nap);
- leghosszabb hero-sorozat (nap);
- összes gyűjtött pont.

A pontok csak a dicsőséget szolgálják, semmire nem válthatók be.

## 7. Megjelenés

### 7.0 Jelvény

- **Címerpajzs alakú** (Marci döntése): klasszikus pajzs, egyenes tetővel és csúcsos aljjal. A csúcsjelvények (365 napos sorozat, „tünetem elmúlt”) **koronás, bástyás tetejű** pajzsot kapnak.
- A pajzson felül az ikon (a jelvény fajtája), alatta a lépcső (pl. „7”, „king”, „−50%”).
- **Színek:**
  - teljesítmény: lime pajzs navy ikonnal;
  - tünet: türkiz pajzs (világos módban teal és fehér, sötétben menta és navy);
  - még meg nem szerzett: szaggatott körvonal, halvány ikon.
- **Ikonok:** ideiglenes, a projekt vonalas ikonjaihoz igazodó rajzok (láng, korona, levél, súlyzó, lépcső, naptár, lefelé mutató nyíl, villám, óra). Később lecserélhetők.

### 7.1 Ügyfél (ÜF)

- Az **eredményeim** oldalon **három fül** van: **állapotfelmérő** (a korábbi eredménylap, változatlanul), **jelvényeim** és **verseny**.
  - **jelvényeim:**
    - fent a heti pont, az összes pont és a futó sorozat;
    - a jelvénytár két kártyán (teljesítmény, tünetek), a megszerzettek színesen, dátummal, a többi haladásjelzővel (pl. „6/7”, „55%/75%”);
    - lépcsős sorozatból alapból csak a megszerzettek és a következő látszik, a többi a „további jelvények mutatása” gombbal nyitható ki;
    - egy jelvényre kattintva megjelenik a leírása;
    - alul a heti pontok naponta, tételesen (kitöltés, edzés, nem hajolás, bónusz), mellette a rekordok.
  - **verseny:** csatlakozás álnévvel (3–20 karakter, foglalt álnév nem választható), heti dobogó a saját helyezéssel, örök ranglisták a rekordokra. Az örök ranglistán minden kategória külön dobozban van, a dobozon a kategória jelvényével (2026.12.04., Marci). Mindegyik az első 5 nevet mutatja; ha az ügyfél nincs köztük, alattuk egy külön sorban a saját értéke és helyezése. A többi név nem látszik, nincs görgetés. Az álnév módosítható, a versenyből ki lehet lépni.
  - A **rekordokért nincs külön jelvény**: a rekordok a jelvényeim fülön és az örök ranglistán látszanak, így nem ugrik fel minden új csúcsnál újabb jelvény.
- **Új jelvény:**
  - a checklist mentése után a képernyő közepén ugrik fel, erősen elsötétített háttér előtt, és **addig marad, amíg az ügyfél rá vagy mellé nem kattint** (Enter / szóköz / Esc is jó); utána összezsugorodva „berepül” az eredményeim menüpontba (2026.12.04., Marci: az eredeti 1 mp-es automatikus továbblépés helyett);
  - a menüponton egy kis jelzőpötty marad, amíg az ügyfél meg nem nézi;
  - ha egy mentéssel több jelvény jön, **egyszerre, egymás mellett** jelennek meg (2026.12.04., Marci): a legértékesebb középen, kicsit nagyobban, a többi értékesség szerint csökkenő sorrendben, felváltva jobbra-balra. Ilyenkor csak a címek látszanak, a leírás a jelvényeim fülön olvasható. Mind együtt repülnek a menübe.
  - Értékesség: koronás jelvény > teljesítmény-jelvény > tünet-jelvény; egy csoporton belül a nehezebben elérhető előbb (pl. hero > king > 7 napos sorozat > 3× egy nap > 2× egy nap; tünetmentes 14 nap > intenzitás −50% > 1. tünetmentes nap).

- Telefonon, ahol az oldalmenü rejtve van, az új jelvény a menü-gombba repül, és azon marad a pötty.

### 7.2 GYT

- **Nem kap értesítést.**
- A GYT → **checklist** oldalon, a checklist alatt látja az ügyfele pontjait és jelvényeit, csak olvashatóan, verseny nélkül.

## 8. Még nyitott

- A pontszámok végleges hangolása a kipróbálás után.
- Végleges jelvény-ikonok (ha Marci sajátot ad).
