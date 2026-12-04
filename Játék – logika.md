# Játék — jutalmazási logika

**Munkanév:** játék
**Cél:** az ügyfelek jutalmazása minden elért mérföldkő után, Strava-szerűen: bármilyen kis előrelépés is jelvényt ér.
**Egyeztetve:** Marcival, 2026.12.04.
**Állapot:** a logika lezárva, a UI még nem készült el.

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
| 90% | nagyon jó | +6 |
| 91–100% | **king** | +10 |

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
- **Tökéletes hét:** a hét mind a 7 napján volt tünet nélküli edzés, és mind a 7 nap legalább 80% a nem hajolás.
- **Szintlépés:** minden új tornaszint.
- **Rekordok:** új egyéni csúcs a 6.2 pont rekord-kategóriáiban.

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

**Rekordonként külön lista**, és ezeken minden résztvevő szerepel:
- leghosszabb edzés-sorozat (nap);
- legjobb heti pontszám;
- legtöbb tünet nélküli edzés egy napon;
- leghosszabb king-sorozat (nap);
- összes gyűjtött pont.

A pontok csak a dicsőséget szolgálják, semmire nem válthatók be.

## 7. Megjelenés

### 7.1 Ügyfél (ÜF)

- Az **eredményeim** oldal része lesz (nem külön menüpont):
  - pontok: a heti pontszám és az összes pont;
  - jelvénytár: a megszerzett jelvények színesen, a következő elérhetők halványan, haladásjelzővel (pl. „sorozat: 5/7 nap”);
  - verseny: csatlakozás és álnév, heti dobogó a saját helyezéssel, örök ranglisták.
- **Új jelvény:**
  - a checklist mentése után a képernyő közepén ugrik fel, **1 mp** után összezsugorodva „berepül” az eredményeim menüpontba;
  - a menüponton egy kis jelzőpötty marad, amíg az ügyfél meg nem nézi;
  - ha egyszerre több jelvény jön, egymás után jelennek meg.

### 7.2 GYT

- **Nem kap értesítést.**
- Rálát az ügyfele mérföldköveire (jelvények és pontok) az ügyfélhez kötött oldalain.

## 8. Még nyitott

- A jelvények vizuális stílusa és a pontszámok végleges hangolása (UI-tervezéskor).
- A GYT-nézet pontos helye (dokumentáció vagy eredmények oldal) — UI-tervezéskor.
