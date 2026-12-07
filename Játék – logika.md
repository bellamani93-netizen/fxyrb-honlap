# Játék — jutalmazási logika

**Munkanév:** játék
**Cél:** az ügyfelek jutalmazása minden elért mérföldkő után, Strava-szerűen: bármilyen kis előrelépés is jelvényt ér.
**Egyeztetve:** Marcival, 2026.12.04.
**Állapot:** a logika és a UI-terv lezárva; a prototípusban elkészült (2026.12.04.). Átdolgozva a 12 szintes program ívéhez (2026.12.07.): hero → king → legend, szintlépési üzenetek, idővonal.

A pontértékek kiinduló javaslatok, de az arányaik (melyik ér többet) egyeztetett döntések. A tényleges számok a kipróbálás után hangolhatók.

---

## 0. A program íve (2026.12.07.)

**Cél (Marci):** „végig a 12 szinten keresztül, vagyis a 10 hét együttműködés és a 14 hét utánkövetés alatt végig motiváltan tartsuk.”

- **12 szint, szintenként 2 hét, összesen 24 hét.** Az 1–6. szint az együttműködés (konzultációkkal), a 7. szinttől az utánkövetés (önállóan). A 6. szintet a gyógytornász a 6. alkalmon még személyesen tanítja be, ezért az idővonalon az együttműködéshez tartozik (Marci, 2026.12.07.: „Az utánkövetés a 7. szinttől indul, hiszen a 6. alkalmon még személyesen betanítja a gyt a 6. szintet.”).
- A program **mindenkinél 12 szint** (Marci, 2026.12.07.: „fix 12” és „mindenkinél 12 szint az együttműködés. a 13. az csak extra.”).
  - Ha az ügyfél tornaszint-sorrendje 13 szintes, a 13. szint **extra**.
  - Az idővonalon nem jelenik meg (Marci, 2026.12.07.: „az idővonalon sem kell a 13. szint”). A szintlépésnek saját üzenete van („Ez már ráadás!…”), a jelvénye „13. szint (extra)”.
  - A „program teljesítve” a 12. szinthez kötött; a legend-lépcsők is a 12 programszintet számolják.
  - A rövidebb (pl. térdfájdalom miatti) sorrend pótlása meg van oldva (Marci, 2026.12.07.). A játék logikája szempontjából mindenki 12 szinten megy végig.
- A legnagyobb lemorzsolódási veszély az önálló folytatástól (7. szint) van, ezért a jutalmak a vége felé erősödnek:
  - a szintlépés pontja a szint számával nő;
  - a legend szint minden szinten újra megszerezhető;
  - a sorozat csúcsa a teljes program;
  - a program végén záró jelvény és üzenet jár.
- **Szintlépés:** minden szintlépéskor saját gratuláló üzenet (tervezet: `src/data/szintUzenetek.ts`, Marci javítja), alatta a most lezárt szint számokban: edzésnapok, tünet nélküli edzések, átlagos nem hajolás, pont.
  - **Az üzenet a lezárt szinthez tartozik** (Marci, 2026.12.07.: „az adott szint gratuláló üzenete mindig a szint végén jelenik meg”). Az N. üzenet az N. szint végén, a következő szintre lépéskor jelenik meg.
  - Kiemelt üzenetek:
    - az 5. szint végén: a következő szintet még a gyógytornász tanítja be személyesen, most kérdezzen;
    - a 6. szint végén: túl van az első önálló szintjén; segítséget az „utánkövetés” menüben kérhet, a csoportos konzultáción válaszolunk;
    - a 12. szint vége egyben a program vége, ott a záróüzenet a gratuláció.
  - Az extra 13. szintre lépéskor („Ez már ráadás!…”) csak annál jár üzenet, akinek 13 szintes a sorrendje.
- **Idővonal:** az eredményeim oldalon külön fül, ahol a program végig követhető (ld. 7.1).

## 1. Alapelv: két külön pálya

| | **Tünet-pálya** | **Teljesítmény-pálya** |
|---|---|---|
| Mit jutalmaz | a tünetek javulását | a szorgalmat (torna, nem hajolás, kitöltés) |
| Forma | csak jelvény és ünneplés | pontok és jelvények |
| Verseny | nincs, ez személyes | van (heti verseny, örök ranglista) |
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
| 91–100% **és** aznap legalább 1 tünet nélküli edzés | **hero** | +10 |
| 96–100% **és** aznap legalább 3 tünet nélküli edzés | **king** | +15 (2026.12.07.; korábban +20) |

**Fokozatok érték szerint növekvő sorrendben: hero → king → legend** (2026.12.07., Marci; a korábbi hero és king definíció megcserélve).
- A hero és a king **napi** fokozat. Mindkettőbe csak a tünet nélküli edzés számít.
- A king nap egyben hero nap is, és a hero-sorozatba is beleszámít, de pontot csak egyszer kap: +15.
- A **legend** egy teljes **szintre** szól (ld. 4.4 és 5.1).

### 4.3 Kitöltés

A checklist kitöltése +2 pontot ér.

### 4.4 Bónuszok

- **A bónusz csak az összes pontba számít, a heti pontba nem** (2026.12.07. pontozás-hangolás, hogy a nagy bónuszok ne döntsék el a heti versenyt). Így a legjobb heti pontszám rekordjába sem számít. A „pontjaid a héten” listán a bónusz külön látszik („az összes pontba”), a nap végösszege bónusz nélkül értendő.
- **Sorozat-mérföldkő** (3 / 7 / 14 / 21 / 30 / 60 / 90 / 120 / 168 nap; a 168 = a teljes program): jelvény és egyszeri bónuszpont: 10 / 20 / 30 / 40 / 50 / 60 / 70 / 80 / 100 (2026.12.07.; korábban a napok kétszerese).
- **Szintlépés** (2 hetente): jelvény, gratuláló üzenet és **a szint számával növekvő** bónuszpont, 25 + 5 × szint. Így a 2. szint 35, a 3. szint 40 … a 12. szint 85 pontot ér (2026.12.07.; korábban 40 + 10 × szint).
- **Legend szint:** +100 pont, mindig több, mint egy szintlépés.

### 4.5 Negatív pont

**Lehet mínusz**, mind a napi, mind a heti pontszám. Ez azt jelzi, hogy nem stagnálunk, hanem romlunk, ezért alsó határ nincs.

## 5. Jelvények

### 5.1 Teljesítmény-jelvények

- **Edzés:** első edzés; „2 edzés/nap” (egy nap 2-szer tünet nélkül); „3 edzés/nap” (egy nap 3-szor tünet nélkül). Leírásuk (Marci, 2026.12.07.): „Egy nap 2-szer / 3-szor tornáztál, végig korrekt kivitelezéssel.”
- **Sorozat:** 3 / 7 / 14 / 21 / 30 / 60 / 90 / 120 / 168 nap; a 168 napos „a teljes program minden napján” koronás.
- **Hero:** első hero napod; 7 hero nap egymás után.
- **King:** első king napod; 7 king nap egymás után.
- **Legend szint** (2026.12.07.):
  - **Feltétel:** egy teljes szint (a szint első 14 napja) minden napja legalább hero nap.
  - Kitöltetlen nap nem számít hero napnak. Ha az ügyfél 14 nap előtt lép tovább, az a szint nem lehet legend.
  - Szintenként egyszer szerezhető: első legend szint, 2, 3 … legend szint. Az utolsó lépcső („minden szint legend”) koronás.
  - Az aktuális szint legend-esélye az idővonalon látszik.
- **Program teljesítve** (koronás): az utolsó szint 14. napja is ki van töltve. Záróüzenet jár hozzá a program összesítésével.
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
- **Keljfeljancsi** (2026.12.07., Marci): ha a tünetek következetesen romlottak, majd visszajavultak a romlás előtti szintre. Annyi keljfeljancsi jár, ahányszor ez megismétlődik; mindegyik külön jelvény („1. keljfeljancsi”, „2. keljfeljancsi”…). Előre nincs a listában, csak megszerzés után kerül be.
  - **Romlás előtti szint:** a romlás előtti 3 kitöltött nap átlaga, külön az intenzitásra és az időtartamra.
  - **Romlás:** legalább 3 egymást követő kitöltött nap, amikor az intenzitás és/vagy az időtartam e szint fölött van (akár tovább nő, akár ott marad). A kitöltetlen napokat átugorjuk.
  - **Visszajavulás:** az első nap, amikor az intenzitás és az időtartam is legfeljebb a romlás előtti szinten van. A jelvény ezen a napon jár. Amíg a romlás tart, nincs jelvény.
  - **Leírás** (kattintásra; Marci szövege): „Keljfeljancsi-díj: sikerült kimászni egy gödörből tünetromlás után. Ez is a játék része!” Mivel nem tegező, a GYT-nézetben is látszik (a többi jelvénynél a GYT csak a dátumot látja).
  - **Ikon:** a talajon álló figura (kerek test, fej hegyes sapkával) 30 fokban jobbra dől, fölötte balra mutató ív jelzi, amerre fel fog állni.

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
- leghosszabb hero-sorozat (nap);
- leghosszabb king-sorozat (nap);
- összes gyűjtött pont.

A pontok csak a dicsőséget szolgálják, semmire nem válthatók be.

## 7. Megjelenés

### 7.0 Jelvény

- **Címerpajzs alakú** (Marci döntése): klasszikus pajzs, egyenes tetővel és csúcsos aljjal. A csúcsjelvények („tünetem elmúlt”, 168 napos sorozat, „minden szint legend”, „program teljesítve”) **koronás, bástyás tetejű** pajzsot kapnak.
- A pajzson felül az ikon (a jelvény fajtája), alatta a lépcső (pl. „7”, „king”, „−50%”).
- **Térhatás: csiszolt piramis** (Marci döntése, 2026.12.07.): a megszerzett pajzs lapokra csiszolt. A peremen keskeny ferde keret fut (felül és bal oldalt világos, jobb oldalt sötét), a belső mező pedig három lapból álló alacsony piramis, a csúcsa a pajzs közepén. Fény balról felülről jön.
- **Bevésett ikon és felirat:** az ikon és a lépcső egy „vájat”, egyetlen rajzolatként. A mélységet egy SVG-szűrő adja. A fény balról felülről jön, ezért a vájat bal felső belső peremén árnyék látszik, csak a rajzolaton belül. A jobb alsó külső peremén világos élfény látszik, csak a rajzolaton kívül. Ettől olyan, mintha bevésték volna.
- **Színek** (minden lap a pajzs saját színének árnyalata):
  - teljesítmény: lime pajzs, sötét olívzöld bevésés;
  - tünet: világos módban teal pajzs, fehér bevésés (mint korábban a fehér ikon); sötét módban menta pajzs, sötétzöld bevésés;
  - még meg nem szerzett: szaggatott körvonal, halvány ikon, lapok és bevésés nélkül.
- **Ikonok:** ideiglenes, a projekt vonalas ikonjaihoz igazodó rajzok (láng, csillag = hero, korona = king, gyémánt = legend, serleg, levél, súlyzó, lépcső, naptár, lefelé mutató nyíl, villám, óra). Később lecserélhetők.

### 7.1 Ügyfél (ÜF)

- Az **eredményeim** oldalon **négy fül** van: **állapotfelmérő** (a korábbi eredménylap, változatlanul), **jelvényeim**, **idővonal** (2026.12.07.) és **verseny**.
  - **jelvényeim:**
    - fent a heti pont, az összes pont és a futó sorozat;
    - a jelvénytár két kártyán (teljesítmény, tünetek), a megszerzettek színesen, dátummal, a többi haladásjelzővel (pl. „6/7”, „55%/75%”);
    - a kártyákon belül kategóriasorok (2026.12.07., Marci: „kategóriánként sorokba rakni”): teljesítmény: edzés, sorozatok (a tökéletes héttel), hero és king, legend szint, szintek és a cél; tünetek: intenzitás (az első javulással), időtartam, tünetmentes napok, keljfeljancsi (csak ha már van; a számláló itt „2×”). Soronként balra a sor neve és a megszerzettek száma, jobbra a jelvények;
    - egy kategória = egy sor, telefonon is (2026.12.07., Marci): a sor nem törik, oldalra görgethető (telefonon húzással, egérrel a széleken nyilakkal), a szélek elhalványulnak, ha arra még van jelvény; induláskor a sor úgy áll, hogy a következő megszerezhető jelvény látsszon;
    - a jelvények alatt csak rövid felirat (pl. „7 nap”, „2/24”, „hero”, „king”, „2. legend”, „legend × 12”, „1. tünetmentes”, „keljfeljancsi”, „−25%”; Marci javítása, 2026.12.07.), a lépcső következő tagjánál vékony haladássáv; a teljes cím, a leírás, a dátum vagy a haladás száma („jelenleg 6/7”) és az „új!” kattintásra, a sor alatt jelenik meg. A kiválasztott jelvény 20%-kal megnő, a csempéje és a leírás-doboz egy színű, fülként kapcsolódnak (a jelvény nem jelenik meg még egyszer a dobozban). Egérrel ráhúzva a jelvény kicsit világosabb;
    - alul a heti pontok naponta, tételesen (kitöltés, edzés, nem hajolás, bónusz), mellette a rekordok.
  - **verseny:** csatlakozás álnévvel (3–20 karakter, foglalt álnév nem választható), „heti verseny” dobogóval és a saját helyezéssel („hétfőnként újraindul”, 2026.12.07., Marci; a dobogón serleg: arany az 1., ezüst a 2., bronz a 3. helyen), örök ranglisták a rekordokra. Az örök ranglistán minden kategória külön dobozban van, a dobozon a kategória jelvényével (2026.12.04., Marci). Mindegyik az első 5 nevet mutatja; ha az ügyfél nincs köztük, alattuk egy külön sorban a saját értéke és helyezése. A többi név nem látszik, nincs görgetés. Az álnév módosítható, a versenyből ki lehet lépni.
  - **idővonal** (2026.12.07., Marci: „legyen egy idővonal, ahol követni is tudja”):
    - **Fent:** külön csempékben hányadik szint és hét a programból, valamint a legend szintek száma. Alattuk, vonallal elválasztva, „a program haladása” százalékkal és a haladássáv, jelöléssel az együttműködés végénél; a sáv alatt a két szakasz neve (Marci, 2026.12.07.: a számok korábban úgy hatottak, mintha a sáv skálájának feliratai lennének).
    - **Alatta két szakasz:** együttműködés (1–6. szint) és utánkövetés (7–12. szint), a végén a cél. A 13. (extra) szint nem jelenik meg.
    - **Lezárt szint:** pipa, dátumok, edzésnapok, tünet nélküli edzések, átlagos nem hajolás, pont, jelvények és a legend-jelölés.
    - **Aktuális szint:** „most itt tartasz”, a szint napjai haladássávval, edzésnap, pont és a legend-esély (pl. „legend esély: 5/14 hero nap”), de csak amíg még elérhető. Ha már nem lehet meg, nem írjuk ki (Marci, 2026.12.07.).
    - **Jövőbeli szint:** csak a várható időpont, a gyakorlatot nem árulja el előre.
    - A gratuláló üzenetek csak a szintlépéskor és a program végén jelennek meg, az idővonalon utólag nem (Marci, 2026.12.07.: „túl sok az infó”).
  - A **rekordokért nincs külön jelvény**: a rekordok a jelvényeim fülön és az örök ranglistán látszanak, így nem ugrik fel minden új csúcsnál újabb jelvény.
- **Új jelvény:**
  - a checklist mentése után a képernyő közepén ugrik fel, erősen elsötétített háttér előtt, és **addig marad, amíg az ügyfél rá vagy mellé nem kattint** (Enter / szóköz / Esc is jó); utána összezsugorodva „berepül” az eredményeim menüpontba (2026.12.04., Marci: az eredeti 1 mp-es automatikus továbblépés helyett);
  - a menüponton egy kis jelzőpötty marad, amíg az ügyfél meg nem nézi;
  - ha egy mentéssel több jelvény jön, **egyszerre, egymás mellett** jelennek meg (2026.12.04., Marci): a legértékesebb középen, kicsit nagyobban, a többi értékesség szerint csökkenő sorrendben, felváltva jobbra-balra. Ilyenkor csak a címek látszanak, a leírás a jelvényeim fülön olvasható. Mind együtt repülnek a menübe.
  - Értékesség: koronás jelvény > teljesítmény-jelvény > tünet-jelvény. Egy csoporton belül a nehezebben elérhető kerül előbbre, például:
    - legend > king > hero > 7 napos sorozat > 3× egy nap > 2× egy nap;
    - tünetmentes 14 nap > intenzitás −50% > 1. tünetmentes nap.
  - **Szintlépésnél** a jelvény alatt a gratuláló üzenet és a lezárt szint összegzése jelenik meg; **a program végén** a záróüzenet és a teljes program összegzése.

- Telefonon, ahol az oldalmenü rejtve van, az új jelvény a menü-gombba repül, és azon marad a pötty.

### 7.2 GYT

- **Nem kap értesítést.**
- A GYT → **checklist** oldalon, a checklist alatt látja az ügyfele pontjait és jelvényeit, csak olvashatóan, verseny nélkül.

## 8. Még nyitott

- A szintlépési üzenetek szövege (tervezet, Marci javítja: `src/data/szintUzenetek.ts`).
- A pontszámok végleges hangolása a kipróbálás után (első hangolás: 2026.12.07.).
- Végleges jelvény-ikonok (ha Marci sajátot ad).
