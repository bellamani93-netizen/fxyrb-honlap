# Fejlesztési napló

Ez a fájl a projekt fejlesztése során hozott döntéseket és mérföldköveket rögzíti időrendben. Cél: bármikor visszakövethető legyen, mi miért történt.

## 2026.08.25. — projekt alapszabályok, technikai alapok, Főoldal

**Alapszabályok (Marci rögzítette):**
1. Csak akkor kezdünk munkába, ha minden részlet tiszta — nyitott kérdéseknél előbb egyeztetünk.
2. Ez egy UI terv (kattintható wireframe/prototípus), nincs adatbázis vagy backend — a végeredményt egy programozó fogja implementálni.
3. Tech stack: React + TSX + Bootstrap, minimális egyedi CSS-sel kiegészítve. Git verziókezelés, commit minden érdemi változás után. A fejlesztés lépéseit és fontos részleteket .md fájlokban dokumentáljuk. A stílus mindig a rögzített Design jegyzet-et követi.

**Bemeneti dokumentumok rögzítve:** `Projket specifikáció.md` (eredeti követelmény-lista), `Design jegyzet.md` (design rendszer), `Design elemek/` (17 SVG ikon, korábbi látványtervek, PDF-minta).

**Tisztázó kérdések és válaszok:**
- **UI terv sorrendje (fázisok):** 1) Főoldal + aloldalak (blog, mini-kurzus, időpontfoglalás) → 2) Bejelentkezés/Regisztráció → 3) Egyedi videókiosztás + online tananyag → 4) Felvételi kérdőív + eredménylap → 5) Checklist → 6) GYT dokumentáció → 7) Gamification.
- **Body-chart (fájdalom-jelölő testábra):** a `Design elemek/felvételi lap...` képekben lévő kidolgozott elöl-hátul látványterv a végleges referencia (nem újratervezés), a jelenlegi lime/teal/navy palettához igazítva — lásd Design jegyzet 5. és új megjegyzés.
- **Korábbi narancssárga mockupok** (`webalkalmazás phone látvány.png`): csak a szerkezet/folyamat vehető át referenciaként, színben mindig a lezárt paletta követendő — lásd Design jegyzet 8. pont.

**Technikai alapok:**
- Node.js (v26) és Homebrew telepítve a gépre (korábban hiányoztak).
- Vite + React + TypeScript scaffold a projekt gyökerében (`npm create vite -- --template react-ts`), kiegészítve `bootstrap` és `react-router-dom` csomagokkal.
- `src/styles/theme.css`: CSS-változók (színek, tipográfia, radius, árnyék) a Design jegyzet 2–4. pontja alapján, `html[data-theme="dark"]` felülírással.
- `src/styles/components.css`: újrafelhasználható komponens-osztályok (gombok, kártya, badge, eyebrow, folyamat-lépések, modul-lista, lezárt-kártya, testimonial, videó-kártya, hírlevél-panel, fejléc/lábléc) a Design jegyzet 5. pontja alapján.
- Google Fonts betöltve (Poppins 700 címsorokhoz, Montserrat 400/500/700 törzsszöveghez).
- A 17 ikon átmásolva `public/icons/`-ba, fájlnevek ékezet nélkülre alakítva, `stroke`/`fill` `currentColor`-ra cserélve a témaváltás miatt.
- `.claude/launch.json` létrehozva a helyi dev szerver indításához (`npm run dev`, port 5173).

**Elkészült: Főoldal + aloldalak (1. fázis, UI terv szinten)**
- `Header` (logó + chevron márkajel, navigáció, sötét/világos váltó `localStorage`-mentéssel, mobil hamburger-menü), `Footer`, közös `Layout`.
- Oldalak: Főoldal (hero, kinek/miben/hogyan segítünk, folyamat-lépések, visszajelzések, hírlevél-panel), Blog (poszt-kártyák), Mini-kurzus (4 videó + zárolt CTA az időpontfoglalóhoz), Időpontfoglalás (leírás, visszajelzések, Calendly-beágyazás helye).
- Böngészőben tesztelve: világos/sötét mód, asztali és mobil (375px) nézet, navigáció.
- **Javított hiba:** a mobil hamburger-menü kezdetben a fejléc sorába szorult be (Bootstrap `w-100`/`w-lg-auto` utility-ütközés miatt); egyedi `.site-nav` CSS-szabállyal javítva, most teljes szélességű, legördülő menüként jelenik meg.

## 2026.08.25. — Design korrekció: valódi márka-grafikák beépítése

Marci feltöltötte a `Design elemek` mappába a végleges hero-fotót (`kép.png`), az aláírás-grafikát (`signo_blue.png`) és a logót (`original logo.png`), majd korrekciókat kért ezek beépítésére.

**Tisztázó kérdés és válasz:**
- A logó "FIX YOUR BACK" felirata törtfehér színnel készült (pixel-szintű ellenőrzéssel igazolva: pontosan a `#F8F9FA` márkaszín), ezért csak sötét háttéren olvasható — világos módú fejlécben láthatatlan lenne. Marci döntése: **készüljön egy második, navy-színű változat** (a törtfehér és fekete elemek `#1A2634`-re cserélve, a mint elemek változatlanul), és világos módban azt használjuk. A navy változatot Python/Pillow-val generáltam pixel-alapú színcserével (`Design elemek/logo_light_navy.png` → `public/images/logo-light-bg.png`).

**Elvégzett változtatások:**
- Hero szekció: a placeholder kártya helyett a valódi (átlátszó hátterű) portré-fotó, jobb alsó sarkában félig lelógó aláírás-grafikával, enyhe drop-shadow-val. Sötét módban az aláírás `invert(1)` szűrőt kap a láthatóság miatt.
- Logó: két változat (`logo-light-bg.png` navy szöveggel, `logo-dark-bg.png` az eredeti törtfehér szöveggel), CSS-sel automatikusan váltva `data-theme` szerint a fejlécben; a lábléc (mindig navy háttér) csak a sötét-hátterű változatot használja.
- Új `Chevron` komponens (`src/components/Chevron.tsx`): SVG-alapú kettős chevron, magassága mindig `1em` (pontosan a mellette lévő szöveg magasságával egyezik), `direction` prop-pal (left/right/down). Felváltja a korábbi "«" szöveges karaktert minden eyebrow-elemben (Főoldal, Blog, Mini-kurzus, Időpontfoglalás) és a fejléc/lábléc logóiban.
- "Hogyan segítünk" szekció: mindig függőleges elrendezés (`.process-flow--vertical`), a lépések között lefelé mutató chevronnal — korábban ez csak mobilon vált függőlegessé, oldalra mutató nyíllal.
- Lábléc: az eddigi kis "«««" jelzés helyett teljes szélességű, ismétlődő chevron-mintás dísz-csík fut végig az oldal alján (CSS `repeat-x` háttérkép).
- Mód-váltó ikon: emoji (🌙/☀️) helyett egyszerű vonalas (stroke, currentColor) SVG nap/hold-ikon, az ikonkészlet stílusához igazítva.
- A Design jegyzet frissítve az új konvenciókkal (4., 5., 6. pont).

**Javított hiba fejlesztés közben:** a lefelé mutató chevron első nekifutásra felfelé mutatott (rossz forgatási irány, `rotate(90deg)` helyett `rotate(-90deg)` kellett).

## 2026.08.25. — Finomító korrekciók a design-elemekhez

Marci pontosította az előző kört: a logó ikonján belül a fehér elemek is navy-ra váltak (hibásan), a chevron-forma nem a logóéval egyezett, a lábléc-csík helye/formája nem volt jó, és hiányoztak a valódi ügyfél-visszajelzések.

**Elvégzett javítások:**
- **Logó ikon:** a navy-változat generáló szkriptjét pontosítottam — pixel-alapú régió-vizsgálattal (a 100×100 px-es ikon-négyzet határának meghatározásával) igazoltam, hogy az ikonon belül fehér részletek is vannak (pl. a sziluett kézfején, csuklópántján); mostantól **csak az ikonon belüli fekete** cserélődik navy-ra, a fehér marad, a szövegrésznél (ikonon kívül) továbbra is a törtfehér→navy csere történik.
- **Chevron forma:** pixel-pontosan megvizsgáltam a logó "BACK«««" nyilait (oszloponkénti mintavétellel) — kiderült, hogy tömör kitöltésű, éles sarkú, balra mutató nyilak, nem lekerekített vonalas ikonok. A `Chevron` komponenst újraírtam: egyetlen nyíl-egység (`strokeLinecap="butt"`, `strokeLinejoin="miter"`), `double` prop-pal két szorosan egymás mellett álló egységgé bővíthető az eyebrow-khoz; a "hogyan segítünk" nyilai egyetlen (nem dupla) egységet használnak.
- **Chevron pozíció:** minden eyebrow-nál a szöveg került előre, a (dupla) chevron utána — a logó "FIX YOUR BACK ‹‹‹‹" mintáját követve, nem pedig elé.
- **Hero-fotó igazítás:** a hero szekció alsó paddingjét eltávolítottam, a fotó oszlopa `align-self-end`-et kapott — a fotó alja mostantól pixelre pontosan a szín-határhoz illeszkedik, a szöveg oszlop saját `pb-5`-öt kapott a légtérhez.
- **Aláírás:** a drop-shadow helyett egy nagyon enyhe, elmosott radial-gradient "derengés" került alá (`::after` pszeudoelem). Sötét módban `invert(1)` szűrő helyett egy valódi türkiz (`#5FD3BC`) színű PNG-változatot generáltam (`signo_mint.png` → `signature-dark.png`), világos módban az eredeti navy marad (`signature-light.png`) — ugyanaz a data-theme-alapú kép-váltás, mint a logónál.
- **Lábléc-csík:** a nyilas minta a lábléc-blokk aljáról a **tetejére** került (közvetlenül a navy háttér elejére, a tartalom fölé), és az új, logó-hű nyíl-formát használja.
- **Valós visszajelzések:** a Google Térkép "FixYourBack Kft." adatlapján jelenleg **egyetlen valódi értékelés** szerepel (Tóth Barnabás, 5/5, "Hiánypótló!…", 2026.08.23 körül, tulajdonosi válasszal). A korábban kitalált (Anikó/Gábor/Zsófia) placeholder-szövegeket ezzel az egy valós véleménnyel váltottam ki a Főoldalon és az Időpontfoglalás oldalon — nem gyártottam hozzá további kitalált véleményeket, mivel több nem létezik.

## 2026.08.25. — Chevron: kivágott grafika az újrarajzolás helyett

Marci jelezte, hogy az újrarajzolt (stroke-alapú, `strokeLinecap="butt"`) chevron sem egyezik pontosan a logóéval. Mivel már a második hand-crafted SVG-közelítés sem volt elég pontos, a megközelítést megváltoztattam: **nem rajzolom újra a nyilat, hanem magából a logóból vágom ki.**

- Pixel-alapú vizsgálattal megkerestem a chevron-minta egy teljes, tiszta ismétlődési periódusát a logóban (`original logo.png`, x: 303–333, y: 55–102 régió), majd a tartalom alfa-csatornája alapján szorosra vágtam (`Image.getbbox()`) — az eredmény egy 30×41 px-es PNG, ami két példányban egymás mellé rakva varrat nélkül visszaadja a logó eredeti mintáját.
- A `Chevron` komponens mostantól ezt a képet (`public/images/chevron.png`) jeleníti meg `<img>`-ként SVG-rajzolás helyett; irány (`direction="right"`/`"down"`) és dupla mód (`double`) továbbra is CSS-transzformmal és a kép ismétlésével működik.
- A lábléc dísz-csíkja is erre a képre vált (korábban egy kézzel rajzolt SVG-mintát használt háttérképként).
- Ezzel a chevron színe mindig a logó saját mint-színe (nem követi tovább a szöveg `currentColor`-ját) — ez apró eltérés a korábbi tervhez képest, de a forma most garantáltan pixel-pontosan egyezik a logóval, ami Marci kifejezett kérése volt.

**Marci jóváhagyta ezt a nyíl-formát mint véglegeset** ("oké, ez jó nyílforma, mentsd el") — a Design jegyzet 4. pontja LEZÁRVA jelöléssel frissítve, a `public/images/chevron.png` mostantól a hivatalos, minden további fázisban átveendő chevron-grafika.

## 2026.08.25. — Finomítások: aláírás, chevron-magasság, tartalom, kontraszt-hiba

Marci egy hosszabb korrekciós kört küldött: aláírás pozíció/méret/árnyék, chevron-magasság az alcímeknél, lábléc-csík távolsága, a "kinek segítünk" kártyák tartalma, hírlevél-blokk mobil tördelése, és általános sötét módú kontraszt-ellenőrzés.

**A legfontosabb, ezalatt felfedezett hiba: az ikonok feketén jelentek meg sötét módban.**
- Ok: az ikonokat `<img src=".../ikon.svg">`-ként töltöttük be, az SVG-k belseje `fill/stroke: currentColor`-t használt — de egy `<img>`-be töltött SVG **nem** örökli a beágyazó oldal színét (a böngésző elszigetelt erőforrásként kezeli), a `currentColor` a feketére (kezdőérték) esik vissza. Világos módban ez véletlenül majdnem jó volt (navy szöveg ≈ fekete), sötét módban viszont nyilvánvalóan rossz (fekete ikon navy kártyán).
- Pixel-mintavétellel (canvas `getImageData`) igazoltam a hibát, mielőtt javítottam volna.
- **Javítás:** új `src/components/Icon.tsx` komponens — az ikont `mask-image` CSS-tulajdonságként tölti be, a tényleges színt `background-color: currentColor` adja. Ez a technika ténylegesen követi a CSS-kaszkádot. Minden korábbi `<img className="icon-fyb">` használatot lecseréltem erre (Home, Idopontfoglalas, MiniKurzus). A `ThemeToggle` saját, inline `<svg>`-je nem érintett (az sosem `<img>`-ként töltődött be, ott a `currentColor` mindig is helyesen működött).

**Egyéb javítások:**
- **Aláírás:** balrébb (jobbról `1.25rem`, nem `-1rem`) és 10%-kal nagyobb (46,2% / 187px, korábban 42% / 170px). Az elmosott radial-gradient "derengést" lecseréltem valódi `filter: drop-shadow(...)`-ra, ami az aláírás-grafika saját sziluettjéhez tapad — így ténylegesen a kép és az aláírás közé kerül (korábban a derengés lejjebb, a kép szín-határán túl, gyakorlatilag láthatatlanul helyezkedett el). Sötét módban a drop-shadow színe világos (törtfehér, "derengés"), világos módban sötét (navy, hagyományos árnyék).
- **Chevron-magasság:** `1em` → `0.72em` — a teljes sorköz-doboz helyett a tényleges betűmagassággal egyezik az eyebrow-knál.
- **Lábléc-csík távolsága:** a `.site-footer` `padding-top`-ot kapott, hogy a csík ne közvetlenül a szín-határnál kezdődjön.
- **"Kinek segítünk" kártyák:** 1) ikon → `ikon_tanulas`, cím → "ülőmunkát végző férfiaknak"; 2) ikon → `ikon_villanykorte`, cím → "elhúzódó derékfájásra, porckorongsérvre"; 3) ikon → `ikon_torna`, cím → "akik szeretnék végre legyőzni".
- **Hírlevél blokk:** `ikon_munkafuzet` ikon a cím elé, inline (nem flex-wrap) elrendezésben, hogy mobil nézetben az ikon a szöveg mellett maradjon, ne essen külön sorra; a "Derekas Levelekre" `white-space: nowrap`-pal mindig egy sorban marad.
- **Ikonszín, mindenhol:** `.icon-fyb` mostantól mindig `var(--color-primary)` (teal világos / mint sötét módban), nem a szövegszínt örökli — a hírlevél-panel (mindig navy háttér) ikonjai külön szabállyal mindig mint színűek, függetlenül az oldal aktuális témájától.
- **Sötét módú kontraszt-audit:** a `--color-text-muted` (leírások, dátumok, szerepkör-szövegek) a sima `#5E807F` sagegray-jel navy háttéren csak ~3,5:1 kontrasztot adott (WCAG AA alatt). Sötét módra felülírva `#9BB6B5`-re (~6,6:1 kontraszt). Az összes többi szövegszín (fő szöveg, gombok, badge-ek, footer `text-white-50`) átvizsgálva — azok megfelelő kontraszttal rendelkeztek, nem igényeltek módosítást.

## 2026.08.25. — Strukturális változtatások a Főoldalon

Marci strukturális módosításokat kért a Főoldalon: hero-CTA egyszerűsítés, ismétlődő CTA a visszajelzések után, hírlevél-doboz átírása, aláírás kontraszt-javítás.

- **Hero eyebrow:** "gerincbarát program ülőmunkásoknak" → "ülőmunkát végző férfiaknak" (ugyanaz a szöveg, mint a "kinek segítünk" első kártyáján — tudatos ismétlés, nem hiba).
- **Hero CTA:** a két gomb (indítom a mini-kurzust / inkább időpontot foglalok) helyett **egy** gomb: "gyorsítósáv", a mini-kurzusra mutat. Új `.btn-fyb-glow` modifier: hoverre a gomb kicsit megnő (`scale(1.06)`) és lime színű, pulzáló derengést kap (`@keyframes btn-glow-pulse`, `box-shadow` animáció).
- **Új szakasz — ismétlődő CTA:** a visszajelzések rész alá bekerült egy rövid, önálló CTA-blokk ("készen állsz az első lépésre?" + szöveg + "gyorsítósáv" gomb, ugyanazzal a derengő stílussal), ami a mini-kurzusra vezet vissza — a hírlevél-doboz efölé kerül.
- **Hírlevél doboz — új szöveg (Marci megfogalmazása, változtatás nélkül átvéve):** "Nem nyomorít meg, de közben szeretnél legalább egy kis lépést tenni afelé, hogy ne legyen rosszabb? Akkor iratkozz fel a Derekas Levelekre. Ezek emailek általában hetente 1-2 alkalommal, amiben személyesen tanítalak." A korábbi rövid egy-mondatos leírást ez váltja fel.
- **Hírlevél doboz — elrendezés (rám bízott szerkesztői döntés):** az ikont kiemeltem a címsorból, és egy nagy (8rem), mint-árnyalatú körbe ("jelvény") helyeztem a szöveg jobb oldalára, `col-lg-8` (szöveg+form) / `col-lg-4` (ikon-jelvény) elrendezésben — asztali nézetben oldalt-oldalt, kisebb képernyőn a szöveg alá esik.
- **Aláírás kontraszt világos módban:** a lágy `drop-shadow` nem adott elég vizuális súlyt a vékony penna-vonalaknak. Egy szoros, nagy-opacitású "kontúr" drop-shadow-t adtam hozzá a lágy, távolabbi árnyék mellé (`filter: drop-shadow(0 0 0.6px rgba(26,38,52,.85)) drop-shadow(0 3px 5px rgba(26,38,52,.35))`) — ez vizuálisan "megvastagítja" a vékony vonalakat, így jóval határozottabban látszik.

## 2026.08.25. — "Hogyan segítünk" illusztrációk, feltételes időpontfoglaló-hozzáférés

Marci két további strukturális elemet kért: ikon-illusztrációk a folyamat-lépésekhez, és egy zárolt/feltételes állapot bemutatása az Időpontfoglalás oldalon.

- **"Hogyan segítünk" lépés-kártyák új elrendezése:** minden kártya bal oldalán egy nagy, halvány szám (`.process-step-number`, 2,5rem, 45% opacitás), jobb oldalon a tartalom: középre igazított, kör hátterű ikon-jelvény (`.process-step-icon-badge`, 4,5rem, ugyanaz a mint-tint minta, mint a hírlevél-jelvénynél) a cím fölött, alatta a leírás. Ikonok: 1. `ikon_video`, 2. `ikon_naptar`, 3. `ikon_szintek`.
- **Fejléc — feltételes hozzáférés jelzése:** az "időpontfoglalás" nav-elem mellé (asztali és mobil menüben egyaránt) egy kis lakat-ikon került, jelezve, hogy ez az oldal feltételhez kötött (amíg a mini-kurzus nincs végigvéve).
- **Időpontfoglalás oldal — zárolt állapot:** a teljes oldaltartalom (leírás, visszajelzés, Calendly-hely) `filter: blur(6px)`-fel el van homályosítva (`.locked-page-blur`), fölötte egy középre igazított, félig áttetsző, "frosted glass" hatású üzenet-doboz (`.locked-overlay-card`, `backdrop-filter: blur(16px)`) lakat-ikonnal, Marci pontos szövegével (két bekezdés, változtatás nélkül átvéve), és egy "oké, nézzük miről van szó" gombbal, ami a mini-kurzusra vezet tovább — mivel ez egy statikus UI terv (nincs valós felhasználói/befejezettségi állapot), ez a zárolt nézet mindig ez látszik, mint a feltételes állapot illusztrációja (ugyanaz a logika, mint a Mini-kurzus oldal meglévő `.locked-card`-jánál).

## 2026.08.25. — Ikon-jelvények nagyítása, valódi nyújtott számok

Marci két finomítást kért: a kör hátterű ikonok legyenek nagyobbak (kevesebb üres szegély), és a "hogyan segítünk" számok ténylegesen nyúljanak a cím tetejétől a leírás aljáig (ne csak nagy legyen a betűméret).

- **Ikon-jelvények:** `.process-step-icon-badge` ikonmérete 2,25rem → 3rem (a 4,5rem-es körön belül), `.newsletter-icon-badge` ikonmérete 4rem → 5,25rem (a 8rem-es körön belül) — így az ikon a kör nagyobb részét tölti ki, kevesebb üres tér marad körülötte.
- **"Hogyan segítünk" számok — valódi nyújtás:** a korábbi megoldás csak nagy betűméretet használt egy `align-self: stretch` dobozban, ami nem adta vissza a kért, ténylegesen a cím tetejétől a szöveg aljáig nyúló arányt. Új megoldás: a szám **SVG `<text>` elemként** rajzolódik (`viewBox="0 0 40 100" preserveAspectRatio="none"`), a szám doboza pedig már csak a cím+leírás blokk mellett áll (az ikon-jelvény kikerült ebből a sorból, fölé került) — így a szám pontosan a cím tetejétől a leírás aljáig nyúlik, kártyánként automatikusan alkalmazkodva az eltérő szöveghosszhoz (JS-mérés nélkül, mert az SVG `preserveAspectRatio="none"` maga torzítja/nyújtja a glifet a rendelkezésre álló (keskeny, magas) téglalaphoz).

## 2026.08.25. — Szám-vágás javítása, teljes tartalom-magasságra nyújtás, sötét kártya-keret

Marci jelezte: a számok bal-jobb szélei le voltak vágva, és a nyújtásnak nem a szöveg, hanem a teljes doboztartalom (ikon tetejétől a legalsó sor aljáig) magasságáig kellene tartania.

- **Levágás oka és javítása:** a `viewBox="0 0 40 100"` túl keskeny volt a 100-as `fontSize`-hoz — az SVG alapértelmezetten levágja a viewBox-on túlnyúló tartalmat, így a számjegy szélei tényleg lemetszve jelentek meg. `viewBox="0 0 80 100"`-ra szélesítve (a szöveg `x="40"`-re középre igazítva) a teljes glif belefér a levágás előtt, a `preserveAspectRatio="none"` így már csak a kívánt (nem vágó) nyújtást végzi.
- **Nyújtás mértéke — ikon tetejétől a szöveg aljáig:** visszaállítottam a `.process-step-number`-t a kártya teljes tartalmi sorának (`d-flex align-items-stretch`) közvetlen testvérévé — az ikon-jelvény visszakerült a cím+leírás oszlop tetejére (a szám oldalára, nem fölé) —, így a szám ismét a teljes doboz-tartalom (ikon teteje → utolsó szövegsor alja) magasságára nyúlik, nem csak a cím+leíráséra.
- **Sötét módú kártya-keret:** `html[data-theme='dark'] .process-step .card-fyb` — vékony, félig áttetsző türkiz (mint) keret (`rgba(95,211,188,.4)`) és köréje egy enyhe, elmosott derengés (`box-shadow` glow), hogy a kártyák jobban kiváljanak a navy háttérből.

## 2026.08.25. — Számok: egyenletes vonalvastagság kézzel rajzolt stroke-glifekkel

Marci jelezte: a szám magassága és a sötét mód jó, de a vonalvastagság nem egyenletes végig.

- **Ok:** a szám korábban egy kitöltött (fill), félkövér SVG `<text>` volt, amit `preserveAspectRatio="none"` aránytalanul (csak függőlegesen erősen) nyújtott. Egy kitöltött betűforma nem-egyenletes nyújtásakor a vízszintes vonalrészek vastagabbnak, a függőleges részek vékonyabbnak látszanak — ez adta az egyenetlen vonalvastagság-érzetet.
- **Megoldás:** a három számjegyet (1, 2, 3 — csak ennyi kell, hardcode-olva `stepNumberPaths` tömbben) kézzel rajzolt, egyszerű monoline (egyvastagságú vonalú) SVG `<path>`-ként rajzolom `fill="none" stroke="currentColor"`-ral, `vector-effect="non-scaling-stroke"` mellett. A `non-scaling-stroke` biztosítja, hogy a vonal vastagsága a viewBox nem-egyenletes nyújtása (`preserveAspectRatio="none"`) ellenére is állandó pixel-vastagságú maradjon a kirajzolt alak minden pontján — a geometria (a szám alakja) nyúlik, a rávitt "tollvastagság" nem.

## 2026.08.25. — 1. FÁZIS LEZÁRVA: Főoldal + aloldalak jóváhagyva

**Marci jóváhagyása:** "a design rendben, elrendezések rendben, viszonyok rendben, ezeket rögzítsd. Szövegeken még változtatni fogunk később, de ezt a fázist most így menthetjük, léphetünk a következőre."

Ezzel a Főoldal + aloldalak (Blog, Mini-kurzus, Időpontfoglalás) fázisa — design, elrendezés, komponens-arányok, szín/tipográfia-rendszer — **lezártnak minősül.** A fázis során létrejött minden reusable komponens (gombok, kártya, badge, eyebrow+Chevron, folyamat-lépések számmal+ikon-jelvénnyel, testimonial, videó-kártya, hírlevél-panel+ikon-jelvény, lezárt tartalom-előnézet — kártya és teljes oldal szinten is, fejléc/lábléc a logó két változatával és a footer dísz-csíkkal) mostantól a további fázisok kötelező kiindulópontja — új fázisban ugyanezeket kell újrahasznosítani, nem újratervezni.

**Nyitva marad (Marci jelezte, hogy változik):** a jelenlegi szövegek (címek, leírások, mikroszövegek) egy része még nem végleges — ez NEM blokkolja a további fázisok indítását, csak azt jelenti, hogy a Főoldal szövegezésére még visszatérünk.

**Következő lépés:** Bejelentkezés / Regisztráció felület (2. fázis) — a specifikáció "EGYÜTTMŰKÖDÉS OLDAL RÉSZEI" 1. pontja: "Bejelentkezés, Regisztráció (ÜF) / Bejelentkezés (GYT)".

## 2026.08.25. — 2. fázis: Bejelentkezés / Regisztráció felület

A specifikáció ehhez a ponthoz nem ad részleteket (nincs mező-lista, nincs leírva a bejelentkezés utáni folyamat), ezért — az 1. alapszabály szerint — tisztázó kérdéseket tettem fel indulás előtt.

**Tisztázó kérdések és válaszok:**
- **Szerepkörök:** a specifikáció 4 szerepkört említ (ÜF, GYT, Sales, Admin), de csak az ÜF regisztráció+belépés / GYT belépés van priorizálva. Marci döntése: legyen mind a négy szerepkör lefedve — egyetlen, szerepkör-független bejelentkezési form (e-mail+jelszó) szolgálja ki mind a négyet (a szerepkört a backend dönti el), regisztráció csak ÜF-nek van (GYT/Sales/Admin fiókot a rendszergazda hoz létre).
- **Oldalszerkezet:** egy oldal (`/belepes`), fül-váltással a Belépés és Regisztráció nézet között (nem külön URL-ek).
- **Belépés/regisztráció utáni állapot:** mivel a valódi dashboard/checklist később készül el, a form beküldése után egy egyszerű, kártyás placeholder-üdvözlő jelenik meg ("sikeresen bejelentkeztél" / "sikeres regisztráció"), jelezve, hogy ez a felület a következő fázisokban épül tovább.

**Megvalósítás:**
- Új `/belepes` oldal (`src/pages/Belepes.tsx`): eyebrow+cím, pirula-alakú fül-váltó (`.auth-tabs`/`.auth-tab`, új komponens-osztály) Belépés/Regisztráció között, `card-fyb`-be ágyazott form.
- Belépés form: e-mail, jelszó, "elfelejtett jelszó" link, "gyógytornászként, értékesítőként vagy adminisztrátorként is itt jelentkezz be" mikroszöveg (jelezve a szerepkör-független belépést).
- Regisztráció form: teljes név, e-mail, jelszó, kötelező GDPR-elfogadó checkbox (a specifikáció "MIT NEM AKARUNK" szakaszának egészségügyi-adat-védelmi elvárása alapján), "gyógytornászi/értékesítői/adminisztrátori fiókot a rendszergazda hoz létre" mikroszöveg.
- Beküldés után (mindkét form, valós backend nélkül, csak React state-tel) a placeholder-üdvözlő kártya jelenik meg.
- A fejléc "belépés" navigáció-eleme (eddig statikus, "hamarosan" jelvényes, kattinthatatlan span) most valódi, működő link a `/belepes`-re.
- Új CSS: `.auth-tabs`/`.auth-tab` (pirula fül-váltó), illetve a Bootstrap form-elemek (`.form-control`, `.form-check-input`) fókusz/checked állapotai a márka teal/mint színére hangolva (Bootstrap alapértelmezett kék helyett).

## 2026.08.25. — Gyors korrekciók a Bejelentkezés oldalon

- **Ikon-jelvény a cím mellett:** a "belépés" H1 mellé balra bekerült a kör hátterű `ikon_fiok` ikon-jelvény (ugyanaz a `.process-step-icon-badge` osztály, most nem a szöveg fölött, hanem mellette, egy sorban).
- **Gomb alatti mikroszöveg törölve:** mindkét formnál (belépés/regisztráció) eltávolítottam a beküldő gomb alatti kiegészítő mondatot ("gyógytornászként... is itt jelentkezz be" / "...fiókot a rendszergazda hoz létre") — tisztább, egyszerűbb form.
- **Sötét módú kártya-keret:** a form-kártya (és a beküldés utáni placeholder-üdvözlő kártya) új `.card-fyb-accent` osztályt kapott, ami sötét módban ugyanazt a türkiz keretet + enyhe derengést adja, mint a Főoldal folyamat-lépés kártyái — a CSS-szabály közösre lett véve (`.process-step .card-fyb, .card-fyb-accent`), így ez az osztály bármely más kártyán is újrahasznosítható lesz.

## 2026.08.25. — Belépés oldal címének korrekciója

- A cím "belépés" → "fiók" — mivel az oldal a belépést ÉS a regisztrációt is fedi, a "fiók" pontosabb, semlegesebb cím.
- Az "együttműködés «" eyebrow-sor törölve (a Chevron import is eltávolítva a Belepes.tsx-ből, mivel már nem volt rá szükség).

## 2026.08.25. — 2. FÁZIS LEZÁRVA: Bejelentkezés / Regisztráció jóváhagyva

**Marci jóváhagyása:** "oké, mentsük."

Ezzel a Bejelentkezés / Regisztráció felület (`/belepes` — fül-váltós elrendezés, szerepkör-független belépés, ÜF-regisztráció GDPR-elfogadóval, `.card-fyb-accent` sötét módú kiemeléssel, "fiók" cím) **lezártnak minősül.**

## 2026.08.25. — 3. fázis: Egyedi videókiosztás (ÜF "szintek" nézet), új app-elrendezés

Marci "törölheted a memóriád, húzd be a githubról" kérésére frissen újraolvastam a repo teljes dokumentációját (Design jegyzet, Fejlesztési napló, specifikáció) — semmi nem tért el a leírtaktól, tiszta working tree, helyi állapot = origin/main.

**Tisztázó kérdések és válaszok (1. alapszabály szerint, a spec ezen a ponton 3 külön részt ír le):**
- **Fázis köre:** csak az ÜF "szintek" nézetét építjük meg ebben a körben (a GYT-oldali kiosztó felület és az általános oktatóanyag-lista későbbre marad).
- **Elrendezés:** Marci döntése — mostantól **új, dedikált "app" elrendezés** az Együttműködés-oldal felületeinek, elkülönítve a nyilvános marketing-oldal Header/Footer-jétől (nem a korábban megkérdezettek közül a "marad a jelenlegi" opciót választotta).

**Megvalósítás:**
- Új `src/components/AppLayout.tsx`: oldalsávos elrendezés (asztali nézetben mindig látható bal oldalt, mobilon `position:fixed` csúszó fiók, backdroppal). Oldalsáv felül logó, alatta felhasználó-doboz ("Szia, Anna!" + "ügyfél" — a Design jegyzet 1. pontjában rögzített márkahang-mikroszöveg mintát követve), navigáció (gyakorlatok aktív, a spec többi Együttműködés-pontja — checklist, munkafüzet, oktatóanyag, eredményeim, állapotfelmérő, kérdéseim — lakat-ikonnal jelzett, még nem épült fel), alul "vissza a főoldalra" + téma-váltó.
- Új `src/pages/Gyakorlatok.tsx` (`/gyakorlatok`): 12 kör alakú "szint"-fül (lezárt = pipa, aktuális = kitöltött szám, zárolt = lakat), alattuk a kiválasztott szint részletei — lezárt/aktuális szintnél videó-kártya + leírás + időszak + `.locked-card` placeholder a napi checklisthez (4. fázis); zárolt szintnél `.locked-card` a spec pontos feloldási feltételeivel (10 hetes együttműködés alatt: előző szint lezárása; utána: 2 hét + legalább 10 edzésnap).
- A `/belepes` sikeres-állapot szövege frissítve, és egy "a gyakorlataimhoz" gomb köti össze a `/gyakorlatok` oldallal (életszerű, összefüggő demó-folyam).
- Új CSS: `.app-shell`/`.app-sidebar`/`.app-topbar` (app-elrendezés), `.level-tabs`/`.level-tab` (kör alakú szint-fülek, állapot szerint színezve).

**Javított hiba fejlesztés közben:** mobil nézetben az `.app-shell` alapértelmezett `flex-direction: row` miatt a topbar és a fő tartalom egymás MELLETT próbált elférni (összezsúfolva, a bal oldal üresen maradt) — `flex-direction: column` mobilon (és csak `min-width: 992px`-től `row`) javította.

**Következő lépés:** GYT-oldali videó-kiosztó felület, vagy a következő fázis (Felvételi kérdőív + eredménylap), Marci döntése szerint.

## 2026.08.25. — Korrekciók a Gyakorlatok oldalon és az app-elrendezésen

Marci a friss `/gyakorlatok` nézetet lokálisan megnézte, és hét pontos korrekciót adott:

- **Szint-választó: karikák → legördülő menü.** A 12 kör alakú fül helyett egy `.level-select` legördülő lett: a bezárt vezérlőn a kiválasztott szint jelvénye (szám vagy lakat) + "N. szint" felirat + nyíl látszik; kinyitva minden szint listázva — lezártaknál kiírt szám mint-keretben, az aktuálisnál kitöltött háttérrel kiemelve, a zároltaknál lakat-ikon, tompítva. Kattintásra bezárás + kiválasztás; kattintás a menün kívülre szintén bezár (`useEffect` + `mousedown` figyelő).
- **"gyakorlatok" eyebrow törölve** a "szintjeid" cím fölül — Marci szerint felesleges volt.
- **Redundáns "napi checklist" kártya eltávolítva** a szint-részletező kártyából — ez már külön navigációs pontként (lakattal, később épül) szerepel az oldalsávban, kétszer feltüntetni félrevezető volt.
- **Gyakorlat-szerkezet pontosítva:** minden (fel nem zárolt) szintnél egy videó + utána mindig 3–4 db gyakorlat-blokk jelenik meg, mindegyiknek saját kódolt címe ("S01 háton fekve, alsó tartás" mintára) és saját leíró szövege — nem egyetlen összefoglaló cím+leírás páros, ahogy korábban volt.
- **Mobil menü teljes szélesség:** az `.app-sidebar` mobil nézetben (`max-width: 991.98px`) most a teljes képernyőt kitölti nyitott állapotban (`inset: 0; width: 100%`) — korábban `inset: 0 25% 0 0` miatt 25%-nyi rés maradt jobbra, és az explicit `width: 260px` szabály felül is írta volna a rést amúgy is (a `width` explicit értéke erősebb, mint az `inset`-ből számított implicit szélesség — ezért a `width: 100%` felülírás is kellett, nem csak az `inset` módosítása).
- **Oldalsáv ikonok nagyobbak:** `.app-sidebar-link .icon-fyb` 1.25rem → 1.5rem (láthatóbb navigáció).
- **Mobil fejléc frissítve:** a topbar mostantól két sorban jelenik meg — felül logó + hamburger, alatta "Szia, [Név]!" üdvözlés (`.app-topbar-greeting`), hogy a menü kinyitása nélkül is látszódjon. A minta férfi ügyfeleknek készül, ezért a korábbi "Anna" placeholder-név "Péter"-re cserélve (asztali oldalsávban is), és az "ügyfél" alcím-felirat törölve mindkét helyről (topbar, oldalsáv) — Marci szerint felesleges volt.

**CSS-változások:** `.level-tabs`/`.level-tab` (kör-fülek) törölve, helyettük `.level-select`/`.level-select-toggle`/`.level-select-menu`/`.level-select-item`/`.level-select-badge` (legördülő minta); `.app-topbar` két sorossá alakítva (`.app-topbar-row`, `.app-topbar-greeting`); `.app-sidebar-link .icon-fyb` mérete nőtt; mobil `.app-sidebar` `inset`+`width` javítva.

## 2026.08.26. — A legördülő szint-jelvények korrekciója

Marci a legördülőben lévő kör-jelvényeken kért pontosítást:

- **Lezárt szinteknél szám helyett pipa.** A szám amúgy is ott áll mellette szövegként ("N. szint"), így a körben felesleges volt megismételni — helyette egy új, a többi kézzel rajzolt ikonhoz illő vonalrajz-stílusú pipa-ikon került (`public/icons/ikon_pipa.svg`, azonos technikai paraméterekkel, mint pl. az `ikon_lakat.svg`: 21.7×21.7-es viewBox, `stroke="currentColor"`, `stroke-width 0.6`, kerekített végek — így a meglévő `Icon.tsx` mask-technikával színezhető, ugyanúgy, mint a többi ikon).
- **Aktuális szintnél nincs ikon, csak szín.** A kitöltött jelvény immár nem az elsődleges (teal) márkaszínt, hanem a `--lime` sárgát viseli (ugyanaz, mint az "AKTUÁLIS SZINT" pill háttere) — se szám, se pipa nincs benne, önmagában a szín jelzi az aktuális szintet.
- **Zárolt szinteknél a lakat-ikon a kör 80%-át tölti ki** (1.4rem az 1.75rem átmérőjű jelvényen belül) — korábban csak kb. az 50%-át, most jóval hangsúlyosabb.

## 2026.08.26. — Avatar-ikon, egyszerűsített gyakorlat-címek, egysoros fejléc, "egy képernyő" elv

Marci négy pontos korrekciót/elvet adott:

- **Avatar-kör: betű → ikon.** Az oldalsáv felhasználó-avatarjában a "P" betű helyett most `ikon_fiok.svg` látható. **Közben talált és javított hiba:** az ikon eleinte láthatatlan volt — az `.icon-fyb` alaposztály saját `color: var(--color-primary)` (teal) értéket ad minden ikonnak, ami felülírta az avatar-kör örökölt kontraszt-színét (`--color-primary-contrast`, navy), így az ikon ugyanolyan teal lett, mint a teal háttere (teal-a-tealon, láthatatlan). Javítás: `.app-sidebar-avatar .icon-fyb { color: currentColor; }` — ez visszaadja az öröklött navy színt. **Ez egy általános veszély:** bármelyik Icon-nak nem alap háttéren (pl. már színezett körben/gombban) mindig explicit `color: currentColor`-t kell adni a helyi kontextus-osztályon, különben a globális teal szín felülír mindent.
- **Gyakorlat-címek leírás nélkül.** A gyakorlatoknál végül nem lesz külön leíró szöveg — csak a videó száma és címe egy sorban (pl. "S01 Háton fekvés, alsó karpozíciók"). Az `Exercise { code, desc }` típus egyszerű `string[]`-re egyszerűsödött, a leíró bekezdések törölve.
- **A legördülő a cím mellé, jobbra került — telefonon is egy sorban.** Új `.app-page-header` (flex, `justify-content: space-between`, `flex-wrap: nowrap`) fogja össze a "szintjeid" címet és a szint-választót; a cím `.app-page-title` osztályt kapott (mobilon kisebb betűméret + `white-space: nowrap` + ellipsis, hogy garantáltan elférjen a legördülő mellett, ne törjön két sorba).
- **Új, elsődleges elrendezési szempont rögzítve minden Együttműködés-oldali modulra:** a nézet tartalma férjen el egyetlen képernyőn, görgetés nélkül — monitoron, tableten és telefonon is (részletek: Design jegyzet 10. pont). Ennek a Gyakorlatok oldalon való első alkalmazásaként: a legördülő cím mellé kerülése, a leírás-szöveg elhagyása, a mobil topbar paddingjének szűkítése, a kártya-padding és a videó-előnézet képarányának mobil-specifikus csökkentése (`.app-main .card-fyb`, `.app-main .video-thumb`). Ellenőrzés böngészőben: `document.documentElement.scrollHeight <= window.innerHeight` 375×667-es (legkisebb gyakori mobil) nézetben is igaz — a tartalom kényelmesen elfér, még marad is szabad hely.

## 2026.08.26. — Új általános szabály: kör+ikon = 80%

Marci: az avatar-körben az ikon (előzőleg 1.4rem a 2.5rem-es körben, azaz 56%) töltse ki a kör 80%-át — és **ez legyen az általános szabály minden jövőbeli kör+ikon kombinációra.**

- Avatar-ikon (`.app-sidebar-avatar .icon-fyb`) mérete 1.4rem → **2rem** (2.5rem-es kör 80%-a).
- Konzisztencia kedvéért a szint-választó jelvényén (`.level-select-badge .icon-fyb`, 1.75rem-es kör) a lezárt szintek pipa-ikonja is 1rem → **1.4rem**-re nőtt, így most már mind a pipa, mind a (korábban már 80%-osra állított) lakat-ikon egységesen a szabályt követi.
- A szabály rögzítve a Design jegyzet 7. pontjában (Ikonok), azzal a megjegyzéssel, hogy a már korábban jóváhagyott/lezárt Főoldal-elemek (pl. `.process-step-icon-badge`, ~67%) ettől eltérhetnek — új elemnél mindig a 80%-os szabályt kell követni.

## 2026.08.26. — 3. fázis, GYT-oldal: Videókiosztás

Az ÜF-oldali "szintjeid" nézet lezárása után Marci: "nézzük ugyanezt a feladatot a GYT oldaláról". Mivel a spec ezen a ponton 3 tisztázandó kérdést vetett fel (1. alapszabály), `AskUserQuestion`-t indítottam, a kérdés-ablakot Marci elutasította, de azonnal "igen"-t írt chatben — ezt úgy értelmeztem, hogy az összes kérdésnél az ajánlott (első) opcióval mehetek tovább:

1. **Ügyfél-választó legyen** (nem feltételezünk egyetlen "már kiválasztott" klienst).
2. **Ugyanaz az AppLayout-minta**, GYT-specifikus navigációval, ebben a körben csak a "videókiosztás" pont aktív.
3. **Egyszerű lista/legördülő** a ~25 videóból, kategorizálás/szűrés nélkül.

**Megvalósítás:**
- `src/components/AppLayout.tsx` általánosítva: `navItems` és `userName` prop-ok lettek (alapértelmezetten az ÜF-oldali lista + "Péter"), így a komponens az ÜF és a GYT oldalon is újrahasználható séma/topbar/sidebar-vázat ad.
- Új GYT navigáció (App.tsx-ben, `gytNavItems`): videókiosztás (aktív), dokumentáció, munkafüzet, checklist, oktatóanyag, eredmények, állapotfelmérő, kérdések, kapacitás (mind lakattal, a spec "Együttműködés oldal részei" listája alapján) — GYT-persona placeholder név: "Judit".
- Új `src/pages/GytVideokiosztas.tsx` (`/gyt/videokiosztas`): fent az oldal cím mellett jobbra egy ügyfél-választó legördülő (ugyanaz a `.level-select` minta, amit a szint-választóhoz is használunk — újrahasznosítva, nem 3 külön stílust bevezetve).
- **Két mintakliens, hogy mindkét, spec szerinti hozzáférési mód látszódjon:**
  - **"Péter"** (ugyanaz a személy, mint az ÜF-oldali demó-felhasználó, hogy a két oldal története összeérjen): nála a 10 hetes együttműködés lezárult (1-5. szint már kiosztva, ugyanazokkal a videócímekkel, mint az ÜF oldalon látott "gerinc alapok, csípőnyitás..." sor) — most a GYT-nek **egyszerre 7 szintet** (6-12) kell kiosztania, sorrendben, egy "következő 7 szint" panelen, soronként egy videó-választó legördülővel; lent "kiosztás mentése" gomb, ami csak akkor aktív, ha mind a 7 ki van osztva.
  - **"Kovács Gábor"** (új, a 10 hetes együttműködés közepén tartó kliens): nála csak 1-5. szint létezik, ebből 1-2. már kiosztva, a **3. szint most kiosztásra vár** (a legutóbbi konzultáció után), 4-5. még zárolt ("a 3. szint videójának kiosztása és a következő konzultáció után nyílik meg").
- Videó-választó legördülő (`VideoPickerRow`): a szint-választóéval azonos vizuális/interakciós minta (gomb + legördülő lista + kattintás-a-lista-mellé-zár), 25 mintavideóval (`V01`–`V25`, kódolt cím-formátum, ugyanúgy, mint az ÜF-oldali "S01..." gyakorlat-kódok).
- Szint-állapot jelölés (pipa/lakat/lime, 80%-os ikon-kitöltés) újrahasznosítva a már meglévő `.level-select-badge` osztályokból — nincs új CSS state-szín, csak a meglévő minta más kontextusban.

**Fontos, Marcival egyeztetendő eltérés az "egy képernyő, görgetés nélkül" elvtől:** "Péter" (7-szintes tömeges kiosztás) nézete mobilon (375×667) görget (~990px magas tartalom) — ez egy admin/staff-oldali, adat-sűrű feladat, nem egy ÜF-oldali gyors áttekintés, ezért valószínűleg indokolt kivétel, de a Design jegyzet 10. pontja szerint ez nem automatikus, hanem egyeztetendő. "Kovács Gábor" (egy videó kiosztása) nézete változatlanul pontosan elfér görgetés nélkül (667=667px).

**Következő lépés:** Marci visszajelzése a fenti felépítésről és a görgetés-kivételről; utána a checklist vagy a felvételi kérdőív/eredménylap fázis, Marci döntése szerint.

**Marci jóváhagyása (2026.08.26.):** "jóváhagyom" — a 7-szintes tömeges videókiosztás mobil görgetése elfogadott kivétel az "egy képernyő, görgetés nélkül" elv alól (staff-oldali, adat-sűrű feladatként indokolt).

## 2026.08.26. — Valós tartalom: "torna szintek.odt" + személyre szabási javaslat-motor

Marci feltöltötte a `torna szintek.odt` fájlt, ezzel a szavaival "ez a program központja" — a mozgásprogram tényleges szakmai tartalma, ami mostantól minden korábbi kitalált placeholder-tartalmat felvált.

**A dokumentum elolvasása** (`textutil -convert txt -stdout` macOS paranccsal, mert az .odt-t a Read tool nem tudja natívan): 20 megnevezett gyakorlat (S01–S13 "alap" + A01–A07 "alternatív"), mindegyiknél kiinduló helyzet(ek) A/B/C/D(...G) nehézségi változatokban + ismétlésszám + részletes kivitelezési utasítás. A dokumentum végén egy "Szintek sorrendje" táblázat: 3 befolyásoló tényező (fájdalom helye: alsó/felső; hason fekvés kivitelezhető-e; vállmobilitás) alapján 8 elméleti / gyakorlatban 6 egyedi, előre kódolt szint-sorrend (LOO, LON, LNO, LNN, HOO, HON — HNO≡LNO, HNN≡LNN). Egy negyedik tényezőt (térdfájdalom) is említ a dokumentum mint befolyásoló szempontot, de a sorrend-táblázat ezt nem kódolja — ezt jeleztem a Design jegyzetben, nem építettem bele találgatással.

**Megvalósítás:**
- Új `src/data/tornaSzintek.ts`: `EXERCISES` (20 kód → név + rövid leírás, csak kiinduló helyzet + ismétlésszám, a részletes kivitelezés nélkül — pontosan Marci kérése szerint), `SEQUENCES` (a 6 egyedi sorrend), `ClientVariables` típus, `suggestedSequence(variables)` — ez a "javaslat-motor", ami a 3 változóból visszaadja a javasolt, 12 vagy 13 elemű szint-sorrendet.
- **ÜF-oldali "szintjeid" (`Gyakorlatok.tsx`) újraírva:** a korábbi, kitalált "4 gyakorlat/szint" szerkezet helyett most **1 valós, megnevezett gyakorlat/szint**, a LOO sorrend szerint (Péter = alsó lumbális, mindkét mozgás rendben — a dokumentum legegyenesebb, S01→S13 sorrendje). Emiatt a szintek száma 12-ről **13-ra nőtt** — ez pontosabb, mint a korábbi kitalált szám, mert a valós forrás szerint a teljes program 12 VAGY 13 szintből áll, a kliens adottságaitól függően.
- **GYT-oldali videókiosztás (`GytVideokiosztas.tsx`) frissítve:** a videótár a kitalált 25 elemű "V01...V25" lista helyett a valós 20 kódolt gyakorlat; új **"ügyfél jellemzői" panel** (ideiglenes, kattintható pirula-váltókkal a 3 változóhoz); minden kiosztásra váró szintnél megjelenik egy **"javasolt: [kód+cím]" gyorsgomb**, ami egy kattintással beállítja a javaslat-motor által ajánlott gyakorlatot; a tömeges (10 hét utáni) kiosztásnál egy **"javasolt csomag alkalmazása"** gomb az összes hátralévő szintet egyszerre kitölti a javaslat szerint. Mindkét javaslat csak ajánlás, a GYT bármikor felülbírálhatja kézzel.
- **Reaktivitás tesztelve:** Kovács Gábor váll-mobilitás változóját "nem"-ről "igen"-re állítva a 3. szint javaslata azonnal S05-re változott (HON→HOO sorrend-váltás), miközben az 1-2. szint már rögzített (történeti) adata nem változott — helyesen, csak a JÖVŐBELI javaslat reagál a változóváltásra.

**Javított hiba fejlesztés közben:** a "javasolt: A02 Négykézláb A" gyorsgomb a `.btn-fyb` osztály örökölt `text-transform: lowercase` szabálya miatt "javasolt: a02 négykézláb a"-ként jelent meg — a gyakorlat-kódok (pl. "A02") kisbetűsítése félrevezető/olvashatatlan. Javítva explicit `text-transform: none` felülírással ezen a gombon.

**FONTOS, later törlendő ideiglenes megoldás (Marci kifejezett kérése):** a GYT-oldali "ügyfél jellemzői" panel egy ideiglenes helyettesítője a jövőbeli felvételi kérdőívnek. Amint a felvételi kérdőív fázisa elkészül és a 3 (esetleg 4, ld. térdfájdalom) változót onnan tudjuk beolvasni, ezt a kézi beállító panelt törölni kell.

**Nyitott kérdés a checklist-fázishoz:** a checklist spec-szövege "12 szint"-et ír, de a valós torna-szintek forrás szerint 12 VAGY 13 lehet a program hossza — ezt a checklist-fázis tervezésekor Marcival tisztázni kell.

**Következő lépés:** Marci visszajelzése a fenti tartalmi frissítésről és a javaslat-motorról.

## 2026.08.27. — Térdfájdalom és magas vérnyomás faktor

Marci két új befolyásoló tényezőt adott a "torna szintek" logikához:

- **Térdfájdalom:** "ha térdfájdalom van, akkor a 4kézláb gyakorlatokat nem csináljuk." Megvalósítás: a `suggestedSequence()` (`src/data/tornaSzintek.ts`) most kiszűri A02-t (Négykézláb A) és A03-at (Négykézláb B), ha `kneePain: true`. A forrásdokumentum nem ad helyettesítő gyakorlatot ezekre, ezért a legegyszerűbb, feltételezés nélküli megoldást választottam: a szűrt gyakorlatok egyszerűen kimaradnak, a sorrend ennyivel rövidebb. Ezt a Design jegyzetben jeleztem mint saját egyszerűsítést, nem a dokumentum explicit szabályát — ha Marci helyettesítő gyakorlatot szán ide, azt pontosítani kell.
- **Magas vérnyomás:** nem a szint-sorrendet, hanem a jövőbeli checklist "megtartás" (statikus tartás, mp) paraméterét korlátozza — ez valójában már a Projekt specifikáció "Mért paraméterek" pontjában is szerepelt ("3 mp-ről indul, kétnaponta +1 mp, max 10 mp; magas vérnyomás esetén max 4 mp"), Marci most csak megerősítette és összekötötte a kliens-változó modellel. Elmentve kódba is: `HOLD_START_SECONDS`, `HOLD_STEP_SECONDS`, `HOLD_STEP_DAYS`, `maxHoldSeconds()` (`src/data/tornaSzintek.ts`) — a checklist-fázisban készen áll a felhasználásra, most nincs UI-hatása azon túl, hogy a GYT-oldali panelen egy emlékeztető szöveg jelenik meg, ha be van kapcsolva.

**Megvalósítás:** `ClientVariables` bővült `kneePain` és `highBloodPressure` mezőkkel; a GYT-oldali "ügyfél jellemzői" panel 2 új pirula-váltóval bővült (5 tényező összesen).

**Javított/megelőzött hiba fejlesztés közben:** mivel a térdfájdalom-szűrés miatt a javasolt sorrend rövidebb is lehet a névleges 12/13-nál, a pozíció-alapú indexelés (`suggested[szintszám - 1]`) `undefined`-et adhat vissza egy hosszabb tömeges kiosztásnál (pl. 13 szintes panel egy 10 elemre szűrt sorrenddel). Ez leellenőrizve, védve: a "javasolt csomag alkalmazása" gomb csak azokat a szint-slotokat tölti ki, amikhez ténylegesen van javaslat, a többit érintetlenül hagyja — böngészőben tesztelve (Péter hason-fekvés=nem + térdfájdalom=igen kombinációval, ami LNN sorrendre vált és 2 szintet szűr ki), nincs hiba, a "6/8 kiosztva" állapot helyesen jelenik meg, a 2 fennmaradó slot üresen marad kézi kiválasztásra várva.

**Nyitott kérdés (megismételve, még mindig nyitott):** a checklist spec-szövege "12 szint"-et ír, a valós forrás szerint 12 VAGY 13 (most akár még kevesebb is, térdfájdalom-szűrés esetén) — ezt a checklist-fázis tervezésekor Marcival tisztázni kell.

## 2026.08.27. — Videó-lábjegyzet (részleges szint-kiosztás jelzésére)

Marci válaszul a térdfájdalom-szűrés nyitott kérdésére ("nincs helyettesítő gyakorlat"): "ez csak javaslat. lehetséges, hogy egy szintet (ami kb. átlagosan 4 gyakorlatból áll) azt 2 felé osztva adunk oda az ÜF-nek. Ilyenkor lábjegyzetet írunk a videóhoz: pl. 'csak az első 2 gyakorlat ebből a szintből'."

**Megvalósítás:** minden GYT-oldali videó-kiosztáshoz (`VideoPickerRow`) opcionálisan hozzáadható egy szabad szöveges lábjegyzet. Alapból egy kompakt "+ lábjegyzet hozzáadása" link jelenik meg egy kiosztott sor alatt, ami kattintásra egy kis szövegmezővé nyílik — ezzel a lábjegyzet nélküli (a többség) sorok kompaktak maradnak. A lábjegyzet megjelenik: (1) a GYT-oldali visszanézhető szint-listában a videó címe alatt dőlt betűvel, (2) az ÜF-oldali szint-kártyán ("Megjegyzés a gyógytornászodtól: ..."). Demó-adatként Kovács Gábor 1. szintjéhez és Péter aktuális (5.) szintjéhez is került egy-egy lábjegyzet ("csak az első 2 gyakorlat ebből a szintből"), hogy a koncepció mindkét oldalon látható legyen.

**Fontos korlát, amit a Design jegyzetben is rögzítettem:** ez egy szabad szöveges jelölő, NEM automatizált részleges-kiosztás logika — a rendszer nem tudja, hogy egy adott videón belül ténylegesen mely gyakorlatok tartoznak az "első 2"-be, mert az adatmodell (`EXERCISES`) egy videót egyetlen kóddal + egy összefoglaló leírással kezel, nem gyakorlat-szintű bontásban (A/B/C/D-variánsok). A GYT szabadon ír bele bármit, a rendszer csak megjeleníti.

**Következő lépés:** Marci visszajelzése; utána checklist vagy felvételi kérdőív fázis.

## 2026.08.27. — Új demó-kliens: az együttműködés legeleje

Marci meg akarta nézni a GYT-oldali videókiosztást az együttműködés legelejéről, ahol még az 1. szint sincs kiosztva. A meglévő 2 mintakliens egyike sem mutatta ezt: Kovács Gábor már a 3. szintnél tart, Péter már túl van az egész 10 hetes szakaszon.

**Megvalósítás:** új harmadik mintakliens, **"Varga Dániel"** — "kozben" módban, mind az 5 szintje: az 1. szint "kiosztásra vár" (semmi nincs még kiválasztva), a 2-5. szint zárolt ("az 1. szint videójának kiosztása és a következő konzultáció után nyílik meg").

**Refaktor útközben:** a `levels` állapot korábban egyetlen, statikusan Kovács Gábor adataival feltöltött `useState` volt — ez csak addig működött hibátlanul, amíg egyetlen "kozben" módú kliens volt. A második "kozben" kliens (Dániel) hozzáadásával ez ütközött volna (mindkét klienshez ugyanaz az egy állapot tartozott volna). Javítva: `levelsByClient` egy kliens-azonosító szerint kulcsolt map lett, minden klienshez saját, egymástól független állapottal — böngészőben tesztelve, hogy Dániel és Gábor közötti váltás valóban nem keveri össze a két kliens adatait.

## 2026.08.27. — "Ügyfél jellemzői" panel rendezése, kiosztott/nem kiosztható szintek megkülönböztetése

Marci három pontos korrekciót adott a GYT-oldali videókiosztásra:

- **"Ügyfél jellemzői" panel rendezettebbé tétele.** A korábbi `d-flex flex-wrap gap-4` blokk-rács (5 különálló, egyenetlenül tördelődő doboz, mindegyikben címke fent + pirula-váltó alatta) helyett minden tényező egy önálló sor lett (`TraitRow` komponens): címke balra, pirula-váltó jobbra, vékony elválasztóvonallal a sorok között — konzisztens, olvasható elrendezés minden képernyőméreten (mobilon a sor két elemre törhet, de rendezett marad).
- **Térdfájdalom és magas vérnyomás válaszai "igen"/"nem" helyett "van"/"nincs".** Ez a 2 tényező tünet meglétére/hiányára kérdez rá (nem képességre, mint a másik 3), a "van/nincs" természetesebb magyar megfogalmazás erre.
- **Kiosztott vs. még nem kiosztható szintek grafikus megkülönböztetése.** Új `AssignmentDot` segédkomponens a `VideoPickerRow`-ban: kiosztott sornál kitöltött, pipa-ikonos, teal jelvény; nem kiosztott sornál üres, tompított szürke jelvény (`.level-select-badge` alapokon, mint a szint-választó legördülőknél). A "kozben" mód visszanézhető listájában a meglévő `LevelDot`-ot használtuk ugyanerre. **A zárolt szintek szövege egyszerűsítve:** a korábbi, konzultáció-idejét is részletező mondat helyett most csak "még nem kiosztható" — a részletes indoklás (2 hét + 10 edzésnap) az ÜF-oldalon marad, ahol tényleg releváns a magyarázat, a GYT-nek elég a rövid infó. Emiatt a `lockReason` mező is törölve lett a GYT-oldali adatmodellből (holt adat volt, sehol nem jelent volna meg többé).

Böngészőben tesztelve (asztali és mobil nézet is): a panel minden sora egyenletesen rendezett, a "van/nincs" feliratok helyesen jelennek meg, a kiosztott/nem kiosztott jelvények vizuálisan jól elkülönülnek (teal+pipa vs. szürke+üres, 45%-os opacitással), nincs konzol-hiba.

## 2026.08.27. — "Ügyfél jellemzői" panel alapból csukva

Marci: "kerüljük a véletlen átállítást menet közben. Egyszer kell rögzíteni az együttműködés elején, utána már nem módosítjuk."

**Megvalósítás:** a `VariablesPanel` fejléce (fogaskerék + "ügyfél jellemzői" + leírás + nyíl-ikon) most egy kattintható gomb, ami nyitja/csukja a panelt (`expanded` state, alapból `false`). Csukott állapotban csak a fejléc látszik, a pirula-váltók (5 tényező) nem — így nem lehet véletlenül hozzáérni menet közbeni böngészéskor. Nyitáshoz a fejléc bármely részére (szöveg vagy ikon) rá lehet kattintani, nem kell pontosan a fogaskerekét eltalálni.

**Mellékes találat fejlesztés közben:** a böngésző konzolján egy `[vite] Failed to reload ... 500` hibaüzenet jelent meg egy korábbi, menet közbeni (még be nem fejezett) JSX-fragment miatt — ez azonban a szerkesztés befejezése után NEM reprodukálódott friss lapon/újraindított dev szerveren (`npm run build` is hibátlanul lefutott közben), tehát csak egy elavult, a böngésző-fül konzol-pufferében megragadt üzenet volt, nem valós hiba. Tanulság: ha HMR-hiba jelenik meg tesztelés közben, mindig friss fülön/újratöltéssel kell megerősíteni, mielőtt valós hibaként kezelnénk.

**Ellenőrizve:** böngészőben (asztali + mobil), a panel alapból csukva nyílik meg minden oldalbetöltéskor, kattintásra helyesen nyílik/csukódik, a nyíl-ikon elfordul, nincs konzol-hiba egy friss lapon.

## 2026.08.27. — "Kozben" mód szint-listája: egységes sorrendi lista, állapot-jelvények

Marci egy részletes átalakítási ötletet írt le a szint-listához, és kifejezetten kérte, hogy előbb értékeljem/értelmezzem, mielőtt megcsinálom. Visszajelzésem: logikus és jó UX — a pozíció-alapú kiemelés (külön kártya fent) helyett a szín-kódolás viszi a hangsúlyt, ami egy 5 elemű listánál átláthatóbb; a "zöld"-öt a már bevezetett `--lime` márkaszínként értelmeztem (konzisztens az "aktuális szint" jelöléssel); a két "szürkét" két külön, meglévő tokenre (`--color-bg-alt`, `--color-border`) osztottam, hogy világos módban is elkülönüljenek; jeleztem, hogy ez csak a "kozben" módú klienseket (Gábor, Dániel) érinti, a "utana" tömeges kiosztás (Péter) más logikájú, azt nem bántottam; és hogy az eddigi apró áttekintő kör-sor feleslegessé válik, azt töröltem.

**Megvalósítás:**
- Új `LevelRow` komponens: minden szint egy sor, sorrendben, egymás alatt. Asztali/tablet: szint + kód+cím (vagy "javasolt: ..." + "válassz videót" legördülő a kiosztásra várónál, vagy "—" a zároltnál) + jobbra igazított `.status-chip` (KIOSZTVA/KIOSZTÁSRA VÁR/MÉG NEM KIOSZTHATÓ, 3 különböző háttérszínnel). Mobil: összecsukva csak szint + kód (vagy "javasolt [kód]") + kör alakú állapot-ikon; sorra kattintva lenyílik a teljes részlet.
- Új `.status-chip`/`--done`/`--pending`/`--locked` CSS osztályok (`.badge-fyb`-vel azonos pirula-forma, 3 szín-variáns).
- A régi, kiemelt "nyitott szint" kártya és a fölötte lévő apró áttekintő kör-sor törölve.

**Valós hiba, amit tesztelés közben találtam és javítottam:** a videó-választó legördülőt először ugyanabban a JS-értékben próbáltam megjeleníteni az asztali ÉS a mobil-kinyitott nézetben is — mivel a Bootstrap `d-none`/`d-lg-flex` osztályok csak CSS-szinten rejtik el (nem veszik ki a DOM-ból), ez azt eredményezte, hogy a legördülő ténylegesen kétszer volt jelen a DOM-ban, egy közösen megosztott state-tel/reffel — mobilon kinyitva és a legördülőt megnyitva a szöveg és a jelvény egymásra csúszott, összement (`KIOSZTÁSRA VÁR` a cím szövegére lógott rá). Javítás: a legördülőt önálló `VideoPickerInline` komponensbe emeltem, saját belső state-tel — ez biztonságosan újrahasználható több helyen is, mert minden előfordulása független React-példány. Böngészőben újratesztelve (mobil 375px): a kinyitott sor most helyesen, egymás alatt, olvashatóan jeleníti meg a javaslatot, a legördülőt és az állapot-jelvényt.

**Tesztelve:** asztali (1280px) és mobil (375px), világos és sötét mód is — a 3 jelvényszín helyesen, megkülönböztethetően jelenik meg mindkét módban (világos módban ellenőrizve pixel-szinten: kiosztva `#EFF2F3`, kiosztásra vár `#D7E834`, még nem kiosztható `#E1E5E7`); a videó-kiválasztás asztalin és mobilon (kinyitva) egyaránt működik; a "utana" tömeges kiosztás (Péter) változatlan, nem érintett.

**Nyitott pont, amit jeleztem Marcinak:** a "kozben" mód "javasolt: ..." szövege most csak tájékoztató, NEM kattintható gyorsgomb (ellentétben a "utana" tömeges nézet gombjával) — mert a leírt sor-tartalom két külön elemként ("javasolt: ..., válassz videót") sorolta fel őket. Ha ez kényelmetlen, könnyen visszaállítható egy kattintható változatra.

## 2026.08.27. — Javaslat-gomb kattinthatóvá téve, egyenletes térköz, "más videó"

Marci válasza az előző kör nyitott pontjára: igen, legyen kattintható a javaslat is, MINDENHOL (mindkét nézetben) legyen halvány lime háttere, hogy gombnak látsszon. Emellett két további finomítást kért: a sorokon belüli elemek legyenek egyenletesebben elosztva (azonos térköz mindenhol, nem egy nagy rés a jelvény előtt), és a "kozben" mód legördülőjének szövege "válassz videót" helyett "más videó" legyen (mivel már van egy elsődleges javaslat-gomb, a legördülő a másodlagos "vagy válassz mást" szerepet tölti be).

**Megvalósítás:**
- Új `.btn-fyb-suggested` CSS osztály: halvány, áttetsző lime háttér (`rgba(215, 232, 52, 0.18)`, hoverre erősebb) — alkalmazva mind a "kozben" mód `VideoPickerInline` javaslat-gombjára, mind a "utana" tömeges kiosztás már meglévő javaslat-gombjára (ami eddig `.btn-fyb-ghost`-ot használt, most egységesen ez).
- `VideoPickerInline` javaslat-szövege `<span>`-ből kattintható `<button>`-né alakítva, `onAssign` hívással.
- A legördülő placeholder-szövege "kozben" módban "válassz videót" → "más videó".
- A sor-elrendezés egyszerűsítve: a korábbi "tartalom balra tömörítve (kis résekkel) + jelvény jobbra tolva (egy nagy réssel)" helyett most szint száma, kód/cím (vagy javaslat-gomb+legördülő), és a jelvény mind ugyanabban az egy szintű flex-sorban vannak, egységes `gap-3` térközzel — mivel a `detailContent` React-fragmentként (nem külön wrapper divként) ereszkedik bele a szülő flex-sorba, a benne lévő elemek (kód, cím, lábjegyzet, vagy javaslat-gomb+legördülő) automatikusan ugyanazt az egységes térközt kapják, mint a szint száma és a jelvény.

**Tesztelve:** böngészőben (asztali 1280px, mobil 375px, világos + sötét mód) — a javaslat-gomb kattintásra azonnal alkalmazza magát mindkét nézetben, a halvány lime háttér látszik, a térközök egyenletesek, "más videó" felirat helyesen jelenik meg, a teljes javaslat-cím kifér asztalin/tableten, mobilon csak lenyitás után látszik a teljes szöveg (összecsukva csak "javasolt [kód]"). Nincs konzol-hiba egy friss lapon.

## 2026.08.27. — Valódi rács-igazítás, utólagos javítás gomb, "limitációk"

Marci visszajelzése az előző körre: az egyenletes térköz (flex + gap) még mindig nem elég, "most balra zárt az egész" — valódi táblázat-szerű, OSZLOPONKÉNTI igazítást kért: a szintek egymás alatt, a számkódok egymás alatt, a címek kezdetei egymás alatt, az állapot-gombok bal széle is egymás alatt. Emellett két új funkciót kért: (1) egy már kiosztott videó utólagos javítási lehetősége, de csak a 2 legutóbb kiosztott szintre visszamenőleg (piros "javítás" gombbal), a korábbiak véletlen átírásának elkerülésére; (2) az "ügyfél jellemzői" cím átnevezése "limitációk"-ra.

**Megvalósítás:**
- `.level-row-grid`: valódi CSS Grid, 4 fix oszloppal (`5.5rem 4.5rem 1fr auto`, `column-gap: 1.5rem`) a korábbi flex+gap megoldás helyett. Lezárt szintnél a kód és a cím külön (2., ill. 3.) oszlopba kerül; kiosztásra várónál/zároltnál a 2-3. oszlop összevonva, mert azok tartalma (javaslat-gomb+legördülő, ill. "—") nem bontható kód/cím párra. A jelvény mindig a 4. oszlopban — így minden sorban azonos x-pozícióban kezdődik, függetlenül attól, hogy a jelvény szövege ("KIOSZTVA" vs. "KIOSZTÁSRA VÁR" vs. "MÉG NEM KIOSZTHATÓ") milyen hosszú.
- **Utólagos javítás:** a szülő komponens minden "kozben" módú kliensnél kiszámolja az utolsó 2 lezárt szint sorszámát (`levels.filter(lezart).slice(-2)`), és csak ezekhez ad `onAssign`-t és `editable`-t a `LevelRow`-nak. Az érintett soroknál egy piros `.btn-fyb-danger` "javítás" gomb jelenik meg a jelvény mellett; kattintásra a kód+cím helyén megjelenik a "más videó" legördülő (a `VideoPickerInline` újrahasznosításával, javaslat nélkül), amivel felülírható a korábbi választás. Az "ablak" mindig a legutóbbi 2-höz kötött — új kiosztással a legrégebbi kikerül a javítható körből.
- Új `.btn-fyb-danger` CSS osztály (a már meglévő `--color-danger` — "semleges piros/korall" — tokent használva, ami eddig sehol nem volt bevezetve a komponensekben).
- "ügyfél jellemzői" → "limitációk" a panel címében.

**Tesztelve:** böngészőben (asztali 1280px, mobil 375px, világos + sötét mód) — az oszlopok pontosan igazodnak minden sorban; a "javítás" gomb csak a 2 legutóbbi lezárt szinten jelenik meg, egy 3. kiosztás után az 1. szintről el is tűnik (élesben kipróbálva: Gábornál 1-2. szint kiosztva → mindkettőn javítás; 3. szint is kiosztva → csak 2-3. szinten javítás, az 1.-en már nem); a javítás gombra kattintva a legördülőből választott új videó azonnal frissíti a sort, a lábjegyzet megmarad; mobilon lenyitva ugyanez működik. Nincs konzol-hiba egy friss lapon.

## 2026.08.27. — Mobil finomítások: legördülő túlnyúlás, indokolatlan térköz

Marci két mobil-specifikus hibát jelzett: (1) a "más videó" legördülő menü kilóg balra a kártyából (nem fér bele a keretbe); (2) az összecsukott sorban az "1. szint" + kód szorosan egymás mellett van, utána egy indokolatlan méretű üres térköz, majd jobb szélen a pipa-ikon.

**Ok és javítás — legördülő túlnyúlás:** a `.level-select-menu` alapból jobbról-kinőve nyílik (`right:0; left:auto`), ami a lap-fejléces dropdownoknál (ügyfél-választó a jobb felső sarokban) helyes, mert azok jellemzően a sor jobb szélén ülnek. A `VideoPickerInline` viszont a szint-sorok BAL oldalán jelenik meg — jobbról-kinövő menüvel ez keskeny mobil-kártyán balra túlnyúlik. Javítva egy mobil-specifikus felülírással: `@media (max-width: 991.98px) { .level-row .level-select-menu { left: 0; right: auto; } }` — csak a szint-sorokba ágyazott legördülőket érinti, a lap-fejléces dropdownokat nem.

**Ok és javítás — indokolatlan térköz:** az összecsukott mobil sor korábban `justify-content: space-between`-t használt egy bal oldali szöveg-csoport és egy jobbra tolt `LevelDot` között — ez pont azt a fajta "nagy rés a jelvény előtt" hibát reprodukálta, amit az asztali nézetnél már egyszer kijavítottunk, csak itt a mobil összecsukott fejlécben maradt bent. Javítva: a `justify-content: space-between` eltávolítva, a szint száma, a kód/javaslat és az ikon most egy közös, egységes `gap-2` térközű sorban vannak.

**Tesztelve:** mobil (375px), Kovács Gábor kliensnél — a "3. szint" kinyitva, "más videó" legördülő megnyitva: a menü teljes egészében a kártyán belül marad (`left: 32px, right: 288px` egy 375px széles nézetben). Az "1. szint" javítás-legördülője is ugyanígy ellenőrizve. Az összecsukott sorok most szorosan, egyenletes térközzel jelenítik meg a szint számát, kódját és az ikont, nincs több üres rés középen. Nincs konzol-hiba egy friss lapon.

## 2026.08.27. — Állapot-gombok egyenlő szélessége, mobil "sorkizárás" pontosítva

Marci: az asztali nézet elrendezése rendben van, egy kis módosítást kér — az állapot-gombok/jelvények szélessége mind igazodjon a leghosszabb felirathoz ("még nem kiosztható"), pixelpontosan. A mobil nézetnél viszont visszajelezte, hogy az előző körben adott javítás túllőtt a célon: nem azt szerette volna, hogy minden elem balra tömörödjön, hanem "sorkizárt" elrendezést — elem a sor elején, elem a végén, a köztes elem(ek) arányosan elosztva köztük.

**Ok — állapot-gombok eltérő szélessége:** minden `LevelRow` a saját, független CSS Grid kontextusát rendereli (`.level-row-grid`), így a 4. (állapot) oszlop korábbi `auto` szélessége SORONKÉNT külön számolódott a sor saját tartalmához — ezért lett a "kiosztva + javítás" ≈166px, a "kiosztásra vár" ≈140px, a "még nem kiosztható" ≈176px, mindhárom eltérő.

**Javítás:** a 4. oszlop fix `11rem`-re állítva (a mért ~176px-es "még nem kiosztható" szélességhez igazítva). A "kiosztva + javítás" kombináció `justify-content: space-between`-nel tölti ki ezt a fix szélességet (jelvény balra, gomb jobbra); az önmagában álló jelvények `flex:1; text-align:center`-rel nyúlnak a teljes szélességre. Ellenőrizve JS-mérésekkel: mind az 5 sor állapot-oszlopa pontosan 176px széles.

**Ok — mobil "balra tömörítés":** az előző körben a "nagy rés" panaszra válaszul teljesen töröltem a `justify-content: space-between`-t a mobil összecsukott sorból, ehelyett mindent egy egységes `gap-2`-vel balra tömörítettem. Ez túllépte a kért javítást — Marci valójában a "sorkizárt" elvet akarta megtartani (elem a sor elején ÉS végén), csak a köztes elosztást akarta arányosabbá tenni, nem az egész elvet megszüntetni.

**Javítás:** a mobil sor `justify-content: space-between` visszaállítva, DE a szint száma, a kód/javaslat-szöveg és az ikon most 3 KÜLÖN, azonos szintű flex-gyermek (nem egy összevont "szöveg + ikon" 2-elemes csoportosítás, mint korábban) — így a rendelkezésre álló hely 2 (közel) egyenlő résre oszlik a 3 elem között, nem egyetlen nagy résre 2 csoport között. JS-méréssel ellenőrizve: "1. szint" a sor bal szélén (x=0), az ikon a jobb szélén (x=rowWidth), a kód köztük, arányosan.

**Tesztelve:** asztali (1280px) és mobil (375px), világos + sötét mód — mind az 5 sor állapot-oszlopa azonos szélességű asztalin; a "javítás" mód alatt (amikor nincs gomb) az önmagában álló jelvény is helyesen kitölti a teljes oszlopszélességet; mobilon a sorkizárt elrendezés JS-méréssel megerősítve. Nincs konzol-hiba egy friss lapon.

## 2026.08.27. — Kiosztások lezárva, "limitációk" mentés/módosítás, sötét mód kontraszt-átvizsgálás

Marci visszajelzése: a GYT-videókiosztás oldal kiosztásai/elrendezései minden nézetben tökéletesek, ez **lezárva**. Emellett három új kérés: (1) a "limitációk" dobozhoz egy "mentés" gomb, ami zárolja a kapcsolókat és "módosítás"-ra vált, a doboz becsukásakor pedig automatikusan mentsen; (2) sötét módban több dobozhatár/gombhatár nem látszik — ezt Marci a világos/sötét mód közti eltérő érzékelhetőségi küszöbbel indokolta ("világos módban egy kis árnyalat-különbség is látszik, sötétben nagyobb kell"); (3) az egész oldal sötét módjának teljes átvizsgálása (minden gomb, dobozhatár, felirat), esztétikus javítással.

**Megvalósítás — mentés/módosítás zárolás:**
- `VariablesPanel` új `locked`/`onLockedChange` propokat kapott; a szülő (`GytVideokiosztas`) kliensenként külön tárolja a zárolás-állapotot (`variablesLockedByClient`, alapból mindenkinél `true` — a panel mindig zárolva nyílik).
- Minden `TraitRow` pirula-kapcsoló gombja `disabled={locked}`; a panel alján egy gomb: zárolt állapotban "módosítás" (outline stílus), feloldva "mentés" (primary stílus) — kattintásra `onLockedChange(!locked)`.
- A panel fejlécére kattintva nyit/csuk; **becsukáskor, ha épp fel volt oldva (nincs elmentve), automatikusan zárol** (`onLockedChange(true)`), hogy ne maradjon szerkeszthető állapot a panel elrejtése után.
- **Hiba, amit menet közben találtam és javítottam:** a becsukás-logikát először a `setExpanded` funkcionális updaterébe ágyaztam (`setExpanded((e) => { ...; onLockedChange(true); return next })`) — ez a React "Cannot update a component while rendering a different component" hibáját/figyelmeztetését váltotta ki, mert a szülő state-jét frissítő hívás a gyermek renderelése KÖZBEN, egy setState-updateren belülről futott. Javítás: a `expanded` értéket a closure-ből olvasva, külön, egymás utáni utasításként hívtam a helyi `setExpanded(next)`-et, majd feltétellel a szülő `onLockedChange(true)`-t — friss lapon ellenőrizve, a hiba megszűnt.
- Új `.auth-tab:disabled` CSS szabály (`opacity: 0.55; cursor: not-allowed;`) — a zárolt panel pirula-kapcsolóit vizuálisan is egyértelműen inaktívvá teszi.

**Sötét mód kontraszt-átvizsgálás — gyökér-ok:** a `theme.css` sötét-mód blokkjában `--color-bg-alt` és `--color-surface` színe véletlenül azonos volt (`#212F3F`), ezért minden erre épülő, kártyán belüli elem (jelvény-háttér, pirula-sáv) színben megegyezett a kártya hátterével, tehát láthatatlan volt. Ezt JS-ben `getComputedStyle`-lal mért, egyező RGB-értékekkel erősítettem meg, nem csak vizuálisan. **Mivel ez egy megosztott design-token, nem oldal-specifikus CSS, a javítás is token-szinten történt** (`theme.css`), ami minden oldalra kihat, nem csak a GYT-videókiosztásra.

**Megvalósítás — token-javítás:**
- `--color-bg-alt: #212F3F` → `#2C3E52`, `--color-border: #2E3D4F` → `#44586F` — mostantól szigorúan lépcsőzetes: `--color-bg` \< `--color-surface` \< `--color-bg-alt` \< `--color-border`, minden szomszédos pár jól megkülönböztethető.
- Új szabály: `html[data-theme='dark'] .card-fyb { border: 1px solid var(--color-border); }` — sötét módban a sima kártyák `box-shadow`-ja önmagában nem ad látható elhatárolást egy már sötét oldalháttéren, ezért explicit szegélyt kaptak.

**Tesztelve (regressziós ellenőrzéssel, mivel a token-javítás globális):** böngészőben, friss lapokon, sötét módban (`localStorage.setItem('fyb-theme','dark')` + navigálás, mert a közvetlen `data-theme` attribútum-állítás felülíródik az induló szkript által) — a GYT-videókiosztás oldal minden státusz-jelvénye, gombja, doboz-határa és az "auth-tab" pirula-váltói most jól láthatóak mindkét ("kozben" és "utana") módban, asztali és mobil nézetben egyaránt. Regressziós spot-check a Főoldalon (hero, "kinek segítünk" kártyák, folyamat-lépések, "nem csak mi mondjuk" idézet-kártya, CTA-gomb) és a Bejelentkezés oldalon (form-kártya, mezők, fül-váltó) — mindkettő rendben, nincs vizuális törés a token-változástól. `npm run build` hibamentes.

## 2026.08.27. — Valódi teszt-belépési lehetőség (ÜF + GYT)

Marci kérte, hogy legyen két konkrét, kipróbálható teszt-fiók a Belépés oldalon: **Példa Béla** (`peldabela@peldabela.hu`) mint teszt-ügyfél, és **Kollé Gábor** (`kollega@kollega.hu`) mint teszt-gyógytornász — mindkettő úgy, hogy a megfelelő szerepkör felületére navigáljon be.

**Ok, hogy eddig ez nem működött:** a Belépés (`Belepes.tsx`) form eddig tisztán UI-vázlat volt — bármilyen e-mail/jelszó megadásával "sikeresen bejelentkeztél" üzenetet mutatott, és mindig ugyanoda (`/gyakorlatok`) irányított; a beviteli mezők nem is voltak kontrollált React state-hez kötve. Mivel a projektnek nincs adatbázisa/valódi hitelesítése (UI-terv, nem működő rendszer), két konkrét, kódba égetett teszt-fiókkal old­ottuk meg a szerepkör-alapú útvonalválasztást.

**Megvalósítás:**
- `Belepes.tsx`: `TEST_ACCOUNTS` map (e-mail → `{name, role}`) a két megadott fiókkal. Bejelentkezéskor a beírt e-mail (kisbetűsítve, space nélkül) ezekhez van illesztve; egyezés esetén a session (`{name, role}`) `localStorage`-be kerül (`fyb-session` kulcs, ugyanaz a minta, mint a `fyb-theme`-nél), és a sikeres-képernyő a szerepkörnek megfelelő szöveggel/linkkel jelenik meg (ÜF → "a gyakorlataimhoz" / `/gyakorlatok`, GYT → "a videókiosztáshoz" / `/gyt/videokiosztas`). Nem egyező e-mailnél piros hibaszöveg jelenik meg, és a form a helyén marad. A form alján egy tájékoztató sor mutatja mindkét teszt-fiók e-mail címét (a jelszó bármi lehet, nincs valódi ellenőrzés).
- Regisztrációnál (mivel csak ÜF regisztrálhat, GYT-fiókot nem itt hoznak létre) a megadott név kerül a session-be, `role: 'ugyfel'`-lel.
- `AppLayout.tsx`: új `role` prop (`'ugyfel' | 'gyt'`); mountoláskor beolvassa a `fyb-session`-t, és ha a session szerepköre egyezik a layout szerepkörével, a session nevét mutatja a topbar/sidebar köszöntésben ("Szia, ...!") — egyébként a korábbi statikus alapértelmezés (`Péter`/`Judit`) marad, hogy a bejelentkezés kihagyásával (közvetlen URL-lel) történő böngészés is működjön, ahogy eddig.
- `App.tsx`: a két `AppLayout`-routecsoport (ÜF, GYT) mostantól `role="ugyfel"`, ill. `role="gyt"` propot is kap.

**Tesztelve böngészőben:** `peldabela@peldabela.hu` → "sikeresen bejelentkeztél, Példa Béla" → gyakorlatok oldal, sidebar "Szia, Példa Béla!"; `kollega@kollega.hu` → "sikeresen bejelentkeztél, Kollé Gábor" → videókiosztás oldal, sidebar "Szia, Kollé Gábor!"; ismeretlen e-mail → piros hibaüzenet, marad a form. `npm run build` hibamentes.

## 2026.08.27. — Belépés után egyenesen a felület, sötét mód második korrekciós kör

Marci két dolgot kért: (1) a bejelentkezés/regisztráció utáni köztes "sikeresen bejelentkeztél" doboz (gombbal) felesleges — a belépés egyenesen a webapp-felületet nyissa meg; (2) sötét módban a "limitációk" felirat legyen fehér, és további kontraszt-korrekció kell: vastagabb dobozhatár-vonalak, erősebb derengés a kiemelt (accent) kártyák mögött, és a sötétkék hátterű gombok/dobozok (pl. legördülők) jobban váljanak el az alap háttértől.

**Megvalósítás — köztes doboz eltávolítása:** `Belepes.tsx`-ben a `session`/sikeres-képernyő state és JSX törölve; `handleLogin`/`handleRegister` most `useNavigate()`-tel közvetlenül a szerepkörnek megfelelő útvonalra navigál (`/gyakorlatok` ill. `/gyt/videokiosztas`), a `fyb-session` mentése után. A `ROLE_TARGET` szöveges objektum egyszerű `ROLE_PATH` útvonal-térképre cserélve, mivel a köztes szöveg/gomb-címke már nem kell.

**Megvalósítás — "limitációk" fehér szöveg:** a hiba oka: a panel fejléce egy natív `<button>`, aminek nincs explicit `color`-a — a böngésző alapértelmezett UA-stílusa (fekete) érvényesült a rajta belüli `<strong>`-re és ikonra is, mert a `<button>` elem NEM örökli automatikusan a szülő szövegszínét (ellentétben a legtöbb más elemmel), ha nincs `.btn`/`.btn-fyb` osztálya, ami ezt expliciten beállítaná. JS-sel (`getComputedStyle`) megerősítve: a felirat tényleges színe `rgb(0,0,0)` volt, világos módban ez véletlenül belesimult, sötét módban viszont láthatatlanná vált a navy háttéren. Javítás: a fejléc-gombra explicit `color: 'var(--color-text)'` inline stílus — a `<strong>` és az ikon (currentColor-alapú maszk) is ebből örököl. Átvizsgálva a többi natív, osztály nélküli `<button>`-t is (`background:'none'; border:'none'` minta) — ez volt az egyetlen ilyen előfordulás a kódbázisban.

**Megvalósítás — sötét mód, második kontraszt-kör:**
- `theme.css`: `--color-surface` (`#212F3F` → `#263A50`), `--color-bg-alt` (`#2C3E52` → `#33475F`), `--color-border` (`#44586F` → `#5A7592`) — a lépcsőzetes skála (bg < surface < bg-alt < border) lépésközei nagyobbra nyitva, hogy a felületi (surface) hátterű elemek (pl. legördülők) jobban elváljanak az alap navy háttértől.
- `.card-fyb` sötét módú szegélye 1px → 2px.
- `.card-fyb-accent` / `.process-step .card-fyb` sötét módú szegélye 1px → 2px, a derengő `box-shadow` blur/opacitása 28px/0.14 → 40px/0.24-re erősítve.
- Új sötét-mód szabályok: `.level-select-toggle`/`.level-select-menu` szegélye 2px, `.locked-card` szaggatott szegélye 3px, `.app-sidebar` jobb szegélye és `.app-topbar` alsó szegélye 2px.

**Tesztelve böngészőben:** mindkét teszt-fiókkal bejelentkezve a form közvetlenül a megfelelő app-felületre navigál, köztes doboz nélkül. Sötét módban a "limitációk" felirat számítva `rgb(248, 249, 250)` (offwhite) — JS-mérésekkel megerősítve. A kártyák, legördülők, oldalsáv és felső sáv szegélyei vizuálisan és JS-méréssel is vastagabbak/láthatóbbak; a `.card-fyb-accent` derengés JS-mérve `40px 8px rgba(95,211,188,0.24)`. `npm run build` hibamentes.

## 2026.08.27. — GYT-oldal: ügyfél-választás első lépésként, minden almenü ehhez igazodik

Marci kérése: a GYT felületén az ELSŐ lépés legyen az ügyfél kiválasztása, és minden további almenü (videókiosztás, dokumentáció stb.) már a kiválasztott ügyféllel foglalkozzon — ne a videókiosztás oldal saját, beágyazott legördülőjével lehessen csak ügyfelet váltani.

**Egyeztetés Marcival (AskUserQuestion):** (1) az ügyfél-választó önálló menüpont + kezdőlap legyen, a sidebar-ból bármikor elérhető maradjon (nem egyszeri, bejelentkezés utáni kapu) — így napközben, kijelentkezés nélkül lehet ügyfelet váltani; (2) a választó-listán soronként csak a név szerepeljen, állapot-összegzés nélkül.

**Megvalósítás:**
- **Adat-kiszervezés:** a korábban a `GytVideokiosztas.tsx`-be zárt `clients` tömb, `Client`/`GytLevel`/`LevelState` típusok, `codeLabel()` és `initialVariables` átkerültek egy önálló, megosztott modulba (`src/data/gytClients.ts`) — így más GYT-oldali oldal (most az új ügyfél-lista, később a dokumentáció/munkafüzet stb.) is hivatkozhat ugyanarra az ügyfél-adatra, egy forrásból.
- **Kiválasztott ügyfél megosztása:** `getSelectedClientId()`/`setSelectedClientId()` — `localStorage` (`fyb-gyt-client` kulcs), ugyanaz a perzisztencia-minta, mint a `fyb-theme`/`fyb-session`-nél. Hiányzó/érvénytelen kulcs esetén az első kliensre (`clients[0].id`) esik vissza — így egy közvetlen URL-lel érkező, még nem választott GYT sem kap üres/hibás állapotot.
- **Új oldal — `GytUgyfelek.tsx` (`/gyt/ugyfelek`):** egyszerű, kattintható névlista (`.card-fyb` + `.module-item` minta újrahasznosítva, kezdőbetű-jelvénnyel) — kattintásra elmenti a választást és a videókiosztás oldalra navigál. Ez lett az ÚJ landolóoldal GYT-bejelentkezés után (`Belepes.tsx` `ROLE_PATH.gyt`: `/gyt/videokiosztas` → `/gyt/ugyfelek`), ÉS egy önálló, mindig elérhető sidebar-menüpont (`ügyfeleim`, első helyen, `ikon_kezdolap.svg`) — nem egyszeri kapu, bármikor visszaléphet ide a GYT másik ügyfelet választani.
- **`GytVideokiosztas.tsx` egyszerűsítve:** a korábbi, oldalon belüli ügyfél-választó legördülő (saját state, kattintás-kívülre-zárás logika) törölve; a `clientId` most `getSelectedClientId()`-ból inicializálódik (a komponens minden új mountnál — pl. "ügyfeleim"-ből visszanavigálva — újraolvassa). A fejlécben az ügyfél neve helyette egy kattintható "[Név] · váltás" gomb, ami az `/gyt/ugyfelek` listára navigál vissza.

**Buktató, amit menet közben találtunk:** a `VariablesPanel` típusaihoz szükséges `ClientVariables` importot a kiszervezés közben véletlenül eltávolítottam (a `codeLabel`/`initialVariables` importja mellett) — `tsc` build hibát adott (`Cannot find name 'ClientVariables'`), egy hiányzó import visszapótlásával azonnal javítva.

**Tesztelve böngészőben:** GYT-belépés után egyenesen az "ügyfeleim" lista jelenik meg (nem a videókiosztás); Kovács Gábor kiválasztása a "kozben" módú listáját tölti be helyesen; "· váltás" gombbal vissza az ügyfél-listára; Péter kiválasztása a "utana" módú tömeges kiosztást tölti be helyesen; `localStorage` törlése + közvetlen `/gyt/videokiosztas` URL-lel érkezés az első ügyfélre (Péter) esik vissza hiba nélkül. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — "váltás" gomb törölve, keresőmező az "ügyfeleim" oldalon

Marci visszajelzése: a videókiosztás fejlécében lévő "[Név] · váltás" gomb felesleges (a sidebar "ügyfeleim" menüpontja már biztosítja az ügyfél-váltást), és az "ügyfeleim" listán legyen kereső, hogy sok ügyfél esetén gyorsan rá lehessen szűrni egy névre.

**Megvalósítás:**
- `GytVideokiosztas.tsx`: a fejlécbeli kattintható "[Név] · váltás" gomb egyszerű, nem interaktív `<span className="fw-bold">` feliratra cserélve — az ügyfél neve továbbra is látszik (kontextus, kivel dolgozik éppen a GYT), de navigáció/kattintás nélkül. Az ezzel feleslegessé vált `useNavigate` import/hívás törölve.
- `GytUgyfelek.tsx`: új `search` state + `<input type="search">` a lista fölött; a `clients` tömb `.filter()`-rel szűrve (kisbetűsített, ékezet-érzékeny substring-egyezés a névre). Nulla találat esetén "nincs találat" üzenet a lista helyén.

**Tesztelve böngészőben:** "gáb" beírására csak Kovács Gábor marad a listán; értelmetlen keresésre ("xyz") "nincs találat" jelenik meg; a videókiosztás fejlécében az ügyfél neve (pl. "Péter") változatlanul látszik, de gomb/kattintás nélkül. Egy régi (sok korábbi HMR-frissítést átélt) böngészőfülön hamis "useNavigate is not defined" konzolhiba jelent meg — friss fülön megismételve nem reprodukálódott, tehát a megszokott stale HMR-gyorsítótár-hiba volt, nem valós kódhiba. `npm run build` hibamentes.

## 2026.08.27. — Rövidebb kereső, "kijelentkezés" az oldalsáv alján

Marci két apró korrekciót kért: az "ügyfeleim" keresőmező legyen rövidebb (eddig a teljes tartalom-szélességet kitöltötte); az oldalsáv alján lévő, eddig "vissza a főoldalra" feliratú link neve legyen "kijelentkezés".

**Megvalósítás:**
- `GytUgyfelek.tsx`: a keresőmező `max-width: 16rem`-re korlátozva (a `form-control` alapból teljes szélességű lenne).
- `AppLayout.tsx` (közös komponens, ÜF és GYT oldalsávra egyaránt hat): a link felirata "kijelentkezés"-re változott. Mivel ez a felirat már valódi kijelentkezést sugall, a kattintás nemcsak a főoldalra navigál, hanem törli a munkamenet-állapotot is (`localStorage` `fyb-session` és `fyb-gyt-client` kulcsok) — így egy következő belépés/oldal-látogatás nem az előző (bejelentkezett vagy kiválasztott) személy adataival indul, hanem az alapértelmezett/választás előtti állapottal.

**Tesztelve böngészőben:** a keresőmező szélessége JS-mérve pontosan 256px (16rem); "kijelentkezés"-re kattintva a `fyb-session` és `fyb-gyt-client` kulcsok törlődnek, és az oldal a főoldalra navigál. `npm run build` hibamentes.

## 2026.08.27. — App-belüli logó ne navigáljon, "Szia, név" a mobil fejlécbe középre

Marci két korrekciót kért: (1) bejelentkezve (az app-felületen belül) a Fix Your Back logóra kattintva ne történjen semmi — eddig a "/" főoldalra navigált, ami az app-vázból (AppLayout) kiléptetett, ez a felhasználó számára kijelentkezésnek tűnt; (2) a "Szia, [név]!" köszöntés kerüljön be a mobil fejlécbe, a logó és a hamburgermenü közé, középre — más nézetekben (tablet, asztali) maradjon csak az oldalsávban, ahogy eddig is.

**Megvalósítás:**
- `AppLayout.tsx`: a mobil fejléc és az oldalsáv tetején lévő logó mindkét előfordulása `<Link to="/">`-ból egyszerű, nem interaktív `<div className="brand-logo">`-ra cserélve (az oldalsávi példánynál az `onClick={() => setOpen(false)}` is törölve) — kattintásra tényleg semmi nem történik, sem navigáció, sem menü-bezárás.
- A korábban a fejléc-sor ALATT, külön sorban lévő `.app-topbar-greeting` a sorba (`.app-topbar-row`) került, a logó és a hamburger-gomb közé.
- `components.css`: `.app-topbar-row` flex+space-between helyett 3 oszlopos rács (`grid-template-columns: 1fr auto 1fr`) — a logó és a hamburger-gomb egyenlő "1fr" oszlopokban van, a köztük lévő auto-szélességű oszlopban a köszöntés így optikailag középre kerül. **Buktató:** először `minmax(0, 1fr)`-rel próbáltam matematikailag PONTOSAN egyenlő oszlopszélességet kikényszeríteni — ez azonban a logó (két soros "FIX YOUR BACK" felirat) természetes szélessége alá szorította a logó oszlopát 375px-es mobil nézetben, és a logó képe rálógott a köszöntés szövegére. Visszaállítva sima `1fr auto 1fr`-re (a fr-oszlopok implicit tartalom-alapú minimumával) — ez nem matematikailag pixelpontos közép (JS-méréssel ~12px eltérés egy 335px széles sorban, kb. 3,6%), de nincs átfedés, és a szem számára gyakorlatilag középen van.

**Tesztelve böngészőben:** mobil (375px) nézetben a logóra kattintva nem történik semmi (a `<div>`-nek nincs `href`-je); "Szia, Judit!" jól láthatóan, átfedés nélkül a logó és a hamburger között ül; asztali (1280px) nézetben a fejléc-sor egyáltalán nem jelenik meg (`d-lg-none`), a köszöntés csak az oldalsávban látszik, ahogy eddig is. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — SALES belépési oldal (3. szerepkör)

Marci kérése: hozzuk létre a SALES (értékesítő) belépési oldalát. A `Projket specifikáció.md` szerint a SALES feladata: "az ÜF-et GYT-hez rendeli" — ez a projekt 3. szerepköre az ÜF és a GYT mellett.

**Egyeztetés Marcival (AskUserQuestion):** ebben a körben csak a belépési pont és egy helykitöltő kezdőlap készül el (a "hamarosan" mintát követve, mint a GYT lakatos, még nem kész almenüinél) — a tényleges ÜF→GYT hozzárendelő lista egy következő körben készül.

**Megvalósítás:**
- Új teszt-fiók: **`ertekes@ertekes.hu`** → Értékes Eszter, `role: 'sales'` — a `Belepes.tsx` `TEST_ACCOUNTS`/`ROLE_PATH` bővítve, a hibaüzenet és a form alatti tájékoztató szöveg is frissítve mindhárom teszt-fiókkal.
- `AppLayout.tsx`: a `role` prop típusa `'ugyfel' | 'gyt'` → `'ugyfel' | 'gyt' | 'sales'`-re bővítve (a `sessionName()` segédfüggvénnyel együtt), hogy a session-alapú névfelismerés a SALES-re is működjön.
- Új oldal, `SalesHozzarendeles.tsx` (`/sales/hozzarendeles`) — egyetlen `.locked-card` "hamarosan" üzenettel (ugyanaz a vizuális minta, mint a GYT-oldal "az együttműködés lezárult" dobozánál), amíg a tényleges hozzárendelő funkció el nem készül.
- `App.tsx`: új route-csoport (`AppLayout navItems={salesNavItems} userName="Eszter" role="sales"`), a `salesNavItems` egyelőre egyetlen aktív menüpontot tartalmaz ("hozzárendelés", `ikon_plusz.svg`) — a spec egyelőre nem sorol fel több SALES-specifikus almenüt, ezért nem találtunk ki továbbiakat.

**Tesztelve böngészőben:** `ertekes@ertekes.hu` bejelentkezés → egyenesen a "ügyfél–GYT hozzárendelés" placeholder oldalra navigál, mobil fejlécben "Szia, Értékes Eszter!" középen, asztali nézetben az oldalsávban ugyanez, egyetlen "hozzárendelés" menüponttal; "kijelentkezés" a session-t helyesen törli. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — ADMIN belépési oldal (4. szerepkör)

Marci kérése: készítsük el az ADMIN oldalát. A specifikáció szerint az ADMIN "mindent lát" — a projekt negyedik (és egyben utolsó) szerepköre az ÜF, GYT és SALES mellett. Ugyanazt a mintát követtem, mint a SALES-nél: teszt-belépés + helykitöltő kezdőlap, a tényleges "mindent látó" áttekintő funkció (összes ügyfél/GYT/SALES egy nézetben) egy következő körre halasztva — nem kellett újra megkérdezni, mivel ez már az előző körben egyeztetett, bevált minta.

**Megvalósítás:**
- Új teszt-fiók: **`admin@admin.hu`** → Admin Anna, `role: 'admin'` → `/admin/attekintes`. `Belepes.tsx` `TEST_ACCOUNTS`/`ROLE_PATH`/hibaüzenet/tájékoztató szöveg mind a 4 teszt-fiókkal bővítve.
- `AppLayout.tsx` `role` típusa `'ugyfel' | 'gyt' | 'sales'` → `+ 'admin'`.
- Új oldal, `AdminAttekintes.tsx` (`/admin/attekintes`) — ugyanaz a `.locked-card` "hamarosan" minta, mint a SALES placeholder oldalánál.
- `App.tsx`: új route-csoport (`AppLayout navItems={adminNavItems} userName="Anna" role="admin"`), `adminNavItems` egyelőre egyetlen aktív menüponttal ("áttekintés", újrahasznosítva az `ikon_kezdolap.svg`-t, mint a GYT "ügyfeleim" menüpontjánál).

**Mellékes megfigyelés (nem hiba, csak visszaigazolás):** az "Admin Anna" hosszabb név, mint a korábbi tesztnevek — a mobil fejléc középső oszlopán a korábban (a "Szia, [név]!" középre-igazítás körében) bevezetett `white-space: nowrap; overflow: hidden; text-overflow: ellipsis` szabály itt élesben is helyesen működött, "Szia, Admin A…"-ra vágva a szöveget túlcsordulás/tördelés helyett.

**Tesztelve böngészőben:** `admin@admin.hu` bejelentkezés → egyenesen az "áttekintés" placeholder oldalra navigál, asztali és mobil nézetben egyaránt helyesen; "kijelentkezés" a session-t törli. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — SALES oldal belseje: ügyfél–GYT hozzárendelés

Marci kérése: dolgozzuk ki a SALES oldal (eddig "hamarosan" placeholder) tényleges tartalmát — a specifikáció szerinti fő SALES-funkciót, az ÜF-ek GYT-hez rendelését.

**Adatmodell:** új `src/data/salesClients.ts` — `GYT_STAFF` (3 fős demó gyógytornász-lista: Kollé Gábor, Nagy Réka, Tóth Bence — ez a projekt első helye, ahol több GYT is szerepel, eddig csak egy GYT-teszt-fiók volt) és `initialSalesClients` (5 demó ügyfél: a 3, GYT-oldalon már ismert kliens — Péter, Kovács Gábor, Varga Dániel — mind "Kollé Gábor"-hoz rendelve, a történet-folytonosság kedvéért; plusz 2 ÚJ, még hozzárendelés nélküli demó-ügyfél — Tóth Eszter, Balogh Máté —, hogy legyen mit ténylegesen elvégeznie a SALES-nek).

**Megvalósítás (`SalesHozzarendeles.tsx`):**
- Fejléc alatt egy mondat mutatja, hány ügyfél vár még hozzárendelésre (`0` esetén más szöveg: "minden ügyfélhez tartozik gyógytornász").
- Keresőmező (a GYT "ügyfeleim" mintájával azonos: `max-width: 16rem`, valós idejű névszűrés, "nincs találat" üres állapot).
- Minden ügyfél egy sorban: név + `.status-chip` (`--pending` "vár hozzárendelésre" / `--done` "hozzárendelve"), jobb oldalt egy `GytPicker` legördülő (a `.level-select`/`.level-select-toggle`/`.level-select-menu` osztályok újrahasznosításával, a `VideoPickerRow` GYT-oldali mintájára) a GYT kiválasztásához/módosításához.
- **A hozzárendelésre váró ügyfelek a lista tetejére rendezve** — ez a SALES napi prioritása, nem az eredeti (adatbeviteli) sorrend.

**Tesztelve böngészőben:** asztali (1280px) és mobil (375px) nézetben is — a legördülő helyesen felsorolja mindhárom GYT-t; egy GYT kiválasztása azonnal frissíti a sort ("hozzárendelve" jelvényre vált, a névre a kiválasztott GYT kerül, a fejléc alatti számláló csökken, a sor a lista végére kerül a következő renderkor); keresés "péter"-re csak Pétert mutatja. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — SALES oldal: teljes ügyfél-felvételi űrlap

Marci pontosította a SALES oldal felépítését: legyen egy beviteli űrlap ezekkel a mezőkkel — név, e-mail, telefonszám, kezdő időpont, gyógytornász, befizetett (utóbbi egy kapcsoló/toggle). Kiegészítés: a kezdő időpont csak akkor jelenjen meg a gyógytornász naptárában, ha az ügyfél már fizetett — ez egy jövőbeli, még nem épített GYT-funkció (a "kapacitás" almenü, ami egyelőre lakatos) üzleti szabálya, amit itt dokumentumként/jövőbeli megkötésként rögzítettünk, nem egy ma megépített naptár-nézetként.

**Megvalósítás:**
- **Adatmodell bővítve** (`salesClients.ts`): a `SalesClient` típus 3 új mezővel: `email`, `phone`, `startTime` (datetime-local string), `paid` (boolean). Az 5 meglévő demó-ügyfél kitöltve plauzibilis adatokkal; **Varga Dánielnél tudatosan `assignedGyt` KIOSZTVA, de `paid: false`** — ez mutatja be a leírt üzleti szabály harmadik, köztes állapotát (van GYT, de mégsem látszana a naptárban, amíg nincs fizetve), a "még hozzá sincs rendelve" (Tóth Eszter, Balogh Máté) állapottól elkülönítve.
- **Új `.switch-toggle` CSS komponens** (`components.css`) — ez az első valódi be/ki csúszka-kapcsoló a projektben (a korábbi bináris állapotok, pl. "limitációk" panel "van/nincs" mezői, mind kétgombos szegmens-pirulával (`.auth-tab`) voltak megoldva, nem klasszikus csúszka-kapcsolóval). Rejtett natív `<input type="checkbox">` + vizuális sáv/gomb pár (a "checkbox hack" mintával, `input:checked + .track` szelektorral) — akadálymentesen billentyűzettel is használható, `:focus-visible` kiemeléssel.
- **`SalesHozzarendeles.tsx` átépítve:** a lap tetején egy "új ügyfél felvétele" `.card-fyb-accent` kártya, benne a kért 6 mezős űrlap (2 oszlopos rács asztali nézetben, mobilon egy oszlopban egymás alatt) — név/e-mail/telefonszám natív input, kezdő időpont `datetime-local` input, gyógytornász a meglévő `GytPicker` legördülővel, befizetett az új `SwitchToggle`-lel, alatta magyarázó szöveg a naptár-szabályról. Beküldéskor kötelező a gyógytornász kiválasztása (piros hibaszöveg, ha hiányzik); sikeres beküldés új sort ad a lista tetejére/megfelelő helyére és üríti az űrlapot.
- **A meglévő lista soraiban** a `SwitchToggle` a "fizetve" állapot utólagos módosítására is használható (nem csak az űrlapon, új ügyfél felvételekor), és egy második `.status-chip` jelzi a fizetési állapotot a hozzárendelési állapot mellett.

**Tesztelve böngészőben:** asztali (1280px) és mobil (375px) — új ügyfél (Szabó Rita) felvétele gyógytornász nélkül helyes hibaüzenetet ad; gyógytornász kiválasztása (Nagy Réka) után a beküldés sikeres, az űrlap ürül, az új sor megjelenik a listában "hozzárendelve"/"fizetésre vár" jelvényekkel; a lista soraiban a fizetve-kapcsoló átváltása azonnal frissíti a jelvényt. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — SALES lista egyszerűsítve, "befizetve" kapcsoló megerősítéssel

Marci visszajelzése: a beviteli doboz (az űrlap) jó, de a lista alatta legyen egyszerűbb — soronként csak név, e-mail, gyógytornász, kapcsoló szerepeljen (a két állapot-jelvény törlendő). Emellett új szabály: a "befizetve" kapcsolót be lehet kapcsolni szabadon, de KIkapcsolni csak megerősítés után ("Tényleg nem fizetett be?" felugró ablakkal).

**Megvalósítás — lista egyszerűsítés:** `SalesHozzarendeles.tsx` lista-soraiból törölve mindkét `.status-chip` (hozzárendelés-állapot, fizetés-állapot) — helyettük egyetlen, 4 elemű flex-sor: név (fw-bold, fix min-szélesség az igazításhoz) → e-mail (halvány, kisebb szöveg) → `GytPicker` legördülő → `SwitchToggle`. A hozzárendelésre várók lista tetejére sorolása (rendezési szabály) megmaradt, csak vizuálisan nincs többé jelvény hozzá — a "válassz gyógytornászt" placeholder-szöveg és a lista-pozíció önmagában jelzi az állapotot.

**Megvalósítás — megerősítő ablak:** új, helyben definiált `ConfirmDialog` komponens (`.modal-backdrop-fyb` + `.modal-fyb card-fyb` — ez az első modális ablak a projektben). A kapcsoló `onChange`-e helyett egy `handleTogglePaid(client, next)` függvény fut: ha a kliens jelenleg fizetett (`paid: true`) ÉS a felhasználó ki akarja kapcsolni (`next: false`), a tényleges állapotváltás helyett megnyílik a megerősítő ablak (`unpayTargetId` state); "mégse" bezárja változtatás nélkül, "igen, nem fizetett be" végrehajtja a kikapcsolást és bezárja az ablakot. **Bekapcsolásnál (nem fizetettről fizetettre) nincs megerősítés** — csak a "már fizetett" állapot visszavonása igényel rákérdezést.

**Tervezési döntés, dokumentálva:** ez a szabály csak a LISTA sorainak kapcsolóira vonatkozik (már mentett/létező ügyfelek), NEM az "új ügyfél felvétele" űrlap kapcsolójára — ott még csak egy be nem küldött piszkozat-értéket állítunk, nincs mit "visszavonni".

**Tesztelve böngészőben:** asztali (1280px) és mobil (375px) — a lista sorai most 4 elemesek, jelvények nélkül; egy fizetett ügyfél (Péter) kapcsolójának kikapcsolására felugrik "Tényleg nem fizetett be?"; "mégse" gombra a kapcsoló változatlanul BE marad; újra próbálva "igen, nem fizetett be"-re a kapcsoló ténylegesen KI-ra vált; egy nem fizetett ügyfél (Tóth Eszter) bekapcsolása azonnali, felugró ablak nélkül. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — SALES lista: fejléc-sor, kezdő dátum, GYT már nem módosítható a listán

Marci három pontosítást kért: a listán ne lehessen többé módosítani a hozzárendelt gyógytornászt (az csak az "új ügyfél felvétele" űrlapon dől el); szerepeljen a kezdő dátum is a listában; a lista tetején legyen egy fejléc-sor, ami megnevezi az oszlopokat (Név, Email, Kezdés, Gyógytornász, Befizetett).

**Megvalósítás:**
- A lista soraiban a `GytPicker` (kattintható legördülő) egyszerű, nem interaktív szövegre cserélve — kiosztott gyógytornász esetén annak neve, egyébként "—" (halványabb színnel). A `GytPicker` komponens megmaradt, mert az űrlap gyógytornász-mezője továbbra is ezt használja.
- Új `formatStart()` segédfüggvény: a `datetime-local` nyers értéket ("2026-09-01T10:00") magyaros, pontokkal tagolt formátumra alakítja ("2026.09.01. 10:00").
- Új fejléc-sor a lista tetején (`d-none d-lg-flex` — csak asztali/tablet nézetben jelenik meg, mert mobilon a sorok tördelődnek/wrap-elnek, ahol egy fix oszlop-fejléc félrevezető lenne): "név / email / kezdés / gyógytornász / befizetett" — **kisbetűvel**, a projekt egységes, kisbetűs feliratozási konvenciója szerint (Marci üzenetében a szavak nagybetűvel szerepeltek, de ez a chat-beli írásmód, nem UI-előírás — a `Design jegyzet.md` szerint minden felirat kisbetűs a márkahangban).
- A lista minden sora most 5 oszlopot mutat: név, e-mail, kezdés (formázott dátum), gyógytornász (sima szöveg), kapcsoló (befizetve) — a korábbi `.status-chip`-ek már a múlt körben törölve lettek.

**Tesztelve böngészőben:** asztali (1280px) — a fejléc-sor helyesen felirat­ozza az oszlopokat, a dátumok "ÉÉÉÉ.HH.NN. óó:pp" formában jelennek meg, a gyógytornász-oszlop nem kattintható (nincs `.level-select` a sorban); mobil (375px) — a fejléc-sor helyesen rejtve van, a sorok minden adatot tartalmaznak, olvashatóan tördelve. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — Kötelező mezők, mobil-optimalizált lista, ügyfél-törlés

Marci négy pontosítást kért egyszerre: (1) az "ügyfél felvétele" gomb csak akkor engedje a felvételt, ha minden mező ki van töltve/kiválasztva a "befizetett" kivételével (tehát gyógytornász nélkül ne kerülhessen be senki a listába); (2) mobil nézetben ne jelenjen meg az e-mail, helyette Név+alatta dátum egy blokkban, mellette a gyógytornász neve, mellette pipálható négyzet (a kapcsoló helyett, azonos logikával); (3) mobilon is legyen fejléc-sor: Ügyfél, Gyógytornász, Befizetett; (4) a "Tényleg nem fizetett be?" ablak mintájára legyen egy kuka-ikonos törlési lehetőség a MÉG NEM fizetett ügyfeleknél, saját megerősítő szöveggel: `biztosan törölni szeretnéd "[név]" ügyfelet a rendszerből?`.

**Megvalósítás — kötelező mezők:** a korábbi, csak beküldéskor futó `if (!form.gyt) setError(...)` ellenőrzés helyett egy `formValid` számított érték (`name && email && phone && startTime && gyt` mind kitöltve) — a submit gomb `disabled={!formValid}`, és alatta egy állandó, halvány szöveg jelzi, mi hiányzik még ("a gombhoz minden mezőt ki kell tölteni…"). Új `.btn-fyb:disabled` CSS szabály (`opacity: 0.5; cursor: not-allowed`, hover-transform kikapcsolva) — ez az első helye a projektben, ahol egy `.btn-fyb` letiltott állapotban jelenik meg.

**Megvalósítás — mobil lista-elrendezés:** a lista soraihoz mostantól KÉT külön JSX-blokk tartozik (a GYT-oldali `LevelRow` mintájára): `d-none d-lg-flex` az asztali/tablet sor (változatlan, csak `gap-3` → `gap-2`-re szűkítve, hogy a kuka-ikonnak is jusson hely túlcsordulás nélkül), és egy új `d-flex d-lg-none` mobil sor, ami NEM mutatja az e-mailt — helyette név+dátum egy függőlegesen egymás alatti blokkban, mellette a gyógytornász neve, mellette egy `CheckboxToggle` (natív checkbox, a már meglévő `.form-check-input:checked` márkaszínezéssel, nagyobb, 1.4rem-es tapintható mérettel). **A `CheckboxToggle` ugyanazt a `handleTogglePaid()` függvényt hívja, mint az asztali `SwitchToggle`** — a megerősítés-logika (csak kikapcsoláskor kérdez rá) egységesen érvényesül mindkét vezérlőn.

**Megvalósítás — mobil fejléc:** külön `d-flex d-lg-none` fejléc-sor "ügyfél / gyógytornász / befizetett" felirattal (3 oszlop, a desktop 5-oszlopos fejlécétől eltérően, mert a név+dátum egy blokkba van vonva mobilon).

**Megvalósítás — ügyfél-törlés:** a `ConfirmDialog` általánosítva — mostantól egy `confirmLabel` propot is kap (a megerősítő gomb szövege), és egy `pendingAction: {type: 'unpay'|'delete', client} | null` state dönti el, melyik szöveg/melyik végrehajtandó művelet tartozik hozzá. Új `DeleteButton` komponens — egy 🗑 emoji-alapú, **ideiglenes** gomb (a projekt hivatalos, kézzel rajzolt SVG ikonkészletében nincs kuka-ikon; ha készül hozzá márka-ikon, ezt kell lecserélni), csak a MÉG NEM fizetett ügyfelek sorában jelenik meg (`{!c.paid && <DeleteButton .../>}`), mind az asztali, mind a mobil sorban. Kattintásra a megerősítő ablak Marci által megadott, pontos szövegével nyílik meg; megerősítéskor az ügyfél kikerül a `clients` state tömbből (`filter`).

**Tesztelve böngészőben:** asztali (1280px) — a submit gomb üres/részlegesen kitöltött űrlapnál letiltva (JS-mérve `disabled: true`, `opacity: 0.5`), minden mező kitöltése után engedélyeződik; a kuka-ikon csak a nem fizetett sorokon jelenik meg, kattintásra a pontos "biztosan törölni szeretnéd…" szöveg jelenik meg, megerősítésre az ügyfél eltűnik a listából. Mobil (375px) — nincs e-mail a listában, a checkbox jól látható és tapintható méretű, a "Tényleg nem fizetett be?" ablak ugyanúgy megjelenik a checkbox kikapcsolásakor. **Menet közben talált és javított hiba:** az eredeti `gap-3` térköz a kuka-ikon hozzáadása után a leghosszabb e-mail-es sorban (Tóth Eszter) a sor tartalmát a konténer szélessége fölé tolta, ami miatt a kuka-ikon egy külön sorba tördelődött — `gap-2`-re szűkítve minden sor pontosan egy sorban fér el 900px-es konténer-szélességig. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — Asztali nézet is jelölőnégyzet, saját rajzolt kuka-ikon

Marci két utolsó finomítást kért: az asztali nézetben is a `CheckboxToggle` (pipálható négyzet) jelenjen meg a csúszka-kapcsoló helyett a lista "befizetett" oszlopában (a mobil már ezt kapta az előző körben); és a kuka-ikon ne ideiglenes emoji legyen, hanem a projekt saját, kézzel rajzolt ikon-stílusában készült SVG.

**Megvalósítás — egységes jelölőnégyzet:** az asztali sor `SwitchToggle`-je `CheckboxToggle`-re cserélve — mostantól a lista mindkét nézetben (asztali ÉS mobil) ugyanazt a klasszikus checkbox-vezérlőt használja a "befizetett" mezőhöz, azonos `handleTogglePaid()` logikával. **A `SwitchToggle` komponens megmaradt** — az "új ügyfél felvétele" ŰRLAP saját "befizetett" mezője továbbra is ezt használja (ez egy piszkozat-érték egy még be nem küldött ügyfélhez, nem egy már mentett lista-sor állapota, ezért indokolt, hogy vizuálisan is más maradjon).

**Megvalósítás — kézzel rajzolt kuka-ikon:** új `public/icons/ikon_kuka.svg`, a projekt meglévő 17 hand-drawn ikonjának (pl. `ikon_lakat.svg`, `ikon_naptar.svg`) stílusát követve — `viewBox="0 0 21.7078 21.7078"`, `stroke="currentColor"`, `stroke-width="0.55"`, kerekített vonalvégek/találkozások, enyhén "kézzel rajzolt" (nem tökéletesen geometrikus) koordináták. Az ikon egy kuka-fedelet (fogantyúval), a kuka testét és 2 függőleges bordázó vonalat ábrázol. A `DeleteButton` komponens mostantól a projekt szabványos `Icon` komponensével jeleníti meg (`mask-image` + `currentColor` technika, `color: var(--color-danger)` felülírással), NEM emojiként — így az ikon a többivel azonos vizuális nyelvet követi, és a projekt hivatalos ikonkészletének részévé vált.

**Tesztelve böngészőben:** asztali (1280px) nézetben a "befizetett" oszlop most checkbox-ot mutat (nem csúszkát), a checkbox kikapcsolása a megerősítő ablakot nyitja meg, akárcsak mobilon; a kuka-ikon vizuálisan felismerhető kuka-sziluettként jelenik meg (fedél+fogantyú+test+bordázás), a projekt többi ikonjával megegyező vékony vonalas stílusban, danger-piros színnel. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — SALES lista: valódi rács-igazítás, rövidebb megerősítő gomb

Marci két utolsó pontosítást kért: az azonos típusú elemek (ugyanaz az oszlop különböző sorokban) mindig pontosan egymás alá legyenek igazítva — szövegnél ez a szöveg elejéhez (bal oldalhoz) igazítást jelenti; és a "Tényleg nem fizetett be?" ablak megerősítő gombjának szövege legyen egyszerűbb: "tényleg nem".

**Ok — miért nem igazodtak pontosan az oszlopok eddig:** a lista sorai flexbox + `minWidth` kombinációt használtak (nem valódi CSS Grid) — a `minWidth` csak egy alsó korlát, nem egy tényleges, minden sorban azonos oszlopszélesség. Ha egy sor tartalma (pl. egy hosszabb név vagy e-mail) meghaladta a minWidth-et, az ADOTT sorban minden utána következő elem jobbra tolódott, míg a többi sorban nem — ez pontosan az a hiba, amit a GYT-oldali videókiosztás listánál egy korábbi körben (`.level-row-grid`) már kijavítottunk, csak itt még nem lett átvéve ugyanaz a megoldás.

**Megvalósítás:** két új CSS osztály (`components.css`): `.sales-row-grid` (asztali/tablet, `992px`-től, `grid-template-columns: 9rem 11rem 9rem 8rem 6rem` — név/email/kezdés/gyógytornász/befizetett) és `.sales-row-grid-mobile` (`992px` alatt, `grid-template-columns: 1fr 8rem 4rem` — ügyfél/gyógytornász/befizetett). **Mindkét fejléc-sor ÉS minden adat-sor ugyanazt az osztályt kapja**, így a rács-oszlopok szélessége garantáltan azonos minden sorban (ellentétben a korábbi, soronként külön `minWidth`-del közelített igazítással). A checkbox+kuka-ikon egy közös grid-cellába kerül (belső `d-flex`-szel), mert ez a két elem együtt egy "akció" egységet alkot, nem külön oszlopokat igényel.

**Buktató, amit menet közben találtunk:** a mobil fejléc-sor "gyógytornász" felirata (nagybetűs, félkövér) szélesebb, mint maga az adatsorokban megjelenő tényleges gyógytornász-név (pl. "Kollé Gábor") — az eredetileg tervezett `6rem`-es mobil oszlopszélesség elég volt az adatnak, de nem a saját fejléc-címkéjének, ami emiatt belelógott a "befizetett" fejléc-cellába. Javítva: a mobil középső oszlop `6rem` → `8rem`-re szélesítve. **Tanulság minden további rács-fejlécnél:** a fix oszlopszélességet a LEGHOSSZABB tartalomhoz kell igazítani, ami vagy az adat, vagy a saját fejléc-címke lehet — mindig mindkettőt ellenőrizni kell, nem csak az adatsorokat.

**Megvalósítás — rövidebb gomb:** a "Tényleg nem fizetett be?" ablak megerősítő gombjának szövege `"igen, nem fizetett be"` → `"tényleg nem"`-re rövidítve (a törlés-megerősítés "igen, törlöm" szövege változatlan maradt, azt Marci nem érintette).

**Tesztelve böngészőben:** asztali (1280px) — JS-méréssel minden sor 5 oszlopa pixelpontosan azonos x-pozícióban kezdődik (`[355,511,699,855,995]` minden sorban). Mobil (375px) — a 3 oszlop szintén pixelpontosan illeszkedik minden sorban (`[34,173,277]`), a fejléc-címkék már nem lógnak egymásba; a megerősítő ablak gombja "tényleg nem" szöveggel jelenik meg. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — Lista fejléc-szövegek rövidítve

Marci kérése: a lista fejléc-sorában "gyógytornász" → "gyt", "befizetett" → "fizetve". Csak a lista OSZLOP-FEJLÉCEIT érinti (asztali és mobil fejléc-sor egyaránt) — az "új ügyfél felvétele" ŰRLAP mezőcímkéi ("gyógytornász", "befizetett") változatlanul a teljes szót használják, mivel a Marci kérése kifejezetten "címsor"-ra (a lista fejléc-sorára) vonatkozott, nem az űrlapra.

**Tesztelve böngészőben:** asztali és mobil nézetben egyaránt a lista fejléce most "gyt" és "fizetve" feliratot mutat, az adat-oszlopok (a teljes gyógytornász-nevek, pl. "Kollé Gábor") változatlanul, a korábban rögzített fix oszlopszélességben jelennek meg — a rövidebb fejléc-szöveg nem okoz újabb illesztési problémát (csak ürül a hely a fejléc-cellában, ami harmlessen). Az űrlap mezőcímkéi nem változtak. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — Finomhangolt térközök, élénkpiros kuka-ikon sötét módban

Marci három apró finomítást kért: a checkbox és a kuka-ikon között legyen nagyobb tér; a mobil "ügyfél" és "gyt" oszlop között legyen kisebb; a kuka-ikon sötét módban legyen élénkpiros a jobb kontraszt miatt (a semleges `--color-danger` navy háttéren nem elég feltűnő).

**Megvalósítás:**
- A checkbox+kuka-ikon közös cellájának belső `gap-2` (0.5rem) → `gap-3` (1rem)-re nőtt, mind az asztali, mind a mobil sorban.
- A mobil rács (`.sales-row-grid-mobile`) `column-gap`-je `0.5rem` → `0.35rem`-re csökkent — ez az "ügyfél" és "gyt" oszlop közti teret (és vele együtt a "gyt"–"fizetve" közöttit is, mivel egy CSS Grid `column-gap`-je minden oszlopközre egyformán vonatkozik) szűkíti.
- **Kuka-ikon színezése CSS-re költöztetve:** korábban a `DeleteButton` inline `style`-jában volt a `color: var(--color-danger)`, ami — mivel az inline stílus mindig felülírja a külső CSS-t, függetlenül a szelektor specifikusságától — lehetetlenné tette volna egy `html[data-theme='dark'] .sales-delete-icon`-szerű felülírást. Megoldás: a szín kikerült egy új `.sales-delete-icon` CSS-osztályba (`color: var(--color-danger)` alapból), amit a `html[data-theme='dark'] .sales-delete-icon` szabály `#FF5C4D`-re (élénkpiros) módosít. **Ez a buktató (inline style nem írható felül külső, akár attribútum-szelektoros CSS-szabállyal sem) minden további "sötét módban más szín" jellegű igénynél felmerülhet** — a színt mindig CSS-osztályba kell tenni, sosem inline style-ba, ha várhatóan lesz rá mód/állapot-alapú felülírás.

**Tesztelve böngészőben:** JS-méréssel a checkbox–kuka gap 16px (korábban 8px), a mobil "ügyfél"–"gyt" oszlopköz 5.6px (korábban 8px); sötét módban a kuka-ikon számított színe `rgb(255, 92, 77)` (#FF5C4D), világos módban változatlanul a semleges `--color-danger` (#C15B4A). Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — Kuka-ikon és térköz, 2. kör (Marci: "mintha nem csináltál volna semmit")

Marci visszajelzése: a kuka-ikon sötét módban továbbra is túl sötétnek tűnt, és a checkbox-tól való távolság is túl kicsinek — mindkettő minden képernyőméreten. Első lépésként JS-mérésekkel (`getComputedStyle`) ellenőriztem az élesben futó oldalt: a `gap: 16px` és a sötét módú `rgb(255, 92, 77)` szín ténylegesen alkalmazva volt a kódban és a böngészőben is — a CSS-kaszkád (a `.sales-delete-icon` osztály felülírta a `.icon-fyb` alapértelmezését, a `html[data-theme='dark']`-os szabály pedig ezt) helyesen működött. **Egy mellékes megfigyelés menet közben:** az egyik korábbi teszt-lépésben (localStorage közvetlen `fyb-theme` állítása egy másik fülön) átmenetileg világos módra váltotta a megosztott `localStorage`-ot (ugyanaz az origin, ugyanaz a `localStorage`, függetlenül a fültől) — ez okozhatta, hogy időközben Marci is világos módban látta az oldalt, ahol a szín szándékosan változatlan (csak sötét módban tér el).

**Mivel a korábbi változtatás (#FF5C4D szín, 1rem gap, 1.15rem ikonméret) érzékelhetően nem volt elég kifejezett, ezúttal határozottan nagyobb lépést tettem, ne maradjon kétség:**
- A checkbox–kuka gap `gap-3` (1rem/16px) → `gap-4` (1.5rem/24px)-re nőtt.
- A kuka-ikon mérete `1.15rem` → `1.3rem`-re nőtt.
- A sötét módú szín `#FF5C4D` (halványabb korall-piros) → `#FF3B30`-ra (határozottan telített, tiszta piros) cserélve.

**Tesztelve böngészőben (friss lapon, mind a `seed`, mind egy teljesen új fülön, mert a `localStorage`-alapú `fyb-theme` megosztott az origin összes fülén):** sötét módban a kuka-ikon számított háttérszíne `rgb(255, 59, 48)`, a checkbox–kuka gap `24px` — mindkettő JS-méréssel megerősítve mind asztali (1280px), mind mobil (375px) nézetben. Vizuálisan is egyértelműen nagyobb, élénkebb piros ikon látszik minden képernyőméreten. Konzol-hiba nincs egy friss lapon (a `seed` fülön megjelenő "useNavigate is not defined" hiba a lap hosszú HMR-előzménye miatti, korábban is dokumentált gyorsítótár-artifact volt, friss fülön nem reprodukálódott). `npm run build` hibamentes.

## 2026.08.27. — A "befizetve" oszlop két térköze felcserélve

Marci egy képernyőképpel jelölte meg a problémát: a "fizetve" oszlopon belül két térköz van — (1) a checkbox és a kuka-ikon között, (2) a kuka-ikon és az oszlop jobb szélé között —, és ezek fordítva voltak jók: a (2) trailing tér volt nagyobb (mert az oszlop fix szélessége, `6rem`/asztali és `4rem`/mobil, bőven meghaladta a tényleges tartalom szélességét), a (1) checkbox–kuka gap pedig ehhez képest kisebbnek látszott, annak ellenére, hogy az előző körben kifejezetten megnöveltem.

**Ok:** az oszlop fix rács-szélessége (asztali `6rem`=96px, mobil `4rem`=64px) jóval szélesebb volt, mint amennyit a checkbox+gap+kuka ténylegesen elfoglal (~67px) — a maradék hely a cellán belül, a tartalom UTÁN, kihasználatlan trailing térként jelentkezett (mivel a grid-cella tartalma alapból balra igazodik).

**Javítás:** az oszlop szélessége `6rem`/`4rem` → egységesen `4.5rem`-re csökkentve (mindkét nézetben), ami szorosan a tényleges tartalomhoz igazodik. Ezzel a checkbox–kuka gap (`1.5rem`/24px, változatlan) most a DOMINÁNS, jól látható térköz, a kuka és az oszlop jobb széle közötti trailing tér pedig minimálisra (`~4.8px`) csökkent — pontosan a kért felcserélés.

**Tesztelve böngészőben:** JS-méréssel mindkét nézetben (asztali 1280px, mobil 375px) `gap1 (checkbox→kuka) = 24px`, `gap2 (kuka→cella vége) = 4.8px` — a két érték szerepe felcserélődött a korábbihoz képest. Nincs sortördelés/túlcsordulás az új, szűkebb oszlopszélesség mellett. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — Kuka-ikon a sor legvégén, egységesen élénkpiros (3. kör)

Marci egy újabb, pontosabb képernyőképpel jelezte: az előző javítás nem volt látható változás ("most így néz ki, nem változott"). Új instrukció: a kuka-ikon kerüljön a sor LEGVÉGÉRE (a kártya jobb szélére), a checkbox maradjon a jelenlegi helyén (a "fizetve" oszlopban) — tehát a kettő között ne csak nagyobb `gap`, hanem tényleges, nagy távolság legyen, mert most külön-külön helyezkednek el a sorban. A kuka-ikon színe legyen "világos élénkpiros", mert továbbra sem látszott jól.

**Megvalósítás — kuka a sor végén:**
- Az asztali rács (`.sales-row-grid`) 5 oszlopból 6-ra bővült: `9rem 11rem 9rem 8rem 3rem 1fr` — az 5. oszlop (`3rem`) csak a checkbox-ot tartalmazza, a 6. (`1fr`) a kuka-ikont, `justify-self: end`-del a kártya jobb szélére tolva. **Fontos technikai részlet:** a kuka-ikon celláját MINDIG meg kell jeleníteni (akár üresen, ha az ügyfél már fizetett), különben a hiányzó 6. gyermek-elem miatt a CSS Grid automatikus oszlop-kiosztása eltolódna, és a checkbox rossz oszlopba kerülne a "fizetett" soroknál — ezért `{!c.paid && <DeleteButton .../>}` helyett `<span className="sales-delete-cell">{!c.paid && ...}</span>` mindig renderelődik, csak a tartalma feltételes.
- **Mobilon MÁS a megoldás, mint asztalin:** első próbálkozásra a mobil rácsot is 4 oszlopra bővítettem (`1fr 8rem 2.5rem 1fr`), de ez elrontotta az elrendezést — **két `1fr` oszlop egy sorban EGYENLŐ arányban osztja a maradék helyet**, így az "ügyfél" (név+dátum) oszlop az utolsó (kuka) oszloppal egyenlő, túl kicsi szélességet kapott, ami a szöveg összecsúszásához/átfedéséhez vezetett. **Javítás:** a mobil rács visszaállítva 3 oszlopra (`1fr 8rem 5rem`), a checkbox+kuka egy közös, fix szélességű utolsó cellában marad, de belső `display:flex; justify-content:space-between`-nel a cella két végére tolva — így a checkbox balra, a kuka jobbra kerül EGY oszlopon belül, nem külön oszlopokban, elkerülve a dupla-`1fr` problémát.
- **Szín — egységesen élénkpiros, mindkét módban:** a korábbi, csak sötét módú felülírás törölve; a `.sales-delete-icon` mostantól MINDIG `#FF3B30` (nem csak sötét módban), mivel Marci visszajelzése szerint világos módban sem volt elég feltűnő a semleges `--color-danger`.

**Tesztelve böngészőben:** asztali (1280px) — JS-méréssel a checkbox és a kuka közötti táv 131px, a kuka a kártya jobb szélétől 30px-re helyezkedik el, minden sor "fizetve" oszlopának JOBB széle pixelpontosan egyezik (`1171px` mind az 5 sorban), függetlenül attól, hogy az adott sorban van-e ténylegesen kuka-ikon. Mobil (375px) — a 3 oszlop (`[34,127,261]`) minden sorban pontosan egyezik, nincs többé szöveg-átfedés. Világos ÉS sötét módban egyaránt a kuka-ikon számított színe `rgb(255, 59, 48)`. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — Kuka-ikon sötét módban rózsaszín, rendezhető lista

Marci két új kérést fogalmazott meg: a kuka-ikon sötét módban legyen rózsaszín (nem piros); a lista mindig a legfrissebben hozzáadott ügyfelet mutassa legfelül alapból, DE legyen rendezhető is név, dátum és gyógytornász szerint.

**Megvalósítás — rózsaszín sötét módban:** a már meglévő `.sales-delete-icon` osztályhoz (ami mindkét módban `#FF3B30`-at adott) hozzáadva egy `html[data-theme='dark'] .sales-delete-icon { color: #FF4FA3; }` felülírás — világos módban változatlanul piros, sötétben rózsaszín.

**Megvalósítás — alapértelmezett rendezés + kézi rendezés:**
- A korábbi "hozzárendelésre várók előre" automatikus rendezés törölve, helyette: rendezés hiányában a lista a `clients` tömb hozzáadási sorrendjének MEGFORDÍTÁSÁT mutatja (`[...bySearch].reverse()`) — mivel új ügyfél mindig a tömb VÉGÉRE kerül (`setClients(prev => [...prev, new])`), a megfordítás a legutóbb hozzáadottat teszi elsővé.
- Új `sort` állapot (`{ key: 'name'|'date'|'gyt', dir: 'asc'|'desc' } | null`) és egy 3-állapotú `toggleSort()`: első kattintásra `asc`, másodikra `dir` váltás `desc`-re, harmadikra vissza `null`-ra (alapértelmezett, "legfrissebb elöl" nézet).
- Új `SortButton` komponens: a "név"/"kezdés"/"gyt" fejléc-feliratok mostantól kattintható gombok (▲/▼ jelzéssel az aktív oszlopnál), NEM natív inheritance-re hagyatkozva a színnél/betűstílusnál — a korábbi buktató (natív `<button>` nem örökli a szülő szövegstílusát) miatt a gomb explicit megkapja ugyanazokat az osztályokat/inline színt, amit a sima `<span>` fejléc-cellák is használnak.
- **Mobil nézet:** csak "ügyfél" (→ név szerint rendez) és "gyt" fejléc kattintható — nincs külön "kezdés" fejléc-cella mobilon (a dátum a névvel egy blokkban jelenik meg), ezért a dátum szerinti rendezéshez asztali nézetben kell rákattintani a "kezdés" fejlécre; a rendezési állapot közös (React state), ezért utána mobilon nézve is érvényben marad.

**Tesztelve böngészőben:** "név" gombra kattintva ABC-sorrendbe rendez (▲), újra kattintva fordítva (▼), harmadszor visszaáll az alapértelmezett "legfrissebb elöl" nézetre; "kezdés" időrendi sorrendbe rendez helyesen; "gyt" gyógytornász neve szerint (üres/nincs-hozzárendelve elöl, mert az üres string ábécében a legelső); új ügyfél (Zsolnai Zita) felvétele után alapértelmezett nézetben a lista tetején jelenik meg. Világos módban a kuka-ikon pirosan (`rgb(255, 59, 48)`), sötét módban rózsaszínűen (`rgb(255, 79, 163)`) jelenik meg. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — Fejléc-felirat egységesítve, oszlop-igazítási hiba javítva

Marci két dolgot kért: minden nézetben (asztali és mobil is) "ügyfél" szerepeljen az első oszlop fejlécében (eddig asztalin "név" állt); és a fejléc-doboz "valamiért elmozdult" a bal szélről — tegyük vissza.

**Ok — miért mozdult el:** az előző körben a fejléc-feliratokat (`SortButton`) `<span>`-ből natív `<button>`-né alakítottam a kattinthatóság kedvéért. A böngésző alapértelmezett stílusa szerint egy `<button>` `text-align: center` — és mivel a rács-oszlop szélére nyújtotta a gombot (CSS Grid `justify-items: stretch` alapértelmezés, a natív `<button>` mint rács-elem `display: block`-ká "blockosodik"), a gomb TELJES oszlopszélességre nyúlt, a szöveg pedig KÖZÉPRE került azon belül — nem a doboz bal szélén. JS-méréssel megerősítve: a gomb bal széle helyesen 354.5px-en volt (ugyanott, mint az alatta lévő adat-sor), de a SZÖVEG tényleges bal széle 412.9px-en (~58px-es vizuális eltolódás) — ez a natív gomb-alapértelmezés okozta, nem egy elrendezési hiba a rácsban magában.

**Javítás:** a `SortButton` stílusa kiegészítve `textAlign: 'left'` és `justifySelf: 'start'` tulajdonságokkal — utóbbi megakadályozza, hogy a gomb egyáltalán a teljes oszlopszélességre nyúljon (a doboza a tartalmához igazodik, mint egy `<span>`), így a szöveg pontosan a rács-oszlop bal szélén jelenik meg. **Ez egy újabb konkrét eset a natív `<button>` stílus-alapértelmezéseinek buktatójára** (a korábbi, dokumentált szövegszín-öröklési eset mellett) — minden további "fejléc-felirat legyen kattintható gombbá alakítva" kérésnél explicit `textAlign` és `justifySelf`/`width` beállítás szükséges, nem szabad a natív alapértelmezésekre hagyatkozni.

**Megvalósítás — egységes felirat:** az asztali fejléc első oszlopának `SortButton label="név"` → `label="ügyfél"`-re cserélve (a mobil fejléc már eddig is "ügyfél"-t mutatott). Az "új ügyfél felvétele" ŰRLAP saját "név" mezőcímkéje változatlan (az egy másik kontextus, nem táblázat-fejléc).

**Tesztelve böngészőben:** JS-méréssel a fejléc "ügyfél" gomb szövegének bal széle és az alatta lévő adat-sor bal széle mindkét nézetben (asztali 1280px, mobil 375px) pixelpontosan egyezik; a "kezdés" és "gyt" fejléc-gombok is ellenőrizve, ugyanez a hiba ott is jelen volt és javítva lett. A rendezés (kattintásra ▲/▼ jelzés) továbbra is helyesen működik. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — 3. fázis lezárva: ÜF, GYT, SALES

Marci megerősítése: a 3 felhasználói mód (ÜF, GYT, SALES) készen van, ezt rögzítjük. A `Design jegyzet.md`-ben egy új **"Státusz (2026.08.27.)"** sor jelzi a lezárást, a Fázis 1/Fázis 2 mintájára — ez a 3. fázis: az Együttműködés oldal ÜF (`/gyakorlatok`), GYT (`/gyt/ugyfelek`, `/gyt/videokiosztas`) és SALES (`/sales/hozzarendeles`) felülete, a hozzájuk tartozó teszt-belépéssel, valamennyi eddig dokumentált minta (rács-igazítás, megerősítő ablakok, kapcsolók, rendezhető lista) véglegesítve, további fázisok kötelező kiindulópontjaként.

Ezzel kezdődik a **4. fázis: az ADMIN szerepkör kidolgozása** (eddig csak egy "hamarosan" helykitöltő oldala volt). Marci a 3 admin-feladatkört vázolta: (1) új munkatárs (GYT vagy SALES) hozzáadása; (2) rálátás az egyes kollégák felületére — admin be tud lépni egy adott kolléga nevében, pontosan azt látja, amit a kolléga látna, tud is módosítani, de minden módosítás előtt megerősítő ablak ("biztosan módosítod? igen/nem"), és minden admin általi módosítást egy piros "admin által módosítva" címke jelöl; (3) statisztikák kollégákról/együttműködésekről — ez utóbbi Marci szerint egy KÉSŐBBI fázis, most csak megjegyezve, nem építve.

## 2026.08.27. — 4. fázis: ADMIN szerepkör — munkatárs-felvétel, "belépés a kolléga nevében"

A feladatkör körvonalazása után (ld. előző bejegyzés) két tisztázó kérdést tettünk fel (1. alapszabály, mert a "rálátás" funkció terjedelme és a technikai megvalósítás módja is nyitott volt):

**Tisztázó kérdések és válaszok:**
- **A megerősítő ablak + piros címke mechanizmus terjedelme:** Marci választása — **minden meglévő szerkeszthető elemen** épüljön meg, mind a GYT-, mind a SALES-oldalon, nem csak egy 1-2 elemes demón.
- **A "belép a kolléga nevében" nézet technikai megvalósítása:** Marci választása — **a meglévő, valódi GYT/SALES oldalak újrahasználása** (nem egy külön, egyszerűsített admin-mock nézet).

**Megvalósítás:**
- `AdminAttekintes.tsx` (a 4. fázis előtti helykitöltő) törölve, helyette új `src/pages/AdminMunkatarsak.tsx` — a `Belepes.tsx` és az `App.tsx` admin-route-ja mostantól ide mutat.
- Új `src/data/colleagues.ts`: `initialColleagues` — a GYT-roszter első, központi, kanonikus forrása; a `salesClients.ts` `GYT_STAFF` listája mostantól ebből származik (`filter(role==='gyt').map(name)`), nem önálló, duplikált tömb.
- `AdminMunkatarsak.tsx`: "új munkatárs felvétele" form (név, e-mail, szerepkör-váltó) + munkatárs-lista (a SALES-oldalról ismert valódi CSS Grid rács-minta újrahasznosítva), soronként "belépés a nevében" gombbal.
- Új `src/hooks/useAdminEditGuard.tsx` — a teljes admin-funkció gerince:
  - `getAdminView()`/`setAdminView()`: önálló `localStorage` kulcs (`fyb-admin-view`), szándékosan elkülönítve a `fyb-session`-től — az admin saját identitása változatlan marad impersonáció közben, kilépéskor nincs mit visszaállítani.
  - `useAdminEditGuard(role)`: `guard(id, action)` (egyedi vagy tömbös `id`-vel), `isModified(id)`, kész `modal` JSX. Admin-nézetben minden `guard`-olt művelet előbb megerősítő ablakot mutat, igenre a művelet lefut és az érintett id(k) piros `AdminModifiedBadge`-et kapnak; normál felhasználónál a `guard` teljesen átlátszó no-op.
- `AppLayout.tsx`: a `sessionName()` GYT/SALES nézetnél előbb az admin-view-t nézi (a kolléga nevét mutatja, ha impersonáció aktív), utána esik vissza a valódi `fyb-session`-re. Admin-nézet aktív esetén egy `.admin-view-banner` sáv jelenik meg a tartalom tetején ("admin nézet — éppen [Név] felületét látod" + "kilépés az admin nézetből" gomb). A "kijelentkezés" link az admin `fyb-admin-view`-ját is törli.
- **GYT-oldalon (`GytVideokiosztas.tsx`) MINDEN szerkeszthető elem admin-guardolt:** "limitációk" panel mentése, minden egyedi szint-videó kiosztás/javítás, a "javasolt csomag alkalmazása" tömeges gomb (a `guard` tömbös `id`-s változata — egy megerősítésre az összes érintett szint `modified` lesz), minden videó-választó sor (kód + megjegyzés).
- **SALES-oldalon (`SalesHozzarendeles.tsx`) tudatos kivétellel:** csak a "fizetve" kapcsoló megy át az admin-guardon — a törlés és a "fizetett visszavonása" már eleve kötelező megerősítést kér minden felhasználótól, ezért admin-nézetben sem kapnak MÁSODIK, redundáns ablakot; admin-nézetben a "fizetve" kapcsoló mindkét irányú váltása (a normál, aszimmetrikus szabályt felülbírálva) a generikus admin-ablakon megy át. A piros címke itt egy külön, teljes szélességű sor a rács-sor alatt (a fix szélességű "fizetve" oszlopba nem fért volna el ütközés nélkül).
- Új CSS: `.admin-view-banner`, `.admin-modified-badge` (`src/styles/components.css`).

**Tesztelve böngészőben, mindkét szerepkörnél, asztali (1280px) és mobil (375px) nézetben egyaránt:** munkatárs-felvétel form működik; "belépés a nevében" a valódi GYT/SALES oldalra navigál, helyes bannerrel és köszöntő-névvel; a "biztosan módosítod?" ablak megjelenik videó-kiosztásnál, "limitációk" váltásnál és a SALES "fizetve" kapcsolónál is, igenre a módosítás megtörténik és a piros "admin által módosítva" címke a helyes pozícióban jelenik meg (GYT: rács-oszlopban/panel-fejlécben; SALES: sor alatti külön sorban); "kilépés az admin nézetből" helyreállítja az admin saját nevét; egy VALÓDI (nem-admin) GYT-belépés ellenőrzötten nulla viselkedésváltozást mutat (azonnali szerkesztés, se ablak, se címke). Konzol-hiba egyszer sem jelentkezett, `npm run build` hibamentes.

**Tesztelési tanulság:** a `localStorage` az origin összes lapja között megosztott — teszt közben beállított admin-nézet/session átszivárgott a felhasználó saját, hosszan nyitva tartott lapjára is; a teszt végén explicit `localStorage.removeItem(...)`-mel kellett törölni az admin-view/session/kliens kulcsokat minden érintett lapon.

Ezzel a **4. fázis (ADMIN — munkatárs-felvétel, kolléga nevében belépés) lezárva.** A statisztikák feladatkör Marci döntése szerint továbbra is későbbi fázisra vár, a nav-menüben lakattal jelölve.

## 2026.08.27. — Javítás: admin által felvett új SALES-ügyfél is jelölve

Marci visszajelzése: ha adminként (Értékes Eszter nevében) új ügyfelet vesz fel a SALES oldalon, ahhoz nem került semmilyen "admin csinálta" jelzés — a többi admin-funkció (megerősítő ablak + piros címke a meglévő elemeken) helyesen működött.

**Ok:** a `useAdminEditGuard` eredetileg csak MEGLÉVŐ adat módosítására volt bekötve (ld. előző bejegyzés) — egy teljesen új ügyfél felvétele nem ezen az útvonalon megy, ezért nem kapott jelzést.

**Tisztázó kérdés és válasz:** milyen szövegű címke kerüljön az új ügyfél mellé — Marci választása: **"admin által felvéve"** (nem az általános "admin által módosítva", mert ez létrehozás, nem egy meglévő érték felülírása).

**Megvalósítás:**
- `AdminModifiedBadge` (`useAdminEditGuard.tsx`) mostantól opcionális `label` propot fogad, alapértelmezetten "admin által módosítva".
- `SalesHozzarendeles.tsx`: új `adminAddedIds` (`Set<string>`) állapot — `handleSubmit`-ben, ha `adminActive`, az újonnan létrehozott ügyfél id-je bekerül ide. A lista soraiban a piros címke-sor mostantól mindkét feltételt figyeli (`adminAddedIds.has(id)` VAGY a meglévő `isModified('paid-...')`), és a megfelelő szövegű címkét (vagy akár mindkettőt egymás mellett) jeleníti meg.
- Nincs megerősítő ablak az új ügyfél felvételéhez — a létrehozás normál felhasználónál sem igényel rákérdezést, ezért admin-nézetben sem indokolt, csak a jelző címke hiányzott.

**Tesztelve böngészőben:** admin-nézetben (Értékes Eszter nevében) új ügyfél felvétele után a listában megjelenik a piros "admin által felvéve" címke a sor alatt, mind mobil (375px), mind az adat szintjén (a rács mindkét — asztali és mobil — variánsa egyaránt kirenderel); egy VALÓDI (nem-admin) Értékes Eszter-belépéssel felvett új ügyfélnél nem jelenik meg semmilyen címke. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.27. — GYT: kötelező ügyfél-választás, fallback törölve

Marci jelezte: ha a GYT még nem választott ki ügyfelet (ez az alapállapot), és mégis egy másik almenüre (pl. videókiosztás) kattint, a rendszer csendben egy alapértelmezett ügyféllel dolgozik tovább — ehelyett vagy irányítsa át automatikusan az "ügyfeleim" oldalra, vagy jelenjen meg egy "kivel dolgozunk? válassz ügyfelet!" felugró ablak (OK gombbal az ügyfeleim fülre, vagy X-szel bezárva). Megkérdezte a véleményemet.

**Ajánlásom, amit Marci elfogadott:** az automatikus átirányítás jobb, mint egy modal — eggyel kevesebb kattintás (nincs külön "OK" a modalon), és nincs vele az a bizonytalanság, hogy mi történik, ha valaki a modalt X-szel, választás nélkül zárja be. Az átirányított oldalon egy rövid üzenet jelzi, miért került oda a felhasználó, hogy az átirányítás ne legyen zavaróan "néma".

**Megvalósítás:**
- `src/data/gytClients.ts`: `getSelectedClientId()` visszatérési típusa `string` → `string | null`. A korábbi "nincs mentett érték esetén az első ügyfélre esik vissza" fallback törölve — ez csak dev-kényelemből származott, nem tervezett viselkedés volt. `null`, ha nincs `localStorage`-érték, VAGY ha a mentett id már nem létező ügyfélre mutat.
- `src/pages/GytVideokiosztas.tsx`: a komponens kettévált — a külső `GytVideokiosztas` csak a `clientId`-t olvassa és `useEffect`-ben átirányít az "ügyfeleim" oldalra (`navigate('/gyt/ugyfelek', { replace: true })`), ha `null`; a tényleges, sok saját state-et/hookot használó tartalom egy `GytVideokiosztasInner({ clientId: string })` komponensbe került, ami csak érvényes `clientId` esetén mountol. Ez elkerüli a feltételes hook-hívás problémáját (React hook-szabályok).
- `src/pages/GytUgyfelek.tsx`: ha nincs érvényes kiválasztás, egy `.select-client-notice` sáv jelenik meg a lista fölött (csengő-ikon + "kivel dolgozunk? válassz ügyfelet a listából!" szöveg, borostyánsárga `--color-warning` kerettel/háttérrel) — ugyanígy megjelenik akkor is, ha valaki közvetlenül az "ügyfeleim" menüpontra kattint először, nem csak átirányításkor, mert az ok mindkét esetben azonos. Egy választás után a sáv véglegesen eltűnik.
- Új CSS: `.select-client-notice` (`src/styles/components.css`).

**Tesztelve böngészőben:** kiválasztott ügyfél nélkül (`fyb-gyt-client` törölve) a `/gyt/videokiosztas` közvetlen megnyitása azonnal a `/gyt/ugyfelek`-re irányít, a figyelmeztető sávval; ügyfél kiválasztása után a videókiosztás oldal a választott ügyféllel töltődik be, a sáv pedig utána sem az "ügyfeleim", sem semmilyen más oldalon nem jelenik meg újra; admin-nézetben (kolléga nevében, kiválasztott ügyfél nélkül) az átirányítás és a figyelmeztető sáv az admin-banner mellett is helyesen, egyszerre jelenik meg. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.28. — Naptár-integráció, 1. kör: SALES felület (GYT-kapacitás láthatóvá tétele, "egy kattintással" hozzárendelés)

Marci a következő nagy funkcióterületet vázolta: a naptár-integráció — a valós Google Naptár-összekötést egy programozó fogja megépíteni, ez a kör csak a UI-t és a kattintható logikát tervezi meg, placeholder-adatokkal. A SALES kolléga két naptárt kezel: a sajátját (Calendly-ből érkező sales-hívások) és a GYT-kollégák naptárait (GYT-ÜF konzultációk, amiket a GYT 1-2 héttel előre, 1 órás bontásban tervez be). Cél: a GYT-k szabad kapacitásának láthatóvá tétele, és a Calendly-adatok egy kattintással történő átvitele a GYT naptárába (csak az 1. alkalom — további alkalmakat a sales nem jogosult berakni).

**Tisztázó kérdések, majd Marci két korrekciója a saját ajánlásainkhoz képest:**
- **Nézet-formátum:** ajánlásunk (mindenhol lista) helyett Marci pontosította — a GYT-naptáraknak (egyéni ÉS összesített nézet is) heti RÁCS-naptár kell, a SALES saját naptára maradhat lista.
- **Mobil nézet — korrekció:** az általunk javasolt "egy nap egyszerre + nap-választó csík" kompromisszum helyett Marci egy Google Calendar mobil képernyőképet küldött, és kérte, hogy mobilon is a TELJES heti bontás (mind a 7 nap egyszerre) jelenjen meg — ezt építettük meg.
- **Elhelyezés + adatkapcsolat — korrekció:** ajánlásunk (külön nav-pont, később összekötve a meglévő űrlappal) helyett Marci megkérdezte, miért halasztanánk a összekötést — jogos észrevétel, mert ez ugyanazt a hibát reprodukálta volna, amit a `gytClients.ts`/`salesClients.ts` egymástól független adatai kapcsán már ismerünk (nem ideális, vállalt korlát). **Végeredmény: azonnal, teljesen összekötve, a meglévő "ügyfél–GYT hozzárendelés" oldalon belül, új fülekkel.**
- **Flow jóváhagyva változtatás nélkül:** GYT-választó → szabad időpont-lista (következő 2 hét) → megerősítés → automatikus "[Név] 1" elnevezés.

**Megvalósítás:**
- Új `src/data/calendarData.ts`: `BUSINESS_HOURS` (8-17, 13:00 ebédszünet), `getBaseDaySlots()` — determinisztikus (nem `Math.random`) szabad/foglalt/nincs-meghirdetve mintázat GYT-nkénti "seed" alapján, csak a jelen és a következő hétre; `GYT_COLOR_VAR`/`gytColorVar()` — kollégánkénti szín (Kollé Gábor kék, Nagy Réka lila, Tóth Bence oliva-zöld, `theme.css`-ben világos/sötét módú token-párokkal); `initialSalesCalls` — a Calendly-hívások demo-listája.
- Új `src/components/GytWeeklyCalendar.tsx`: a heti rács, `selectedGytId` prop dönti el egyéni/összesített nézetet; összesített nézetben kolléganként egy vékony sáv egy cellában (csak akinek van adata); `onFreeSlotClick` opcionális — a "gyt naptárak" fülön nincs átadva, ott a rács tisztán kapacitás-áttekintő, nem kattintható.
- Új `src/components/GytBookingModal.tsx`: GYT-választó pirulák + napi bontású szabad-időpont lista, opcionális ügyfél-előnézettel (név/email/telefon, ha már ismert).
- `SalesHozzarendeles.tsx` 3 fülre bővült (`.auth-tabs`): "hozzárendelés" (a meglévő űrlap+lista, a GYT+időpont mezők helyett egy "időpont választása a naptárból" gombbal), "saját naptár" (Calendly-hívások, `.call-row-grid`), "gyt naptárak" (`GytWeeklyCalendar`, összes/kollégankénti váltóval + hét-navigációval). Mindkét belépési pont (hívás-kártya ÉS űrlap) UGYANAZT a `GytBookingModal`-t nyitja; a hívás-kártyáról induló foglalás azonnal létrehozza az ügyfelet is, az űrlapból induló csak a form mezőit tölti ki, a tényleges foglalás a form beküldésekor válik véglegessé (hogy egy félbehagyott űrlap ne foglaljon le hiába egy sávot).
- Munkamenet-szintű `bookings` overlay-réteg (`Record<string,string>`, kulcs `gytId__dateISO__hour`) rétegződik a determinisztikus alap-adat fölé — csak ez mutálódik felhasználói művelet hatására.
- Dead code eltávolítva: `GytPicker` komponens és a `GYT_STAFF` export (`salesClients.ts`) — mindkettőt a `GYT_COLLEAGUES`/`GytBookingModal` váltja fel.

**Tesztelve böngészőben, asztali (1280px) és mobil (375px) nézetben, világos és sötét módban is:** mindkét belépési pont (hívás-kártya, űrlap) helyesen létrehozza az ügyfelet és foglalja le a naptár-sávot ("[Név] 1" címkével); a heti rács mind a 7 napja mindig egyszerre látszik mobilon is, vízszintes görgetés nélkül (`scrollWidth === clientWidth`); az összesített és egyéni nézet színezése helyes mindkét módban; admin-nézetben a hívás-kártyás foglalás is helyesen kapja meg az "admin által felvéve" címkét. Konzol-hiba nincs, `npm run build` hibamentes. **Ez csak az első kör** — a SALES-lista fejlesztéséhez hasonlóan itt is várható több finomító kör Marci visszajelzései alapján.

## 2026.08.28. — Naptár-integráció, 2. kör: önálló "hívásaim" oldal, mai hívások + naptár, munkaidő 6–21, hétvége keskenyebb

Marci öt pontos korrekciót kért az 1. körre: (1) a "saját naptár" fülnél két nézet kell — "mai hívások" lista ÉS egy naptár-kép, a GYT-naptárakhoz hasonlóan; (2) a telefonszám legyen külön az e-mailtől, kattintható, hogy telefonon egy érintéssel induljon a hívás; (3) a naptárak munkaideje 6:00–21:00 legyen; (4) a szombat/vasárnap oszlopok legyenek feleakkora szélesek, mert oda valószínűleg nem terveznek időpontot; (5) a "saját naptár" legyen önálló "hívásaim" menüpont, a "hozzárendelés" pedig önálló "hozzárendelések" menüpont.

**Tisztázó kérdés:** az (5) pont nem mondta meg, hova kerüljön a korábbi "gyt naptárak" fül — Marci válasza: maradjon a "hozzárendelések" oldalon, második fülként (mert a hozzárendelés eldöntése előtt logikus megnézni a GYT-k szabad kapacitását).

**A legnagyobb technikai kihívás — megosztott állapot két külön route között:** amíg minden egy oldalon volt fülekkel, a `clients`/`salesCalls`/`bookings`/admin-jelölések egyetlen komponens helyi state-je lehettek. Külön oldalsáv-menüpontokra (külön route-okra) bontva ez elveszett volna navigáció közben (React Router lecseréli a route-elemet). **Megoldás:** új `src/context/SalesDataContext.tsx` — egy `SalesDataProvider`, ami az `App.tsx`-ben egy közös szülő-route-ként fogja körbe a `/sales/hivasaim` és `/sales/hozzarendeles` route-okat (`<Route element={<SalesDataProvider><Outlet/></SalesDataProvider>}>`). Mivel ez a szülő-route AZONOS marad a két testvér-oldal közti navigáció alatt, a Provider (és minden state, beleértve a `useAdminEditGuard`-ot és a foglalási modalt is) mindvégig mountolva marad — semmi nem vész el, ha a felhasználó a két menüpont között kattint.

**Megvalósítás:**
- Új `src/pages/SalesHivasaim.tsx`: "mai hívások" (lista, csak a mai napra szűrve, `call-row-grid` 5 oszloppal — ügyfél/email/telefon/hívás időpontja/állapot) és "naptár" (a meglévő `GytWeeklyCalendar` újrafelhasználva, egyetlen szintetikus "saját hívásaim" sorozattal — a komponens már eleve elég generikus volt ehhez, nem kellett módosítani).
- `SalesHozzarendeles.tsx`: a "saját naptár" fül törölve (átköltözött), 2 fül maradt ("ügyfelek", "gyt naptárak"); az összes helyi state (clients, bookings, admin-guard stb.) a context-ből jön.
- Telefonszám: `tel:${phone.replace(/\s+/g,'')}` href, a megjelenített szöveg változatlanul szóközös/olvasható marad.
- `calendarData.ts`: `BUSINESS_HOURS` 8–17 → 6–21 (15 óra); `buildInitialSalesCalls(today)` — a demó sales-hívások dátumai mostantól a mindenkori "ma"-hoz relatívak (nem fix naptári dátumok), különben a "mai hívások" lista szinte mindig üres lett volna.
- `components.css`: `.gyt-cal-grid` oszlop-sablon — a hétvégi (Szo/V) oszlopok `0.5fr`, a hétköznapiak `1fr` (feleakkora szélesség); `.call-row-grid` 4 → 5 oszlopra bővült.
- `App.tsx`: `salesNavItems` — "hívásaim" (`ikon_naptar`) és "hozzárendelések" (`ikon_plusz`) két önálló nav-item; mindkettő route-ja a `SalesDataProvider`-en belül. `Belepes.tsx` és `AdminMunkatarsak.tsx` sales-redirectje `/sales/hivasaim`-ra frissítve (ez az új "első" oldal, a GYT "ügyfeleim" mintájára).

**Tesztelve böngészőben, asztali (1280px) és mobil (375px), világos és sötét módban:** a "mai hívások" nézet pontosan a mai napra eső hívásokat mutatja, a telefon-linkek helyesek; a "naptár" nézet 6:00–21:00 sorokkal és láthatóan keskenyebb hétvégi oszlopokkal jelenik meg, mind a 7 nap görgetés nélkül elfér mobilon is; a két oldal (hívásaim / hozzárendelések) közti navigáció közben egyetlen adat sem vész el (context-teszt: egy foglalás az egyik oldalon azonnal látszik a másikon); admin-nézetben mindkét oldalon helyes a banner, és a "hívásaim"-ról indított admin-foglalás helyesen kapja meg a piros "admin által felvéve" címkét. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.28. — Naptár-integráció, 3. kör: hívás-módosítás fogaskerékkel, elutasító üzenet-sablonok, "üzenetek" menüpont

Marci a "hívásaim" oldalhoz kért továbbfejlesztést: a hívás-sorok elrendezése (időpont vezesse a sort, nagyobb betűvel), egy "módosítás" fogaskerék-ikon minden sorban (asztali és mobil nézetben is), ami egy popupot nyit 3 státuszgombbal (piros=törlés+elutasító üzenet, sárga=nem jelent meg, zöld=rendben), és egy új "üzenetek" felület a 2 elutasító-sablon szerkesztésére. A naptár-nézetben egy ügyfél-sávra kattintva is jelenjen meg egy gyors popup (időpont, név, telefonszám, módosítás ikon).

**Tisztázó kérdések:** (1) hova kerüljön az "üzenetek" felület — Marci: önálló, harmadik SALES nav-pont; (2) hogyan válasszunk a 2 sablon közül törléskor — Marci: a megerősítő popupon egyből a 2 sablon szövege jelenjen meg 2 gombként, egy lépésben; (3) a sárga/zöld állapot maradjon-e látható jelvény a soron — Marci: igen, tartósan; (4) törlés után mi történjen a hívással — Marci: egyszerűen eltűnik a listából.

**Megvalósítás:**
- `calendarData.ts`: `SalesCall` típus bővítve `assignedGytId`, `assignedClientId`, `outcome` (`'nem_jelent_meg' | 'rendben'`) mezőkkel.
- `SalesDataContext.tsx`: új `messageTemplates` állapot (2 szerkeszthető szöveg, alapértelmezett tartalommal, "{Név}" jelölővel) + `setMessageTemplates`; új `removeBooking()` (az `addBooking()` párja, egy naptár-sáv felszabadítására).
- Új `src/components/CallDetailModal.tsx`: a fogaskerék-gombra megnyíló popup — adatok + 3 kör alakú státuszgomb (`.circle-icon-btn` + szín-variánsok). A piros gomb egy második lépésben (ugyanabban a modalban) megmutatja a 2 sablon teljes szövegét saját gombként; bármelyikre kattintva törlődik a hívás, és ha már volt hozzá GYT-foglalás, az a naptárból és a hozzá tartozó ügyfél a listából is törlődik (nincs "árva" foglalás egy elutasított hívás mögött).
- Új `src/pages/SalesUzenetek.tsx`: 2 textarea, közvetlenül a context `messageTemplates`-ére kötve — az itt szerkesztett szöveg azonnal megjelenik a törlés-popupban is.
- `SalesHivasaim.tsx`: a hívás-sorok átrendezve — nagy, a sort vezető időpont (óra:perc, dátum nélkül, hiszen ez mindig a mai nap); mobilon a szöveges "GYT-időpont foglalása" gomb egy kör "+" ikonra cserélve; minden sorban (asztali+mobil) egy fogaskerék kör-gomb; tartós színes jelvény a sáron a "nem jött"/"rendben" kimenetnek.
- `GytWeeklyCalendar.tsx`: új opcionális `onBookedSlotClick` prop — csak a "hívásaim" saját naptár-nézete használja (a "gyt naptárak" kapacitás-áttekintő nem), egy foglalt sávra kattintva egy mini-előnézet nyílik (időpont, név, telefon, fogaskerék), ami a fogaskerékre kattintva megnyitja a teljes `CallDetailModal`-t ugyanarra a hívásra.
- `App.tsx`: új `/sales/uzenetek` route + "üzenetek" nav-item (`ikon_csengo`).

**Tesztelve böngészőben, asztali (1280px) és mobil (375px), világos és sötét módban:** az új sor-elrendezés, a fogaskerék-popup mindhárom gombja, a törlés kétlépéses (törlés-gomb → sablon-választás) flow-ja, a naptár mini-előnézet → teljes popup lánc mind helyesen működik; egy törölt hívás a hozzá tartozó GYT-foglalással és klienssel együtt tűnik el; az "üzenetek" oldalon módosított sablon-szöveg azonnal látszik a törlés-popupban. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.28. — Naptár-integráció, 4. kör: "adatok importálása", a hozzárendelés egyetlen útvonala, sablon-elnevezés

Marci egy munkafolyamat-egyszerűsítést kért: a "hívásaim" oldal ne tudjon TÖBBÉ közvetlenül GYT-hez rendelni ÜF-et — ez a képesség kizárólag a "hozzárendelések" oldal "ügyfelek" fülén, egy új "adatok importálása" gombbal legyen elérhető. Emellett a törlés-popup sablon-gombjai csak egy rövid, külön mezőben megadható elnevezést mutassanak, ne a teljes üzenetszöveget.

**Megvalósítás:**
- `SalesHozzarendeles.tsx`: új `ImportCallDropdown` komponens az "új ügyfél felvétele" cím mellett — a MÉG NEM hozzárendelt hívások neveit listázza (`.level-select` mintával). Rendezés két lépésben: (1) a "most"-hoz abszolút időkülönbségben legközelebbi hívás az első; (2) a maradék hívás sima csökkenő időrendben követi. Ez tudatosan eltér egy sima csökkenő rendezéstől, mert egy jövőbeli hívás simán a legelejére kerülne, holott nem az van legközelebb a jelen pillanathoz. Egy név kiválasztása kitölti a form név/email/telefon mezőit; a form beküldésekor a forrás-hívás állapota is `'hozzarendelve'`-re vált.
- `SalesHivasaim.tsx`: a "GYT-időpont foglalása" gomb (asztali szöveg + mobil "+" ikon) és a hozzá tartozó `handleCallBookingConfirm`/`bookForCall` logika törölve — helyette egyszerű szöveg jelzi az állapotot ("hozzárendelve: [GYT]" / "vár hozzárendelésre"). A fogaskerék (módosítás/törlés/kimenet) gomb változatlanul megmaradt, mert az a hívás KIMENETÉT követi, nem a GYT-hez rendelést.
- `SalesDataContext.tsx`: `messageTemplates` típusa `[string, string]` → `{ name: string; body: string }` pár (`MessageTemplate` típus). `SalesUzenetek.tsx` mindkét sablonhoz külön "elnevezés" mezőt kapott a meglévő szöveg-textarea mellé. `CallDetailModal.tsx` törlés-gombjai mostantól csak a `name`-et mutatják.
- Dead code eltávolítva: `.circle-icon-btn--add` CSS-osztály (többé nem használt).

**Tesztelve böngészőben, asztali (1280px) és mobil (375px):** az import-legördülő helyes sorrendben listázza a hívásokat (böngészőben ellenőrizve: 15:42-kor egy 15:00-as hívás megelőzött egy 5 nappal későbbi jövőbeli hívást), a kiválasztás kitölti a formot, beküldés után a forrás-hívás "hozzárendelve" állapotba kerül gomb nélkül; a törlés-popup gombjai csak a rövid elnevezést mutatják; az "üzenetek" oldal mindkét mezője szerkeszthető. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.28. — Naptár-integráció, 5. kör: saját naptár színkódolása (múlt/jövő/"nem jött")

Marci kérése: a "hívásaim" → "naptár" nézetben a hívás-sávok színe legyen 3 esetes — sárga, ha a hívást a módosító popup sárga ("nem jött") gombjával jelöltük; a jelenlegi (semleges) szín minden más esetben, ha az időpont már elmúlt; türkiz (a márka elsődleges színe) a jövőbeli időpontoknál. A sárga jelölés elsőbbséget élvez a múlt/jövő megkülönböztetéssel szemben.

**Megvalósítás:**
- `GytWeeklyCalendar.tsx`: új opcionális `getSlotColor` prop — ha át van adva, sávonként egyedi színt ad vissza a korábbi, kizárólag kolléga-szín-alapú (`gytColorVar`) logika helyett; ha nincs átadva (pl. a "gyt naptárak" kapacitás-áttekintőn), minden változatlan marad.
- `theme.css`: új `--color-primary-rgb` (világos: teal, sötét: mint) és `--color-warning-rgb` tokenek, hogy a szemantikus színekre is működjön az `rgba()`-alapú tint-számítás.
- `SalesHivasaim.tsx`: új `getOwnSlotColor()` — a hívás `outcome` mezője és a sáv dátuma/órája `today`-hoz viszonyítva dönt a színről.

**Tesztelve böngészőben, asztali nézetben, világos és sötét módban, JS-méréssel (`getComputedStyle`):** egy 15:42-kor futtatott teszten a két aznapi (már elmúlt) hívás helyesen a semleges alapszínt kapta, egy jövő heti hívás helyesen teal/mint (türkiz) színű, egy "nem jött"-re jelölt hívás helyesen borostyánsárga, függetlenül attól, hogy múltbeli időpontról van szó. Konzol-hiba nincs, `npm run build` hibamentes.

## 2026.08.28. — Naptár-integráció, 6. kör: vizuális időpont-választás, szerkeszthető foglalások, macOS-színkód, egységes lézszám

Ez volt eddig a legnagyobb korrekciós kör. Marci kérései: (A) "mai hívások" szöveg- és jelvény-egyszerűsítés; (B) a 3 státuszgomb (piros/sárga/zöld) színe legyen azonos a macOS ablak-vezérlő gombokéval; (C) a fogaskerék-gomb kör-háttér nélkül, de ugyanakkora kattintható területtel, a telefonszám-linkkel azonos színnel; (D) új időpont létrehozása lehessen a "hívásaim/saját naptár"-ban is (dátum, idő, név, email, telefon, megjegyzés); (E) az "időpont választása a naptárból" nyissa egyből a "gyt naptárakat", vizuális kiválasztással, ne egy popup-listával; (F) a "gyt naptárak" foglalt sávjaira kattintva legyen szerkesztési lehetőség (ugyanaz a felület, mint (D)-nél, plusz egy gyt-választó); (G) az "összes" nézet mindig annyi sávra ossza a napot, ahány gyt van; (H) a gyt-nevek Nagy kezdőbetűvel, a szín-magyarázat a választó-pirulába költözzön a lenti legenda helyett; (I) egy "+" kör-gomb a fül-váltó mellett is nyissa az időpont-létrehozót.

**3 tisztázó kérdés előre** (mert a popup-mechanika és az adatmodell átalakítása komoly, nehezen visszacsinálható munka lett volna rossz irányban): (1) az "időpont választása a naptárból" ne popup legyen, hanem tényleges fül-váltás "kiválasztás módban" — Marci választása; (2) egy foglalt sávra kattintva nyíljon meg a szerkesztő, módosítható adatokkal — Marci választása; (3) a gyt naptárakból/​"+"-szal létrehozott új időponthoz jöjjön létre ügyfél-bejegyzés is, mint az űrlapon keresztül — Marci választása.

**Megvalósítás:**
- `theme.css`: új, FIX (nem mód-függő) `--macos-red/-yellow/-green` tokenek — tudatosan elkülönítve a `--color-danger/warning/success` szemantikus tokenektől, hogy ne érintsen más, nem kapcsolódó UI-elemet.
- "mai hívások": "vár hozzárendelésre"→"nincs kiosztva", "hozzárendelve: X"→"gyt: X"; a szöveges "nem jött"/"rendben" pirula helyett szöveg nélküli színes pötty (`.call-outcome-dot`).
- `.circle-icon-btn--gear`: kör-háttér és keret törölve, `color: var(--color-primary)`, nagyobb ikon — a kattintható terület mérete (2.2rem) változatlan.
- Új `src/components/AppointmentEditorModal.tsx` — közös létrehozó/szerkesztő popup, `mode="call"` (nincs gyt-választó, saját naptár) és `mode="booking"` (gyt-választóval) változatban, mindkettő létrehozásra ÉS szerkesztésre is (utóbbinál törlés-lehetőséggel).
- `SalesHivasaim.tsx`: az üres sávok "szabad" státuszúak lettek, kattintásra `AppointmentEditorModal` nyílik ("call" mód) — mentéskor új `SalesCall` jön létre. `SalesCall` típus új `note` mezőt kapott.
- A régi `GytBookingModal.tsx` (szöveges lista popup) és a hozzá tartozó `openBookingModal`/`BookingModalConfig` context-API törölve (dead code). Helyette `SalesHozzarendeles.tsx`-ben új `pickingMode` állapot: a gomb megnyomására a "gyt naptárak" fülre vált, egy `.picking-mode-banner` sávval ("válassz egy szabad időpontot [Név] számára" + mégse); egy szabad sáv kiválasztása kitölti az űrlapot és visszavált az "ügyfelek" fülre.
- `SalesDataContext.tsx`: a `bookings` `Record<string,string>`-ből `Record<string,{label,clientId?}>`-re bővült — csak a session alatt LÉTREHOZOTT foglalásokhoz van `clientId`, a demó-generált "foglalt" sávokhoz sosem. Új `getBookingClientId()`. Egy foglalt sávra kattintva a szerkesztő csak akkor nyílik meg, ha van `clientId` (a demó-sávok inertek maradnak). Egy "+" kör-gomb a fül-váltó mellett is megnyitja a szerkesztőt, üres kezdőállapottal.
- `GytWeeklyCalendar.tsx`: az "összes" nézet combined-branch logikája átírva — mostantól MINDIG annyi sáv van egy cellában, ahány GYT összesen létezik (üres helykitöltő sáv azoknak, akiknek nincs állapotuk), nem csak azoknak, akiknek volt.
- GYT-választó pirulák (a "gyt naptárak" fülön és az `AppointmentEditorModal`-ban is) új `.auth-tab--proper-case` osztállyal Nagy kezdőbetűsek; a rács alatti szín-magyarázat és a "csak áttekintő" szöveg törölve, helyette egy kis, megemelt színes pötty (`.auth-tab-color-dot`) a GYT neve mellett magában a pirulában.

**Tesztelve böngészőben, asztali (1280px) és mobil (375px), világos és sötét módban:** minden fenti pont végigtesztelve — az új szövegek/pöttyök, a 3 macOS-szín JS-méréssel megerősítve (`rgb(255,95,87)`/`rgb(255,189,46)`/`rgb(40,200,64)`), a fogaskerék helyes mérete/színe, új hívás létrehozása a saját naptárban, a teljes kiválasztás-mód flow (fül-váltás → banner → kattintás → visszaváltás), egy valódi foglalás szerkesztése/törlése, egy demó-sáv nem-kattinthatósága, az "összes" nézet egységes 3 sávja minden cellában, a Nagy kezdőbetűs GYT-nevek + színpötty, és az admin-jelvény helyes működése az új flow-n keresztül is. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.08.28. — Naptár-integráció, 7. kör: percpontos idő, ütközés-kezelés, élénk/fakó színkód, teljes szélesség, mobil sticky fejléc

Marci kérései: (1) a "saját naptár" időpontjánál a perc is választható legyen (pl. 8:20), ne csak egész óra; (2) ha az új időpont ütközik egy meglévővel, figyelmeztető üzenet a popupon belül ("időpont ütközés ezzel: [név+óra:perc]"), "nem baj, jó lesz!" gombbal, a két időpont egymás mellett mutatva; (3) a "+" gomb először váltson a naptár nézetbe, csak utána (egy sávra kattintva) nyíljon a szerkesztő; (4) a "gyt naptárak"-nál az ütközés legyen VALÓDI blokk (nem lehet párhuzamos időpont), a "szabad" sávok ne számítsanak ütközésnek; (5) a gyt-színek legyenek élénkebbek, a szabad sáv legyen a legélénkebb, a foglalt fakóbb; (6) a naptár asztali/tablet módban töltse ki a rendelkezésre álló szélességet; (7) mobilon a "gyt naptárak" pirula-sor helyett egy kompakt legördülő kerüljön a "+" mellé; (8) mobilon a naptár fejléce (a napok sora) legyen rögzített, csak az alatta lévő sorok görgessenek.

**Megvalósítás:**
- `AppointmentEditorModal.tsx`: `mode="call"`-nál `<input type="time">` (percpontos), `mode="booking"`-nál változatlanul egész órás `<select>` (a GYT-rács maga is óránkénti). Új `checkConflict` prop — "call" módban a figyelmeztetés felülbírálható ("nem baj, jó lesz!" gomb közvetlenül ment), "booking" módban a "mentés" gomb le van tiltva, amíg az ütközés fennáll, nincs felülbírálás. Bármely dátum/óra/gyt mező módosítása törli a korábbi figyelmeztetést.
- `SalesHivasaim.tsx` / `SalesHozzarendeles.tsx`: saját `checkConflict` implementáció — előbbi a saját hívások közt, utóbbi a `getEffectiveSlot`-tal (demó- és valódi foglalást is beleértve) keres ütközést, kizárva az épp szerkesztett bejegyzés saját helyét.
- `GytWeeklyCalendar.tsx` `SlotBlock`: a "szabad"/"foglalt" szín-hozzárendelés megfordítva — a szabad sáv kapja a tömör, élénk színt, a foglalt a fakó tint-et. Új opcionális `textSolid`/`textTint` mező a `color` propban, hogy a "saját naptár" eltérő (nem kapacitás-alapú) színezése ne kapjon rossz szövegszínt a megfordított alap-logika miatt.
- `theme.css`: a GYT-kollégák alapszínei élénkebbre cserélve (világos ÉS sötét módban is).
- `SalesHozzarendeles.tsx`/`SalesHivasaim.tsx`: a "gyt naptárak"/"naptár" nézet konténerének `maxWidth`-je feltételesen eltávolítva, hogy a naptár kitöltse a rendelkezésre álló szélességet.
- A "+" gomb (`openNewBookingEditor`) egyszerűsítve — csak a "gyt naptárak" fülre vált, a tényleges létrehozás egy konkrét sávra kattintva indul.
- Új `MobileGytPicker` komponens — mobilon a pirula-sor helyett egy kompakt legördülő a "+" mellett; a desktop pirula-sor `d-none d-lg-flex`-fel rejtve marad mobilon. Új `.mobile-gyt-picker` CSS-scope a menü bal-igazításához (a képernyő bal szélén ülő vezérlőnél a jobbról-kinövő alapértelmezés kilógott volna).
- `.gyt-cal-wrap` mobilon `max-height: 65vh; overflow-y: auto`-t kapott, a `.gyt-cal-corner`/`.gyt-cal-day-header` `position: sticky; top: 0`-t — a hét-fejléc rögzítve marad görgetés közben.

**Tesztelve böngészőben, asztali (1280px) és mobil (375px), világos és sötét módban:** a percpontos időválasztás és a kétféle ütközés-kezelés (felülbírálható vs. blokkoló) mindkét módban helyesen működik; JS-méréssel megerősítve a szabad/foglalt szín-felcserélés (`rgb(47,111,237)` tömör vs. `rgba(139,92,246,0.3)` fakó); a naptár teljes szélességben jelenik meg; a mobil legördülő a képernyőn belül nyílik és helyesen működik; a mobil naptár fejléce görgetés közben ténylegesen rögzítve marad (JS-méréssel: `headerRect.top === wrapRect.top` görgetés után is). Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.08.28. — SALES szerepkör lezárva (tartalom/logika)

Marci megerősítése: "a sales fiókot rögzítjük a tartalmi, logikai kapcsolatokat mentjük. A design valószínűleg később módosulni fog kicsit."

Ezzel a SALES szerepkör (7 naptár-integrációs kör után) a TARTALOM és a LOGIKAI KAPCSOLATOK szintjén **lezártnak minősül** — az oldal-szerkezet (hívásaim / hozzárendelések / üzenetek), az adatmodell (`SalesCall` → `SalesClient` → `bookings`, `SalesDataContext`-en keresztül megosztva), a közös `AppointmentEditorModal` és az admin-guard integráció mind véglegesnek tekinthető. **Ez a lezárás kifejezetten ELTÉR a korábbi fázis-lezárásoktól** (Főoldal, Bejelentkezés, ÜF/GYT/SALES alap, ADMIN) abban, hogy csak a tartalmi/logikai réteget rögzíti — Marci előre jelezte, hogy a vizuális design (színek, térközök, elrendezés finomságai) egy későbbi körben még várhatóan módosul, ez a lezárás ezt nem zárja ki és nem blokkolja.

A `Design jegyzet.md`-ben egy új "Státusz (2026.08.28.)" sor és egy összefoglaló 38. pont rögzíti a SALES szerepkör véglegesített szerkezetét, a Fázis 1/2/3/4 lezárások mintájára, de a fenti megkülönböztetéssel kiegészítve.

## 2026.08.29. — ÜF "szintjeid" oldal: gyakorlat-részletek lenyithatóvá tétele

Marci kérése: a videó alatt eddig a cím, a rövid leírás és a GYT-megjegyzés is mindig látszott — ezt egyszerűsítjük úgy, hogy csak 2 dolog maradjon mindig látható (időszak-sor, gyakorlat kódja+neve), minden más egy lenyíló mögé kerüljön (kiinduló helyzet, ismétlésszám, megtartás, GYT-megjegyzés).

**Megvalósítás:**
- `src/data/tornaSzintek.ts`: az `Exercise` típus `desc` mezője `start`-ra egyszerűsítve (csak a kiinduló helyzet szövege — az `.desc`-et máshol semmi nem használta, biztonságos refaktor). Új `repCount(code)` függvény: egységesen 10, a négykézláb gyakorlatoknál (A02, A03) 15.
- `src/pages/Gyakorlatok.tsx`: új `detailsOpen`/`holdInfoOpen` state, szint-váltáskor mindkettő visszaáll. A kártyán a videó alatt csak az időszak-sor és a kód+név látszik alapból; egy "gyakorlat részletei ▾" gomb (a `GytVideokiosztas.tsx` "limitációk" panelről átvett chevron-mintával) nyitja/zárja a részleteket: kiinduló helyzet, "ismétlésszám: [X]x", "megtartás: [X]× 3s" egy ⓘ gombbal, amire kattintva megjelenik "(2 naponta 1 s-el hosszabb ideig)", végül a GYT-megjegyzés (ha van).
- Új `.info-toggle` CSS-osztály (`components.css`) az ⓘ gombhoz.
- **Rögzítve a checklist-fázishoz** (Marci kifejezett kérésére, "most csak leírtam a logikát... rögzítsd"): a megtartás ideje 3 másodperccel indul, minden 2. napon +1 másodperccel nő (3,3,4,4,5,5,...max 10s), de magas vérnyomás esetén sosem megy 4 másodperc fölé (3,3,4, ott marad). Ez a szabály a `tornaSzintek.ts`-ben már korábban is megvolt (`HOLD_START_SECONDS`/`HOLD_STEP_SECONDS`/`HOLD_STEP_DAYS`/`maxHoldSeconds()`), a jelen kör csak dokumentálta és az ÜF-oldalon statikus (nem dinamikusan számolt) formában jelenítette meg — a tényleges napi kiszámítás a jövőbeli checklist-funkció feladata.

**Tesztelve böngészőben, asztali (1280px) és mobil (375px), világos és sötét módban:** alapállapotban csak az időszak és a "S05 Hason fekvés, dinamikus" látszik; a lenyíló megnyitásra megjelenik mind a 4 sor (kiinduló helyzet, ismétlésszám, megtartás, megjegyzés); az ⓘ helyesen mutatja/rejti a magyarázatot; szint-váltáskor a lenyílók visszazáródnak; mobilon és sötét módban a szöveg helyesen tördelődik/kontrasztos. Konzol-hiba (a jól ismert, korábban is dokumentált stale HMR hiba kivételével) nem jelentkezett, `npm run build` hibamentes.

## 2026.08.31. — ÜF "szintjeid" oldal: gyakorlat-változatok táblázatba rendezve, a forrásdokumentum szerint

Marci korrekciója: az előző körben bevezetett egységesített ismétlésszám-szabály ("10x, négykézlábnál 15x") nem felelt meg a "torna szintek.odt" forrásdokumentumnak — minden gyakorlatnak több (A/B/C/D, néhol A–G) kartartás-változata van, mindegyiknél saját, ténylegesen eltérő ismétlésszámmal. Marci kérése: ragaszkodjunk szó szerint a dokumentumhoz, semmit ne találjunk ki a leíráshoz vagy az ismétlésszámhoz kapcsolódóan.

**Megvalósítás:**
- A "torna szintek.odt" teljes szövegét kinyertük (`textutil -convert txt`) és mind a 20 gyakorlat összes kartartás-változatát (KH + ismétlésszám) átvezettük.
- `src/data/tornaSzintek.ts`: az `Exercise` típus `start: string` mezője helyett `variants: ExerciseVariant[]` (`{ label, start, reps }`) — annyi elemmel, ahány változat ténylegesen szerepel a dokumentumban (4 a legtöbbnél, 7 a dinamikus S05/S08/S11-nél, 2 az A02/A03-nál). A `repCount()` függvény és az előző kör egységesített szabálya törölve. Ahol a dokumentum "K: A" hivatkozással jelezte, hogy egy változat ismétlésszáma megegyezik egy korábbival, a hivatkozott változat saját, dokumentumban szereplő számát vettük át. S13-nál, ahol a dokumentum nem ad számot, a `reps` mező a dokumentum saját leíró szövegét tartalmazza. Egy elírás javítva: A07 negyedik változata a forrásban tévedésből ismét "B"-nek volt jelölve, ezt "D"-re javítottuk (a szöveges tartalom változatlan).
- `src/pages/Gyakorlatok.tsx`: a "gyakorlat részletei" lenyíló mostantól egy 4 oszlopos táblázatot mutat (gyakorlat / kiinduló helyzet / ismétlésszám / megtartás), soronként egy kartartás-változattal. Új `.exercise-table` CSS-osztály (`components.css`). Mobilon a táblázat egy `overflowX: auto` dobozban van, csak a "kiinduló helyzet" oszlop tördelődik szabadon — a táblázat a saját dobozában görgethető, az oldal maga nem szélesedik túl.

**Tesztelve böngészőben, asztali (1280px) és mobil (375px), világos és sötét módban:** a S05 (7 változat, A–G) és S03 (4 változat, A–D) táblázatai helyesen jelennek meg a valódi, dokumentumból származó ismétlésszámokkal; mobilon a táblázat a saját dobozában vízszintesen görgethető (JS-méréssel megerősítve, hogy az oldal maga nem görgethető oldalra); sötét módban a táblázat kontrasztja megfelelő. Konzol-hiba (a jól ismert stale HMR hiba kivételével) nem jelentkezett, `npm run build` hibamentes.

## 2026.08.31. — GYT szerepkör: lime "kivel dolgozunk" sáv, videókiosztás "kiosztásra vár" sor átalakítva

Marci kérése: a GYT-oldali "kivel dolgozunk? válassz ügyfelet a listából!" figyelmeztető sáv a saját, mentett lime kiemelőszínünket kapja (nem a korábbi borostyánsárgát). A videókiosztás "kiosztásra vár" során: a szint száma mögött lime háttér, mellette a márka korábban elmentett kettős nyila (balról jobbra, lime színben), mellette a javasolt gyakorlat kódja+neve "-javasolt" utótaggal, a felette lévő kód-név elrendezését követve; jobb oldalon a "kiosztásra vár" jelvény helyén a "más videó" legördülő menü.

**Megvalósítás:**
- `src/styles/components.css`: `.select-client-notice` háttere `var(--lime)`-ra, szövege `var(--navy)`-ra cserélve (ugyanaz a pár, mint a `.badge-fyb`/`.status-chip--pending`-nél). Új `.level-row-num--highlight` (lime háttér/navy szöveg pill a szint-számhoz) és `.chevron-unit--mask` (CSS mask-alapú, színezhető chevron-változat).
- `src/components/Chevron.tsx`: új, opcionális `color` prop — ha meg van adva, `mask-image` technikával (mint az `Icon.tsx`-nél) tetszőleges színre szinezi a nyíl-grafikát; a `color` nélküli meglévő használati helyek változatlanok.
- `src/pages/GytVideokiosztas.tsx` `LevelRow`: `state==='nyitva'` esetén a szint-szám lime jelvényt kap, a korábbi "javasolt: X" gomb helyett egy chevron+kód+cím+"-javasolt" sor jelenik meg (a "kiosztva" sorok kód/cím-stílusával), a jobb oldali állapot-jelvény helyén pedig a "más videó" legördülő (a `VideoPickerInline`-t `suggested` prop nélkül hívva, ami elrejti a régi gombot). Ugyanez a mintázat a mobil lenyíló nézetben is.

**Tesztelve böngészőben, asztali (1280px) és mobil (612px), világos és sötét módban:** a lime sáv és a "kiosztásra vár" sor új elrendezése JS-méréssel is megerősítve (lime/navy `rgb(215,232,52)`/`rgb(26,38,52)`); a "más videó" legördülő megnyitása és kiválasztása helyesen működik, a sor ezután "kiosztva" állapotba vált. Konzol-hiba (a jól ismert stale HMR hiba kivételével) nem jelentkezett, `npm run build` hibamentes.

## 2026.08.31. — Videókiosztás "kiosztásra vár" sor: design + funkció korrekció

Marci finomító kérései az előző körre: a szint-szám igazodjon a fölötte lévő sorokhoz, a háttérdoboz legyen nagyobb, a kettős nyíl asztali nézetben lógjon túl a doboz keretén és legyen a jelvénnyel egyező magasságú, a javasolt szint legyen kattintható enyhe lime háttérrel, a "más videó" gomb mérete egyezzen a "még nem kiosztható" jelzésével, mobilon pedig a lenyitott tartalom jelenjen meg középre rendezve, egymás alatt.

**Megvalósítás:**
- `src/styles/components.css`: `.level-row-num--highlight` nagyobb paddingot kapott, negatív `margin-left`-tel kompenzálva (a szöveg így a sima sorokéval egy vonalban marad, a doboz mégis nagyobb). Új `.level-row-num-cell` (relatív konténer) és `.level-row-num-chevron` (abszolút pozicionált, a jelvénnyel egyező magasságú, a jelvény jobb szélén túllógó nyíl — `margin-top`-tal középre igazítva, NEM `transform`-mal, mert a `Chevron` `direction="right"` esete saját inline `transform:scaleX(-1)`-et állít be, ami felülírt volna egy CSS-osztályból jövő `translateY`-t). Új `.level-select--chip-sized` a "más videó" gomb `.status-chip`-pel egyező méretre húzásához.
- `src/pages/GytVideokiosztas.tsx`: a javasolt-szöveg mostantól egy `btn-fyb btn-fyb-suggested` kattintható gomb (a kód+cím elrendezéssel), ami közvetlenül kiosztja a javasolt videót. `VideoPickerInline` új `chipSized` propja. A mobil lenyíló panel `align-items-start` → `align-items-center`.

**Tesztelve böngészőben, asztali (1280px) és mobil (500px), világos és sötét módban:** JS `Range`-méréssel megerősítve, hogy a szint-számok szövege pixelre pontosan igazodik egymáshoz; a jelvény és a nyíl középpontja megegyezik, a nyíl ténylegesen túllóg a jelvényen; a "más videó" gomb magassága pontosan egyezik a "még nem kiosztható" jelvényével (26.88px mindkettő); a javasolt gombra kattintva a szint azonnal kiosztásra kerül; mobilon a lenyitott tartalom középre rendezve, egymás alatt jelenik meg. Konzol-hiba (a jól ismert stale HMR hiba kivételével) nem jelentkezett, `npm run build` hibamentes.

## 2026.08.31. — Videókiosztás: javasolt gomb belső igazítása, "más videó" szürke perem, mobil nyíl-magasság

Marci további finomító kérései az előző körre: a javasolt gombon BELÜL a kód és a név is igazodjon a fölötte lévő sor kód/cím-elemeihez; a "más videó" gombnak legyen szürke pereme; telefon nézetben a dupla nyíl legyen olyan magas, mint a szöveg, amire mutat.

**Megvalósítás:**
- `src/styles/components.css`: új `.suggested-video-btn`/`.suggested-video-btn-code` — a kód fix szélességű (a rács col2-jével egyező) + a rács oszlopközével egyező jobb margóval, a gomb bal paddingja (a `.btn-fyb` keretét is beleértve) negatív margóval semlegesítve. Két buktató menet közben: a `<button>` alapértelmezett középre igazítása felülírva `text-align:left`-tel, az öröklött `.btn-fyb` gap-je pedig `gap:0`-ra állítva (különben ráadódott az explicit margókra). A "más videó" gomb visszakapta a szürke keretet, a magasság-egyezés egy fix `height` értékkel (a jelvény mért magassága) maradt meg `box-sizing:border-box` mellett. Új `.chevron-svg--text-height` a mobil nyílhoz, CSS `lh` egységgel (a szöveg tényleges sormagassága).
- `src/pages/GytVideokiosztas.tsx`: a javasolt gomb JSX-e a fenti CSS-osztályokat kapja; a mobil nyíl `chevron-svg--text-height` classNamet kapott.

**Tesztelve böngészőben, asztali (1280px) és mobil (500px), világos és sötét módban:** JS `Range`-méréssel megerősítve, hogy a javasolt gomb kódja és címe pixelre pontosan igazodik a fölötte lévő sorhoz; a "más videó" gomb magassága a szürke perem hozzáadása után is pontosan egyezik a "még nem kiosztható" jelvényével; mobilon a nyíl és a mellette lévő szöveg sormagassága pixelre egyezik. Konzol-hiba (a jól ismert stale HMR hiba kivételével) nem jelentkezett, `npm run build` hibamentes.

## 2026.08.31. — GYT szerepkör: új "naptár" oldal (SALES naptár-struktúra átemelve), új ügyfél-jelzés

Marci kérése: a SALES-nél kialakított naptár-struktúrát emeljük át a GYT fiókba — itt a GYT látja a saját naptárát a SALES által beosztott új ügyfelekkel, és kezelhet további időpontokat. Előtte 3 tisztázó kérdést tettünk fel (nav-elhelyezés, "új ügyfél" jelölés forrása, naptár szerkeszthetősége) — mindháromnál Marci az ajánlott választ erősítette meg.

**Megvalósítás:**
- A nav-menü korábban zárolt "kapacitás" menüpontja feloldva és "naptár"-ra átnevezve, a videókiosztás mögé sorolva.
- Új `src/pages/GytNaptar.tsx`: "mai konzultációk"/"naptáram" váltókapcsoló (ugyanaz az `.auth-tabs` minta, mint a SALES "hívásaim" oldalán). A "naptáram" nézet a MEGLÉVŐ `GytWeeklyCalendar`+`AppointmentEditorModal` párost használja, a SALES `getBaseDaySlots('kollegabor', ...)` demo-adatát egy helyi `overlay` state fedi le (a SALES `SalesDataContext` bookings-mintáját követve) — csak az overlay-ben létrehozott/módosított időpontok szerkeszthetők, a demo-generált foglalt sávok inertek maradnak. A "mai konzultációk" lista (időpont/név/Google Meet-link) egy új `.consultation-row-grid` valódi CSS Grid-del jelenik meg, minden méretnél (nem csak asztalin).
- Új `generateMeetLink(seed)` segédfüggvény (`calendarData.ts`) — determinisztikus, kitalált `meet.google.com/xxx-yyyy-zzz` linket ad.
- `gytClients.ts`: új, opcionális `isNew` mező a `Client` típuson; Varga Dániel és egy új demo-ügyfél (Fekete Nóra) kapta meg. Új `newClientsCount` származtatott érték.
- `AppLayout.tsx`/`NavItem`: új, opcionális `badge` mező — lime `.nav-badge-dot` jelvény a nav-menüponton. `GytUgyfelek.tsx`: `.new-client-badge` ("új") az új ügyfelek neve mellett a listában.

**Egy buktató menet közben:** a "mai konzultációk" lista mobil nézetében a fejléc "IDŐPONT" szövege szélesebb volt egy fix `3.5rem` első oszlopnál, mint a rövid "17:00" adat-értékek, ezért belelógott a "NÉV" oszlopba — javítva `auto` oszlopszélességre (soronként a saját tartalmához igazodik).

**Tesztelve böngészőben, asztali (1280px) és mobil (400px), világos és sötét módban:** a nav lime pöttye helyesen "2"-t mutat, az ügyfél-listában Varga Dániel és Fekete Nóra "új" jelzést kap; a "mai konzultációk" a mai nap 3 demo-foglalását mutatja; a "naptáram" a Kollé Gábor-színekkel teljes szélességben jelenik meg; egy szabad sávra kattintva új időpont hozható létre, visszakattintva szerkeszthető/törölhető; egy demo-generált foglalt sávra kattintva nem történik semmi (a SALES-konvenciónak megfelelően); egy új ügyfélre váltva a videókiosztás oldal hibamentesen működik. Konzol-hiba (a jól ismert stale HMR hiba kivételével) nem jelentkezett, `npm run build` hibamentes.

## 2026.08.31. — GYT naptár: színkód, "alkalom" oszlop, 3 időpont-típus (szabad/terv/konzultáció), "+" gomb

Marci finomító kérése az előző körre: a "mai konzultációk" listában "google meet" helyett "hívás linkje" és egy "alkalom" oszlop (a nevek mellett álló szám); a "naptáram" nézetben egységes, a SALES-kolléga-színtől független színkód (1. alkalom mindig lime, lefoglalt mentett menta, tervezett világos menta, szabad halvány narancssárga); üres helyre kattintva is létrehozható időpont; egy "+" gomb a fül-váltó mellett; egy 3-típusú (szabad/terv/konzultáció) létrehozó popup eltérő mezőkészlettel; egy "terv" sávra kattintva egy mini-popup (meet link rögzítése / módosítás).

**Megvalósítás:**
- `src/styles/theme.css`: új `--mint-rgb`, `--pale-orange`(-rgb) tokenek, fixek (nem mód-függők), mint a macOS-színek.
- `src/components/GytWeeklyCalendar.tsx`: új, opcionális `onEmptySlotClick` prop — az eddig `null`-t visszaadó, állapot nélküli `SlotBlock` most (ha a prop meg van adva) egy láthatatlan, kattintható sávot renderel. Additív, a SALES oldalt nem érinti.
- `src/data/gytClients.ts`: a `Client` típus kötelező `email`/`phone` mezőt kapott, minden demo-ügyfélhez kitöltve (a terv/konzultáció létrehozásakor ebből töltődik automatikusan).
- Új `src/components/GytAppointmentModal.tsx`: a GYT saját naptárának időpont-szerkesztője, "időpont típusa" választóval (szabad/terv/konzultáció), típusonként eltérő mezőkészlettel, meet link generálással (konzultáció).
- `src/pages/GytNaptar.tsx` átdolgozva: `OverlayEntry` most `{type, clientId, name, alkalom, meetLink}`; `getEntryMeta`/`getOwnSlotColor` a fenti színkódot számolja; `nextAlkalomForClient` automatikusan számozza az alkalmakat a 2 hetes demo-ablak + overlay alapján; új "+" `.circle-icon-btn--add` gomb; egy "terv" sávra kattintva mini-popup, "módosítás"-ra a teljes szerkesztő.

**Két hiba, böngészős teszt közben derült ki, mindkettő javítva:** (1) a "+" gomb mindig ugyanazt az alapértelmezett dátumot/órát ajánlotta, ami néha véletlenül egybeesett egy meglévő bejegyzéssel — a konfliktus-ellenőrzés ezt tévesen "önmagával" azonosította és csendben felülírta volna; javítva egy explicit `isNew` jelzővel az `editingSlot`-on, amit a hívó állít be, nem a dátum/óra véletlen egyezése. (2) védekező jelleggel a szerkesztő popup egy, a cél-sávhoz kötött `key` propot is kapott.

**Tesztelve böngészőben, asztali (1280px) és mobil (400px), világos és sötét módban:** JS-méréssel megerősítve mind a 4 szín; mindhárom típus létrehozása, a meet link generálás, a "terv" mini-popup és a "módosítás" átmenet helyesen működik; a fenti hiba explicit reprodukálva és megerősítve javítva; egy demo-generált foglalt sávra kattintva továbbra sem történik semmi; a SALES "hívásaim/naptár" oldala (a megosztott komponens érintése ellenére) változatlanul működik. Konzol-hiba (a jól ismert stale HMR hiba kivételével) nem jelentkezett, `npm run build` hibamentes.

## 2026.08.31. — GYT naptár hibajavítás: demo-eredetű időpontok is megnyithatók, kuka ikon a törléshez

Marci hibajelzése: a naptárba bekerült időpontokat nem lehetett megnyitni. Ok: a demo-generált (`getBaseDaySlots`) foglalások — ami a GYT saját naptárának TÖBBSÉGÉT adja — tudatosan inertek voltak (a SALES "gyt naptárak" mintáját követve), de itt ez azt jelentette, hogy szinte semmi nem volt megnyitható.

**Megvalósítás:**
- `src/pages/GytNaptar.tsx`: a `getEntryMeta()` mostantól a demo-eredetű bejegyzésekhez is felold egy `clientId`-t (név szerinti egyezés `gytClients.ts`-sel), így ezek is szerkeszthetők/törölhetők, mint egy saját felvételű konzultáció. Új `removedKeys: Set<string>` állapot "elfedi" a törölt (vagy elmozgatott) demo-sávokat, mivel a `getBaseDaySlots` egy tiszta függvény, nem módosítható helyben.
- `src/components/GytAppointmentModal.tsx`: az "időpont törlése" gomb kuka-ikont kapott; a törlés-megerősítő szövege "biztos, hogy törlöd az időpontot?" lett, a gombok "igen"/"nem" (Marci pontos megfogalmazása szerint). A "terv" sáv mini-popupja (GytNaptar.tsx) is kapott egy önálló kuka-ikon törlés-gombot, ugyanazzal a megerősítő szöveggel — korábban ott egyáltalán nem volt törlési lehetőség.
- Melléktalált hiba: a modal lábléce keskeny mobil nézetben túllógott, amikor a törlés-gomb (az új ikon miatt) két sorba tördelődött — `flex-wrap` hozzáadásával javítva.

**Tesztelve böngészőben, asztali (1280px) és mobil (400px), világos és sötét módban:** egy demo-eredetű foglalásra kattintva sikeresen megnyílik és szerkeszthető/törölhető a szerkesztő; törlés után a sáv ténylegesen üressé válik; a "terv" mini-popup kuka-ikonja is helyesen töröl megerősítés után; a lábléc-túllógás JS-méréssel megerősítve javítva. Konzol-hiba (a jól ismert stale HMR hiba kivételével) nem jelentkezett, `npm run build` hibamentes.

## 2026.08.31. — GYT naptár: 4 korrekció + SALES/GYT workflow-átvilágítás

Marci 4 korrekciója az előző körre: a "szabad" időpont is legyen törölhető; az 1. alkalomnál ne kelljen meet-linket létrehozni (azt már a sales elküldte); a "terv" színe váltson át a "konzultáció" színére, ha rögzítjük; egy nulláról létrehozott időpont nem jelent meg a naptárban. Utána teljes SALES/GYT naptár-workflow átvilágítást kért.

**Megvalósítás:**
- `src/pages/GytNaptar.tsx`: `handleSlotClick` mostantól minden overlay-bejegyzést (szabad is) szerkeszthetőnek/törölhetőnek kezel, csak a demo-eredetű "szabad" és a teljesen üres óra marad "új felvétel". `handleGenerateMeetLinkForTerv` a meet link mentésével egyszerre a típust is `konzultacio`-ra váltja (a szín is frissül). Javítva egy hiba: `handleSaveAppointment` mentéskor most explicit törli a mentett kulcsot a `removedKeys`-ből is, különben egy korábban törölt, majd újra felhasznált sáv "láthatatlan" maradt volna.
- `src/components/GytAppointmentModal.tsx`: új `previewAlkalom` prop — ha a kiválasztott/szerkesztett ügyfélnél az alkalom 1, a "meet link létrehozása" gomb helyett egy tájékoztató szöveg jelenik meg ("az 1. alkalom hívás-linkjét már elküldte a sales"). Ugyanez a szabály a "terv" mini-popupjában is.

**SALES/GYT workflow-átvilágítás — 1 megállapítás:** böngészőben végigjátszva a folyamatot (SALES új foglalása Kollé Gábornak → ellenőrzés a GYT saját naptárában) kiderült, hogy egy SALES-oldali új foglalás NEM jelenik meg a GYT saját naptárában — a két oldal külön, egymástól független állapotot használ, csak a közös demo-alapadatot osztják meg. Ez feszül az eredeti "itt látja a sales által kiosztott új ügyfeleket" narratívával, de egy valódi, szerepkörök közötti adatmegosztás egy önálló, nagyobb feladat lenne — ezt NEM építettük meg ebben a körben, Marcival egyeztetni kell előbb.

**Tesztelve böngészőben, asztali (1280px), világos és sötét módban:** mind a 4 korrekció JS-eseménnyel és screenshottal megerősítve; a SALES→GYT teszt megerősítette a fenti megállapítást. Konzol-hiba (a jól ismert stale HMR hiba kivételével) nem jelentkezett, `npm run build` hibamentes.

## 2026.08.31. — Valódi, megosztott naptár-állapot a SALES és a GYT szerepkör között

Az előző kör workflow-átvilágítása egy hiányosságot tárt fel: egy SALES-oldali foglalás nem jelent meg a GYT saját naptárában. Marci kérése: építsük meg most a valódi megosztást.

**Megvalósítás:**
- Új, közös `src/context/CalendarContext.tsx` — a naptár-foglalások (korábban a `SalesDataContext` saját `bookings`-je és a `GytNaptar.tsx` helyi `overlay`-je, két teljesen külön állapot) mostantól EGY közös állapotban élnek. A providert az `App.tsx` gyökerén helyeztük el, a teljes útvonal-fát körülölelve.
- A `SalesDataContext.tsx` a saját booking-logikáját eltávolította, helyette a közös `useCalendar()`-t hívja — ugyanazt az API-t adja kifelé, mint korábban, így a SALES oldalak (`SalesHozzarendeles.tsx`, `SalesHivasaim.tsx`) egyetlen sort sem kellett módosítani.
- `GytNaptar.tsx` a helyi `overlay`/`removedKeys` állapotot lecserélte a közös context hívásaira.

**Kritikus hiba, még commit előtt derült ki böngészős teszt közben:** a `gytClients.ts` és a `salesClients.ts` egymástól függetlenül ugyanazokat az egyszerű azonosítókat használja (`'peter'`, `'gabor'`, `'daniel'`) — a közös állapotban ez azt eredményezte, hogy SALES egy GYT-oldalon felvett foglalásra kattintva TÉVESEN saját, szerkeszthető/törölhető ügyfélként nyitotta meg (mert a `salesClients.ts`-ben is létezik ugyanaz az id). Javítva: a közös állapotban a `clientId` mostantól névtér-előtaggal tárolódik (`"gyt:..."` / `"sales:..."`), mindkét oldal csak a saját előtagú azonosítóit oldja fel, minden mást `undefined`-nek (inertnek) tekint.

**Tudatos, dokumentált korlát:** egy SALES-eredetű foglalást a GYT a név/alkalom/meet-link szintjén helyesen lát, de a hozzá tartozó ügyfél-azonosítót nem tudja feloldani (nincs neki megfelelő `gytClients.ts` rekord) — a két oldal ügyfél-adatmodellje továbbra is teljesen külön rendszer, ennek egységesítése nem volt e kör része.

**Tesztelve böngészőben:** SALES új foglalása Kollé Gábornak → valódi (nem teljes oldal-újratöltéses) átnavigálás a GYT saját naptárára → a foglalás ténylegesen megjelenik ott, helyes színnel és a "mai konzultációk" listában is; fordítva is működik. Az azonosító-ütközés hibája explicit reprodukálva, majd a javítás után explicit megcáfolva. A korábbi körök összes GYT-oldali viselkedése (szabad/terv/konzultáció kezelés, 1. alkalom szabály, szín-váltás) újra megerősítve a refaktor után; a SALES oldal (gyt naptárak, saját naptár) változatlanul működik. Konzol-hiba (a jól ismert stale HMR hiba kivételével) nem jelentkezett, `npm run build` hibamentes.

## 2026.09.01. — A két ügyfél-nyilvántartás (SALES és GYT) összevonása

Marci hibajelzése: egy SALES-oldali frissen hozzárendelt ügyfél nem jelent meg "új"-ként a GYT "ügyfeleim" listájában. Ok: az előző kör (ld. fent) csak a naptár-foglalások clientId-ütközését hidalta át — a mögöttes probléma, hogy a SALES (`salesClients.ts`) és a GYT (`gytClients.ts`) két teljesen külön ügyfél-listát vezetett, megmaradt. Marci kérése: vonjuk össze a két rendszert.

**Megvalósítás:**
- Új `src/data/initialClients.ts` — egyetlen, összevont `Client` típus mindkét szerepkör mezőivel (SALES: `paid`, `startTime`, `assignedGytId`; GYT: `isNew`, `mode`, `levels`, `history`, `bulkLevels`, kötelező `variables`). A `gytClients.ts` és a `salesClients.ts` törölve.
- Új `src/context/ClientsContext.tsx` — a `CalendarContext` mintáját követve egyetlen `clients` állapot, `useClients()`-en keresztül osztva a SALES és a GYT szerepkör között. Az `App.tsx`-ben a `ClientsProvider` a `CalendarProvider` köré kerül, mert a `CalendarContext` a demo-eredetű bejegyzések névfeloldásához az élő ügyfél-listát olvassa.
- A `SalesDataContext.tsx` a saját `SalesClient[]` állapotát eltávolította, helyette `useClients()`-et hívja — kifelé ugyanazt az API-t adja, mint korábban. A `SalesHozzarendeles.tsx`-ben a korábbi `assignedGyt` (display-név string) mező megszűnt — a megjelenítendő GYT-nevet mostantól mindenhol az `assignedGytId`-ból vezetjük le.
- A nav-menü "új ügyfél" lime pöttye a korábbi statikus `newClientsCount` helyett mostantól élőben, a közös `clients` állapotból számolódik (`App.tsx`, `AppRoutes` komponens) — azonnal frissül, ahogy egy ügyfél `isNew` jelzője változik.
- Feltárt rés: egy frissen hozzárendelt ügyfélnek nincs `mode`-ja, a `GytVideokiosztas.tsx` ezért korábban üresen hagyta volna az oldal alját — új "még nem kezdte el a videókiosztást" kártya, "videókiosztás indítása" gombbal, ami feltölti az 1-5. szintet és törli az `isNew` jelzőt.

**Tesztelve böngészőben:** SALES-ből új ügyfél felvétele Kollé Gábornak → azonnal megjelenik a SALES listában a helyes GYT-névvel; a GYT "ügyfeleim" oldalán lime "új" jelvénnyel, a nav-pötty élőben nő; a videókiosztás oldal helyesen mutatja az "indítás" kártyát, utána az 1. szintet, és a nav-pötty élőben csökken; a GYT saját naptárában a foglalás helyes színnel megjelenik és megnyitható. Konzol-hiba (a jól ismert stale HMR hiba kivételével) nem jelentkezett, `npm run build` hibamentes.

## 2026.09.01. — Naptár-kapcsolat az "ügyfeleim" tényleges szint-haladásával

Marci hibajelzése közvetlenül az előző kör után: Varga Dániel "új"-ként van bent, a videókiosztásnál is az 1. szint van soron nála, de a naptárban "Varga Dániel 2" jelent meg, nem is lime színnel. Ok: a naptár demo-generátora (`calendarData.ts` `getBaseDaySlots`) az "alkalom" számot egy, a gyakorlat-kiosztástól szándékosan független, órától/naptól függő képlettel adja — ez korábban dokumentált, tudatos döntés volt, de Marci szerint most már kapcsolat kell a két rendszer között.

**Megvalósítás:**
- Új `realNextAlkalom()` segédfüggvény (`CalendarContext.tsx`): egy folyamatban lévő (`mode: 'kozben'`, vagy még el sem indított) valós ügyfélnél a következő alkalom = a lezárt szintek száma + 1 — ugyanaz a szám, amit a videókiosztás oldal "kiosztásra vár"-ként mutat.
- A korrekciót `getEffectiveSlot` (a naptár-cella feliratszövege), `getBookingMeta` (a szín-döntés alapja) és `nextAlkalomForClient` (új időpont ajánlott alkalma) egységesen alkalmazza, a már meglévő név szerinti ügyfél-egyeztetéssel (ld. előző kör). Kitalált, nem-regisztrált demo-nevekre (a másik 2 kolléga filler-ügyfelei) nem vonatkozik.
- Mivel `getEffectiveSlot` a SALES és a GYT közös függvénye, a javítás mindkét oldalon (GYT saját naptár, SALES "gyt naptárak") egyszerre, külön kezelés nélkül érvényesül.

**Tesztelve böngészőben:** Varga Dániel minden korábban szórt (1/2/3/4) számú időpontja mostantól egységesen "1"-ként, lime színnel jelenik meg; Kovács Gábor (2 lezárt szint) egységesen "3"-ként, mentett menta színnel; Péter (`mode: 'utana'`) számozása szándékosan változatlan. Egy Varga Dániel-időpontra kattintva a szerkesztő helyesen előre kitöltve nyílik meg. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.01. — Meet link megjelenítése a popupon, hiányzó "+" ikon javítása

Marci 3 pontos korrekciója: (1) az 1. alkalom popupja mutassa is a meet linket, ne csak egy szöveget; (2) egy már lefixált és kiküldött további időpont popupja is mutassa a linket, gomb helyett; (3) a "naptáram" melletti kerek gombból hiányzik a "+" ikon.

**Megvalósítás:**
- Új `resolveMeetLink()` (`CalendarContext.tsx`): ha egy bejegyzésnek van tárolt linkje, azt adja vissza; ha nincs, de az alkalom 1, egy determinisztikus (mindig ugyanazt adó) álca-linket generál menet közben — sem a demo-eredetű, sem a korábbi SALES-eredetű bejegyzések nem tároltak tényleges linket, csak egy szöveges "már elküldte a sales" jegyzetet.
- `GytAppointmentModal.tsx`: a link MEGLÉTE dönt elsőként (nem az "1. alkalom-e" jelző) — ha van link, azt mutatja megfelelő felirattal, csak hiányában esik vissza a puszta szövegre vagy a "létrehozás" gombra.
- CSS-hiba a "+" gombnál: az `Icon` komponens maszk-alapú ikonja (`.icon-fyb`) saját `color: var(--color-primary)` szabálya pontosan egybeesett a gomb türkiz háttérszínével, ezért az ikon láthatatlan volt — a SALES oldal ugyanilyen gombja csak azért működött eddig is, mert az sima "+" szöveget használ, nem ezt a komponenst. Javítva egy célzott `.circle-icon-btn--add .icon-fyb` override-dal.

**Tesztelve böngészőben:** Varga Dániel (1. alkalom) popupja valódi linket mutat; Kovács Gábor (3. alkalom) "meet link létrehozása" gombja megnyomva előállítja a linket, mentés után a popup újranyitva ugyanazt a linket mutatja (nem regenerálódik); a "+" ikon világos és sötét módban is látszik. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.01. — Naptár/naptáram workflow-egyszerűsítés

Marci kérésére elemzést készítettem a GYT naptár-időpont-kezelés jelenlegi kattintás-útvonalairól (túl sok popup-réteg, nehézkes "szabad" törlés, kézi meet-link generálás), és 3 javaslatot adtam. Mindhármat jóváhagyta (a "B" javaslat kuka-ikonos gyorsítása nélkül).

**A — kevesebb popup:** a "terv" sávra kattintáskor megjelenő 2-gombos köztes popup megszűnt, minden sáv (szabad/terv/konzultáció) egyenesen a teljes szerkesztőt nyitja meg.

**B — egyszerűbb törlés:** a "szabad" jelölés törlése megerősítő kérdés nélkül, azonnali (terv/konzultáció törlésénél a megerősítés marad).

**C — automatikus meet link + másolás/megosztás:** a link a kézi "létrehozás" gomb helyett automatikusan, determinisztikusan megjelenik, amint van kiválasztott ügyfél (terv VAGY konzultáció típusnál) — még mentés előtt is látszik, élő előnézetként. Mellette új "másolás" (vágólap) és "megosztás" (előre kitöltött `mailto:` az ügyfél címére) gomb.

**Tesztelve böngészőben:** "szabad" sáv azonnal törlődik megerősítés nélkül; "terv" típusú bejegyzés létrehozásakor a link+másolás+megosztás gombok kliens-választás után azonnal megjelentek; a sávra visszakattintva egyenesen a teljes szerkesztő nyílt, köztes popup nélkül, a mentett link nem változott újranyitáskor; "terv"/"konzultáció" törlésénél a megerősítő kérdés változatlanul megjelent. A "megosztás" mailto-linkje JS-sel ellenőrizve helyesen tartalmazta az ügyfél adatait. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.01. — Hibajavítás: demo-eredetű "szabad" sávok nem voltak szerkeszthetők

Marci hibajelzése: a naptárban maradt "szabad" színkódú (narancssárga) sávok úgy viselkedtek, mintha nem is lennének ott. Kiderült: a korábbi (46. pont) javítás, ami a demo-eredetű bejegyzéseket szerkeszthetővé tette, csak a "konzultáció" típusú demo-sávokra vonatkozott — a demo-eredetű "szabad" sávok (a rács nagy része) tévesen mindig "új felvételként" nyíltak meg, törlés-gomb nélkül, mintha ott semmi sem lenne.

Javítás: `GytNaptar.tsx` `handleSlotClick()` feltétele kibővítve `meta.kind === 'konzultacio' || meta.kind === 'szabad'`-ra — mostantól minden demo-eredetű "szabad" sáv is létező bejegyzésként nyílik meg, törlés-gombbal, és a legutóbbi (B) javítás szerint azonnal törölhető.

Ellenőriztem azt is, hogy ez a SALES "gyt naptárak" nézetében is látszik: mivel mindkét oldal ugyanazt a közös `getEffectiveSlot`-ot olvassa, egy GYT-oldalon törölt "szabad" sáv azonnal, ugyanabban a session-ben eltűnik a SALES nézetéből is (mind az összesített, mind az adott kolléga saját lapján).

**Tesztelve böngészőben:** egy soha nem mentett demo "szabad" sávra kattintva a szerkesztő "időpont szerkesztése" címmel, törlés-gombbal nyílt meg; törlés után a sáv azonnal eltűnt, majd a SALES "Kollé Gábor" saját naptár-lapján ugyanaz a sáv szintén üresen jelent meg. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.01. — Lime→terv színváltás javítása, óra:perc pontosságú időpont-választó

Marci 2 pontos korrekciója: (1) egy lime (1. alkalmú) időpontot "terv"-re váltva a színe nem változott; (2) a GYT időpont-választója is tudjon óra:perc pontosan választani, ne csak egész órát.

**Javítás 1:** `GytNaptar.tsx` `getSlotColor()`-jában az "1. alkalom → lime" szabály a "terv → világos menta" szabály ELŐTT futott, ezért egy lime bejegyzést terv-re váltva a lime-szabály felülírta a terv-szabályt. A sorrend megcserélve: a típus (terv) most elsőbbséget élvez, a lime csak konzultáció típusnál számít.

**Javítás 2:** `GytAppointmentModal.tsx` óra-legördülője natív `<input type="time">` mezőre cserélve (ugyanaz a minta, mint a SALES "hívásaim" saját naptáránál). A naptár-rács továbbra is 1 órás sávokban gondolkodik (az óra dönti el a foglalt cellát/ütközést), a perc csak a bejegyzés pontos, megjelenített kezdési idejét finomítja — ehhez a közös `Booking`/`BookingMeta` típus új `minute` mezőt kapott, a "mai konzultációk" lista pedig a pontos időt mutatja.

**Tesztelve böngészőben:** lime Varga Dániel-időpontot terv-re váltva a szín azonnal világos mentára változott (JS-sel mérve). Az időpont-mezőben natív óra:perc kerék jelent meg; 10:15-re állítva és mentve a "mai konzultációk" lista helyesen "10:15"-öt mutatott. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.01. — ÜF "konzultációk" oldal

Marci megkérdezte, mire jó a meet-link "másolás"/"megosztás" gomb — kiderült, a valós cél az, hogy az ügyfél a linket a saját fiókján belül kapja meg. Mivel az ÜF-oldalnak eddig nem volt a közös naptár-állapothoz kapcsolódó felülete, Marci egy új "konzultációk" menüpontot kért: egy lista (pl. "1. konzultáció 2026.09.15. 9:00, link"), ami a SALES által létrehozott 1. konzultációval indul (csak ha a "fizetve" be van pipálva), és csak akkor bővül, amikor a GYT egy TOVÁBBI, ténylegesen lefixált (nem "terv") időpontot hoz létre.

**Megvalósítás:**
- Új oldalsáv-elem "konzultációk" (`/konzultacioim`), új `UgyfelKonzultaciok.tsx` oldal.
- Az ÜF a demóban mindig "Péter" (`LOGGED_IN_UF_ID = 'peter'`, `initialClients.ts`).
- Új `getClientConsultations(clientId)` a `CalendarContext`-ben: a közös `bookings` állapotból szűri az adott ügyfélhez tartozó, valóban "konzultáció" típusú (nem "terv", nem demo-eredetű) bejegyzéseket, alkalom szerint rendezve.
- A lista csak `client.paid === true` esetén jelenik meg — a kapu csak a megjelenítést vezérli, az adatok a "fizetve" ki/bekapcsolásától függetlenül megmaradnak.
- Megjegyzés: Péter demo-narratívája szerint már 5 szintet teljesített, de mivel ehhez sosem volt valódi SALES-bejegyzés, a "konzultációk" listája üresen indul, amíg tényleges bejegyzés nem születik — ez a gyakorlatok-oldali szint-történettől független, külön demo-réteg.

**Tesztelve böngészőben:** friss állapotban Péter oldala helyesen "még nincs rögzített konzultációd" üzenetet mutatott; a GYT naptárában Péternek felvett "konzultáció" azonnal megjelent az ÜF oldalán; a "fizetve" kikapcsolása elrejtette, visszakapcsolása változatlanul visszahozta a listát. Mobil nézetben a lista helyesen 2×2 elrendezésbe rendeződött. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.01. — Visszavonva: "a naptár-sáv csak befizetés után foglalódik le"

Az előző kör ("a naptár-sáv csak befizetés után foglalódik le") megvalósítása után Marci jelezte, hogy ez a megoldás mégsem jó — kérésére a commit `git revert`-tel visszavonva (`d21524f`), a kódbázis visszaállt a 8. kör (ÜF "konzultációk" oldal) állapotára. A `SalesHozzarendeles.tsx` ismét feltétel nélkül foglalja le a naptár-sávot ügyfél/időpont felvételekor, a "fizetve" jelölő státusza jelenleg nem befolyásolja a naptárat. A build hibamentes, a visszavonás nem érintett más, azóta készült funkciót.

## 2026.09.01. — Nem kerek órakor kezdődő időpontok vizuális jelzése minden naptárban

Marci hibajelzése: egy 9:30-as időpont a naptár-rácsban megkülönböztetés nélkül a 9:00-ás sorban jelent meg, ami félrevezető. Mivel a GYT saját naptára, a SALES "gyt naptárak" kapacitás-áttekintője ÉS a SALES saját "hívásaim" naptára mind ugyanazt az EGY `GytWeeklyCalendar.tsx` komponenst használják, egy helyen javítva mindhárom felületen egyszerre érvényesül.

**Megvalósítás:**
- `TimeSlot` típus (`calendarData.ts`) új, opcionális `minute` mezőt kapott, amit mindhárom `getSlot`-implementáció (GYT/SALES közös `CalendarContext.getEffectiveSlot`, SALES saját `SalesHivasaim.tsx` `getOwnSlot`) továbbad.
- A sáv felirata elé kerül a pontos idő, ha a perc nem 0 (pl. "9:30 Kovács Gábor 3") — mivel az ellipszis-vágás a szöveg VÉGÉT vágja, ez a legszűkebb, "összesített" nézetben is látható marad.
- Új `.gyt-cal-slot--offhour` CSS-osztály: `box-shadow: inset 0 0 0 1.5px currentColor` — a sáv saját, már kontrasztra hangolt szövegszínét használva világos és sötét módban egyaránt látszik.

**Tesztelve böngészőben:** egy 9:30-as konzultációt felvéve mindhárom felületen (GYT saját naptár, SALES összesített "gyt naptárak" nézet szűk sávjaiban is, SALES saját "hívásaim" naptára egy meglévő 16:30-as seed-hívással) helyesen megjelent a pontos idő és a keret, külön beavatkozás nélkül mindhárom helyen. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.01. — Valódi vizuális elcsúszás a nem kerek órás időpontoknál

Marci pontosított az előző kör (szöveg+keret) után: a cél, hogy egy 9:30-as időpont ténylegesen NE töltse ki a 9-10-es kockát, hanem a kocka feléből átlógjon a következő kocka feléig — a keret emiatt feleslegessé vált.

**Megvalósítás:** a `GytWeeklyCalendar.tsx` sávjai flex-elrendezés helyett abszolút pozicionáltak lettek: kerek óránál `top:0, height:100%` (változatlan), nem kerek óránál `top: {perc/60*100}%, height:100%` — a sáv alja pontosan ennyivel túllóg a cellán, a következő órás cellába. Az "összesített" (több-GYT) nézet is fix, index-alapú vízszintes pozicionálásra váltott (a korábbi flex helyett), hogy konzisztens maradjon.

**Fontos, útközben felmerült probléma:** egy 9:30-as időpont TÉNYLEGESEN ütközhet a szomszédos óra saját foglalásával — ez azonnal, az első teszt alkalmával elő is jött (Varga Dánielnek felvett 9:30-as időpont vizuálisan összecsúszott a nála meglévő 10:00-ás bejegyzéssel). Javítás: a GYT naptárának és a SALES "gyt naptárak" foglalási folyamatának ütközés-vizsgálata mostantól a szomszédos (előző ÉS következő) órát is figyelembe veszi, ha a perc miatt átfedés lenne. A SALES saját, nem-blokkoló "hívásaim" naptárának figyelmeztetése ezt szándékosan nem kapta meg (alacsonyabb tétű, már eddig is csak felülbírálható figyelmeztetés).

**Tesztelve böngészőben:** egy 9:30-as időpont felvétele, amikor a 10:00 óra már foglalt — a mentés helyesen elutasítva ütközés-üzenettel. Ugyanez egy valóban szabad szomszédos órával — a sáv vizuálisan pontosan a kocka aljától a következő kocka feléig húzódott, mindhárom felületen és mobil nézetben is helyesen. A fordított irányú ütközés (új időpont kerek órán, miközben az előző óra átlóg bele) szintén helyesen blokkolva. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.01. — A bal oldali menüsáv fix helyen marad asztali nézetben

Marci kérésére: a menüsáv egyik fiókban se görgessen el a tartalommal együtt — csak a tartalom görgessen, ha hosszabb a képernyőnél. Eddig `.app-shell` (a menüsáv+tartalom közös szülője) csak `min-height:100vh` volt, korlátozás nélkül, ezért a teljes oldal (menüsáv és tartalom együtt) egy közös görgetési területet alkotott — egy hosszú oldalon (pl. a naptár) lefelé görgetve a menüsáv is felcsúszott.

**Javítás:** csak asztali nézetben (`min-width: 992px`, ahol a menüsáv állandóan látható — mobilon ez a `☰`-fiók, más mechanizmus) `.app-shell` mostantól `height:100vh; overflow:hidden`, `.app-sidebar` és `.app-main` pedig egyaránt saját `height:100%; overflow-y:auto`-t kapott — két teljesen független görgetési terület. A `position:fixed` modalok ettől függetlenül változatlanul a teljes viewportot fedik.

**Tesztelve böngészőben:** mesterségesen alacsony (1280×500px) asztali viewport-on mind a 4 szerepkörben (GYT, SALES, admin, ÜF) ellenőrizve: a tartalom görgetése nem mozdítja a menüsávot, a menüsáv saját görgetése (ha sok a menüpont) nem mozdítja a tartalmat, `window.scrollY` mindig 0 marad. Mobil nézetben a viselkedés változatlan (a média-lekérdezés ott nem aktiválódik). Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.01. — 3 korrekció: ügyfeleim kezdő dátuma, limitációk kötelezővé tétele, dinamikus alkalom-számozás

Miután Marci sikeresen leteszteltette a teljes SALES→GYT→ÜF folyamatot, 3 további korrekciót kért.

**A — GYT "ügyfeleim" lista:** minden sor mostantól a név alatt egy halványabb sorban mutatja az ügyfél kezdő hétköznapját+dátumát (pl. "kezdés: kedd, 2026.06.30.").

**B — Videókiosztás, vadonatúj ügyfél:** eddig egy teljesen új (SALES-től frissen kapott) ügyfélnél a "limitációk" panel alapból zárt/mentett állapotban indult, és a "videókiosztás indítása" gomb rögtön aktív volt — vagyis a GYT a limitációk átnézése nélkül is elindíthatta a kiosztást. Mostantól egy vadonatúj (még nincs "mode"-ja) ügyfélnél a panel NYITVA és FELOLDVA indul, a "videókiosztás indítása" gomb pedig inaktív, amíg a GYT el nem menti a limitációkat.

**C — Dinamikus alkalom-számozás:** eddig egy konzultáció "alkalom" száma a LÉTREHOZÁSKOR ("eddigi legnagyobb + 1") lett kiszámolva és véglegesen eltárolva — egy utólag, korábbi dátumra beillesztett konzultáció nem igazította a többi szám sorrendjét. Mostantól (`CalendarContext.tsx`) az alkalom-szám mindig ÚJRASZÁMOLÓDIK olvasáskor: az adott ügyfél összes valódi konzultációját dátum/idő szerint sorba rendezve, a szám = a bejegyzés pozíciója (index+1) ebben a sorban. Ez a naptár-cellák feliratában/színében ÉS az ÜF "konzultációk" listájában egységesen érvényesül.

**Tesztelve böngészőben:** (A) minden sor helyesen mutatta a kezdő dátumot. (B) egy új teszt-ügyfélnél a panel nyitva/feloldva indult, a start-gomb `disabled` volt, mentés után aktívvá vált. (C) 3 konzultációt hozva létre nem-időrendi sorrendben (hétfő, péntek, majd egy közbeeső kedd) a kedd azonnal "2."-ként jelent meg, a péntek automatikusan "3."-ra tolódott — kizárólag a dátumok alapján. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.01. — GitHub Pages deploy

Marci kérte az addigi állás publikálását GitHub Pages-re. Előkészítettem a kódot: `vite.config.ts` base-útvonal, `BrowserRouter` basename, egy új `withBase()` segéd minden gyökér-relatív asset-hivatkozáshoz (ezeket Vite nem írja át automatikusan alútvonalra, mert futásidejű JS string-ek), SPA 404-fallback trükk a mély linkekhez, és egy `.github/workflows/deploy-pages.yml`, ami minden main-push után automatikusan buildel és publikál.

Akadály: a repó privát, a jelenlegi GitHub csomag pedig nem támogatja a Pages-t privát repóknál (csak Pro+ csomaggal, vagy ha publikus a repó). Marci a repó publikussá tételét választotta. Ezt megelőzően eltávolítottam a `/belepes` oldal látható teszt-fiók e-mail listáját (korábban egy tájékoztató szöveg felsorolta mind a 4 teszt-e-mailt) — Marci ezeket privát üzenetben küldi el a tesztelőknek. A bejelentkezés funkcionálisan változatlan, csak a UI-n nincs kiírva a lista.

**Tesztelve böngészőben:** `vite preview`-val a tényleges production build-et `/fxyrb-honlap/` alútvonalon kiszolgálva — a főoldal, bejelentkezés, GYT szerepkör minden ikonja/képe hibátlanul töltött be, a navigáció a helyes alútvonalon maradt, konzol-hiba nem jelentkezett. A `/belepes` oldalon a teszt-fiókok listája eltűnt, a bejelentkezés funkcionálisan továbbra is működött.

## 2026.09.01. — Popupok méretre igazítása alacsony valódi telefonokon (iPhone SE 2020)

Marci egy valódi iPhone SE 2020-on (375×667) nyitotta meg az oldalt, és összecsúszva látta a nézeteket. Kiderült: minden popup az egész appban (GYT/SALES időpont-szerkesztők, hívás-részletek, megerősítő ablakok) egy közös alap-osztályt használ, aminek eddig nem volt magasság-korlátja — egy magasabb tartalmú popup egy alacsonyabb valódi képernyőn a középre-igazítás miatt MINDKÉT irányba túllógott a látható területen, görgetés nélkül (a fejléc fent, a gombok lent váltak elérhetetlenné).

**Javítás:** a közös `.modal-fyb` osztály `max-height: calc(100dvh - 2rem)` + `overflow-y: auto`-t kapott — ha a tartalom belefér, semmi nem változik, ha nem, maga a popup görgethetővé válik. Mivel EGYETLEN közös osztályról van szó, ez egy helyen az összes fiók összes popupjára érvényes.

**Tesztelve böngészőben:** 375×667px-en (iPhone SE 2020 pontos mérete) JS-sel mérve és képernyőképpel is igazolva: a GYT naptár teljes szerkesztője pontosan a látható területen belül fér el; a SALES legmagasabb popupja (új időpont, minden mezővel) ténylegesen görgetést igényelt, és görgetés után minden mező és gomb hibátlanul, átfedés nélkül látszott. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.02. — Elrendezés-korrekciók telefonos nézetben: ügyfeleim/videókiosztás sticky fejléc, "mentve" állapot, GYT naptár mobil átalakítás

Marci a 57. pont (popup-magasság javítás) után folytatta a mobil-finomítást, immár a GYT fiók lapfolyamos oldalain, konkrét listával: ügyfeleim (cím+keresés legyen sticky), videókiosztás (sticky fejléc, alacsonyabb limitációk-doboz, konzisztens szint-sorok, "mentve" jelzés), naptár fül (felesleges cím/gomb elrejtése mobilon, "mai konzultációk" lista újratervezése, "naptáram" hetes fejléc egysorossá alakítása tetszőleges hét-lépéssel).

**Ügyfeleim (`GytUgyfelek.tsx`) és videókiosztás (`GytVideokiosztas.tsx`):** új, csak mobilon (`max-width: 991.98px`) ható `.mobile-sticky-header` CSS-osztály (`position: sticky`, a `.app-topbar` mért magasságához igazított `top`), a cím(+keresés/ügyfélnév) blokkra alkalmazva — a lista/tartalom alatta szabadon görget. A videókiosztás oldalon emellett: a limitációk-panel alcíme mobilon elrejtve; a tömeges videókiosztás sorai (`VideoPickerRow`) `flex-column flex-lg-row`-ra váltottak, hogy a címke+választó mindig egységesen, tartalom-hossztól függetlenül külön sorba kerüljön mobilon (korábban egy rövid "válassz videót" egy sorban, egy hosszú videónév wrap-elve két sorban jelent meg, jumbled hatást keltve); a "kiosztás mentése" gomb a `VariablesPanel`-nél már bevált zár/mentés mintát követi — mentés után "módosítás"-ra vált, mellette külön "mentve" felirattal.

**GYT naptár (`GytNaptar.tsx`):** a "naptár" címsor és a "+" gomb mobilon elrejtve (csak asztalon látszanak — mobilon a fülek önmagukban egyértelműek, az új felvétel bármelyik üres sávról indítható). A "mai konzultációk" lista mobilon külön, fejléc nélküli elrendezést kapott: alkalom + időpont + név egy sorban, a meet-link a név alatt (az asztali 4 oszlopos táblázat változatlan maradt, csak `d-lg-none`/`d-none d-lg-block` váltja őket). A "naptáram" heti nézet mobil fejléce egysorossá alakult: bal/jobb kör-nyilak tetszőleges számú hetet léptetnek (`weekOffset` típusa `0|1`-ről sima számra bővült — a demo-adatréteg ezt már eddig is biztonságosan kezelte), középen "{év}. {hónap}" felirat. Az asztali "következő hét" gomb fix 1-re ugrás helyett szintén léptetővé vált, hogy egy mobilon elért, 1-nél távolabbi hétről asztalra váltva ne ugorjon vissza. A naptár-doboz mobilon elvesztette a fölösleges oldalpárnázását, hogy a heti rács napi oszlopai (amik `1fr` alapúak) ténylegesen szélesebbek legyenek.

**Tesztelve böngészőben:** 375×667px-en (iPhone SE 2020) mindhárom oldal ellenőrizve — sticky fejlécek működnek, a videókiosztás szint-sorai konzisztensen stackelnek rövid és hosszú videónévnél egyaránt, a "kiosztás mentése"→"módosítás"+"mentve" váltás mindkét irányban működik, a naptár fül mobil-specifikus elrendezése (cím/gomb elrejtve, "mai konzultációk" új sorformátuma, "naptáram" egysoros fejléce) helyesen jelent meg, a hét-léptetés előre ÉS hátra (negatív `weekOffset`-tel is) hibátlanul működött. Asztali nézetben (1280px) visszaellenőrizve: a régi fejléc/gombok visszatértek, "ez a hét" helyesen a 0. hétre ugrik vissza egy mobilon elért távolabbi hétről is — a megosztott `weekOffset` állapot mindkét felületről helyesen vezérelhető. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.02. — Hibajavítás: "videókiosztás nem nyílik meg" telefonon

Marci jelezte, hogy telefonon a "videókiosztás" modul valamiért nem nyílik meg. Élő (GitHub Pages) tesztelés után kiderült: ha a hamburger-menüből egyenesen a "videókiosztás" pontra koppintott, anélkül hogy előtte kiválasztott volna egy ügyfelet az "ügyfeleim" listából, a `GytVideokiosztas.tsx` egy régi, néma átirányítást hajtott végre vissza az "ügyfeleim" oldalra (`navigate(..., { replace: true })` egy `useEffect`-ben) — a koppintás után a felhasználó szempontjából úgy tűnt, mintha semmi sem történt volna, csak egy másik oldal jelent meg magyarázat nélkül.

**Javítás:** a néma átirányítás helyett a `/gyt/videokiosztas` oldal MARAD a "videókiosztás" címen, és egy egyértelmű üzenetet mutat ("előbb válassz ügyfelet...") egy "ügyfeleim megnyitása" gombbal — a felhasználó saját döntéséből navigál tovább, nem automatikusan. Ha már van kiválasztott ügyfél, a viselkedés változatlan.

**Tesztelve böngészőben:** localhost dev szerveren, kiválasztott ügyfél nélkül és kiválasztott ügyféllel (Péter) is ellenőrizve — mindkét eset helyesen viselkedik. A hibát az éles GitHub Pages oldalon is megerősítettem a javítás előtt. `npm run build` hibamentes.

## 2026.09.02. — Hónapváltás a naptár-fejlécben, görgetés-visszaállítás oldalváltáskor, naptár-korrekció minden fiókban

Marci három további finomítást kért az előző (58. pontos) mobil-naptár korrekció után: (1) a mobil naptár-fejléc "év, hónap" felirata hónapváltós héten mutassa mindkét hónapot rövidítve ("2026 aug/szept"); (2) amikor egy oldal (ablak) először megnyílik, a tartalom teteje látszódjon, ne egy korábbi görgetési pozíció; (3) a GYT-naptáron alkalmazott telefonos korrekciókat vigyük át minden más fiók (SALES) naptárjára is, egységes megjelenésért.

**(1) Hónapváltás:** `formatYearMonth()` és egy új `MONTH_ABBR` rövidítés-tömb átkerült a közös `calendarData.ts`-be — ha a hét kezdő és záró napja eltérő hónapban van, a felirat "{év} {hó1-rövid}/{hó2-rövid}" formában jelenik meg.

**(2) Görgetés-visszaállítás:** react-router alapból nem nullázza a görgetést navigáláskor — új, globális `ScrollToTop.tsx` komponens minden útvonalváltáskor lenullázza a `window` görgetését ÉS a `.app-main` (asztali nézetben a tényleges görgetési konténer) `scrollTop`-ját.

**(3) Egységes naptár-korrekció:** új, közös `WeekNavHeader.tsx` komponens váltja fel a 3 helyen (GYT saját naptára, SALES "hívásaim" saját naptára, SALES "gyt naptárak" kapacitás-áttekintője) korábban külön-külön megírt hét-navigációs fejlécet — mindhárom oldal most ugyanazt az asztali/mobil fejlécet és a mobil oldalpárnázás-csökkentést kapja.

**Tesztelve böngészőben:** mindhárom naptár-oldal mobilon (375px) és asztalon (1280px) egyaránt ellenőrizve — hónapváltós hét helyesen "2026 aug/szept", tiszta hónap helyesen "2026. szeptember"; görgetés-visszaállítás JS-sel mérve mindkét scroll-kontextusban (window ÉS `.app-main`) működik; a hét-léptetés és a "ez a hét" visszaugrás mindhárom oldalon helyesen viselkedik. `npm run build` hibamentes.

## 2026.09.02. — Sticky fejléc minden fiókban, javasolt-gomb 2 sorban, sárgás "javasolt csomag" gomb, naptár-popup típusválasztó egy sorban

Négy további mobil-finomítást kért Marci a GYT-naptár korrekció után: (1) a sticky cím-fejléc minta terjedjen ki minden fiók minden almenüjére, ahol a tartalom mobilon jellemzően nem fér ki egy képernyőn; (2) a videókiosztás mobil lenyílt sorában a javasolt-gomb 2 sorra tördelve ("javasolt: S01" / gyakorlat neve), a dupla nyíl a doboz fölött, középen, lefelé mutatva, kicsit rálógva; (3) a "javasolt csomag alkalmazása" gomb kapja meg ugyanazt a sárgás hátteret, mint a többi "javasolt" gomb (eddig csak átlátszó hátterű, kattintható szöveg volt); (4) a GYT naptár-popup "időpont típusa" 3 opciója (szabad/terv/konzultáció) mindig férjen ki egy sorba mobilon.

**(1) Sticky fejléc mindenhol:** `Gyakorlatok.tsx`, `UgyfelKonzultaciok.tsx` (ÜF), `SalesHivasaim.tsx`, `SalesHozzarendeles.tsx`, `SalesUzenetek.tsx` (SALES), `AdminMunkatarsak.tsx` (ADMIN) — mindegyik megkapta a cím (+ ahol releváns, a fülváltó/választó) sticky pozicionálását, ugyanazt a mintát követve, mint a GYT "ügyfeleim"/"videókiosztás" oldala.

**(2) Javasolt-gomb 2 sorban:** `GytVideokiosztas.tsx` `LevelRow` komponensének mobil, lenyitható nézetében új `suggestedMobile` szerkezet — az asztali, egysoros `suggestedButton` változatlan marad.

**(3) Sárgás gomb:** a "javasolt csomag alkalmazása" gomb class-a `btn-fyb-ghost`-ról `btn-fyb-suggested`-re váltott.

**(4) Naptár-popup típusválasztó:** `GytAppointmentModal.tsx` — `.auth-tabs-sm` + tiltott sortörés, extra szűkítés a legkeskenyebb (≤380px) telefonokon.

**Tesztelve böngészőben:** mind a 6 sticky-fejléces oldal 375px-en és 1280px-en is ellenőrizve (mobilon sticky, asztalon static); a javasolt-gomb 2 sorban jelent meg rövid és hosszú gyakorlatnévvel is; a "javasolt csomag alkalmazása" gomb sárgás hátterű; a naptár-popup 3 opciója egy sorban fért ki. `npm run build` hibamentes.

## 2026.09.02. — Mobil fejléc: köszöntés 2 sorban, nagyobb hamburger-gomb

Marci kérésére a mobil felső sáv köszöntése ("Szia, {név}!") 2 sorra tördelve jelenik meg (1. sor "Szia", 2. sor a név) — eddig egy sorban, ellipsis-szel vágva jelent meg hosszabb neveknél. A hamburger-menü gombja is kicsit nagyobb lett.

**Megvalósítás:** mindkét változtatás az `AppLayout.tsx` közös komponensében történt, ami minden szerepkör (ÜF, GYT, SALES, ADMIN) minden oldalán ugyanazt a mobil fejlécet rendereli — a javítás egy helyen, automatikusan minden fiókra és képernyőre érvényes, külön oldalankénti módosítás nélkül.

**Tesztelve böngészőben:** 375px szélességben ÜF és GYT szerepkörben is ellenőrizve — a név most teljesen, vágás nélkül látszik 2 sorban, a hamburger-ikon nagyobb. Asztali nézetre nincs hatása. `npm run build` hibamentes.

## 2026.09.02. — ÜF "konzultációk" kártya újrarendezve

Marci kérésére a ÜF "konzultációk" oldal listája új elrendezést kapott: nincs többé címsor, minden sor egyszerűen mutatja balra a dátum+időpontot (egy sorban), alatta a meet linket, jobbra pedig egy nagy, jól látható sorszámot ("1.", "2." stb., teal színnel, nagy betűmérettel). Ugyanaz az elrendezés mobilon és asztalon is.

**Megvalósítás:** `UgyfelKonzultaciok.tsx` — a korábbi 4 oszlopos `.consultation-row-grid` táblázat lecserélve egy egyszerű flex-sorra (`.consultation-row-uf`), a GYT "mai konzultációk" oldal (ami még a régi grid-osztályt használja) változatlan maradt.

**Tesztelve böngészőben:** react-router SPA-navigációval (nem teljes újratöltéssel, hogy az in-memory demo-adat ne vesszen el) két valódi konzultációt hoztam létre Péternek, majd ellenőriztem, hogy mindkettő helyesen, a kért elrendezésben jelenik meg — mobilon (375px) és asztalon (1280px) egyaránt. `npm run build` hibamentes.

## 2026.09.02. — Korrekció: ÜF konzultációk sorszáma balra került

Marci visszajelzése alapján az imént bevezetett új elrendezésben a nagy sorszám a sor JOBB oldalára került — Marci kérésére ez a BAL oldalra cserélve (a dátum+időpont/meet link pedig jobbra). Egyszerű JSX-sorrendcsere (`UgyfelKonzultaciok.tsx`), a `.consultation-row-uf` flex-sor `justify-content: space-between`-je változatlan. Tesztelve böngészőben (375px), `npm run build` hibamentes.

## 2026.09.02. — Fázis-lezárás: mind a 4 szerepkör mobil-reszponzivitása és egységesített szabályai

Marci jóváhagyta a 4 szerepkör (ÜF, GYT, SALES, ADMIN) eddigi mobil-reszponzív készültségi szintjét, és kérte a kialakult logikai/grafikai szabályok rögzítését. A "Design jegyzet.md" tetején lévő "Státusz" checkpoint-blokk (a korábbi fázis-lezárások mintáját követve) kiegészült egy új bejegyzéssel, ami összefoglalja és kötelezővé teszi a mostani körben (57-63. pont) kialakult, ismételten felhasználandó mintákat minden további fejlesztésre: `.mobile-sticky-header`, `ScrollToTop`, `WeekNavHeader` (+ hónapváltás-rövidítés), a mobil topbar 2-soros köszöntése + nagyobb hamburger-gomb, a "javasolt" gombok egységes sárgás háttere, a popup típus-választók mobil-egysoros kényszerítése, és a címsor nélküli, egyszerű listasorok mintája.

## 2026.09.02. — "Blog" → "mélyedukáció": valódi tartalom, admin szerkesztő, kereső

Marci a "blog" aloldalt átnevezte "mélyedukáció"-ra, és valódi tartalommal töltötte fel: megosztott egy mappát 11 db saját Facebook-poszttal/hírlevéllel (.docx), amiket a korábbi kamu posztok helyett a `src/data/blogPosts.ts`-be vezettünk át, 5 kategóriába sorolva. Emellett kérte egy admin szerkesztőoldalt (cím, kategória, szöveg mezőkkel, kategória-létrehozási lehetőséggel), és egy nagyító ikonos keresőt a mélyedukáció fülön.

**Megvalósítás:** `Header.tsx`/`Footer.tsx`/`App.tsx` route-átnevezés (`/blog` → `/melyedukacio`); `MelyEdukacio.tsx` (lista+kereső) és `MelyEdukacioCikk.tsx` (részletező oldal, `/melyedukacio/:id`) váltja a korábbi `Blog.tsx`-et; új `BlogContext.tsx` osztja meg a bejegyzéseket/kategóriákat a nyilvános oldal és az admin szerkesztő (`AdminBlog.tsx`, `/admin/blog`, új admin nav-elem) között; új `ikon_nagyito.svg`.

**Tesztelve böngészőben:** mind a 11 valódi cikk megjelent a helyes kategóriával; a kereső cím ÉS szöveg alapján is szűr; egy admin által létrehozott teszt-bejegyzés (új kategóriával) azonnal megjelent a nyilvános oldalon is. A forrás .docx fájlokat tartalmazó `blog/` mappa `.gitignore`-ba került (nem publikáljuk a repóban, a tartalma már átkerült a kódba). `npm run build` hibamentes.

## 2026.09.02. — Hibajavítás: SALES naptár szürke háttere világos módban

Marci jelezte, hogy az értékesítő "hívásaim" naptárának háttere világos módban szürke, a GYT naptár narancssárga "szabad" színéhez képest, és kérte, hogy az admin-nézetben (kolléga nevében belépve) is a frissített design látszódjon.

**Ok és javítás:** a `SalesHivasaim.tsx` üres sávjainak színét egy `gytColorVar('sajat', ...)` hívás adta, ami — mivel a "sajat" azonosító nincs a színkód-térképben — mindig a szürkés "default" tartalék színre esett vissza. Javítva: az üres sávok mostantól a GYT naptár "szabad" színét (`var(--pale-orange)`) kapják.

**Admin-nézet:** ellenőriztem, hogy az admin "belépés a nevében" funkciója a VALÓDI GYT/SALES oldalakra navigál (nem egy külön admin-specifikus másolatra), ezért minden korábbi és mostani fejléc-/naptár-javítás automatikusan érvényes admin-nézetben is — a szürke-háttér hiba pontosan ugyanúgy jelentkezett, és a javítás után pontosan ugyanúgy meg is szűnt admin-nézetben, mint közvetlen SALES-bejelentkezéssel. Külön admin-specifikus módosításra nem volt szükség.

**Tesztelve böngészőben:** világos módban, 375px és 1280px szélességben, közvetlen SALES-bejelentkezéssel és admin-impersonációval is. `npm run build` hibamentes.

## 2026.09.02. — Korrekció: SALES saját naptára valóban üres (fehér), nem "szabad"

Marci pontosította az előző (grey-háttér) javítást: a "szabad" (narancssárga) jelzés a GYT naptárában egy TÉNYLEGESEN meghirdetett időpontot jelent, nem minden foglalatlan órát. A `SalesHivasaim.tsx` viszont eddig minden üres órát "szabad"-nak jelölt, ezért az előző javítás után a teljes rács tömören narancssárga lett.

**Javítás:** `getOwnSlot()` egy foglalatlan órára mostantól `status` nélküli (színezetlen, fehér) sávot ad vissza — ugyanaz, mint a GYT naptárában egy még nem meghirdetett óra. A kattinthatóság megmaradt: `onFreeSlotClick` helyett `onEmptySlotClick` nyitja az "új hívás" popupot.

**Tesztelve böngészőben:** 375px és 1280px szélességben — fehér háttér, csak a valódi hívások színezettek; üres órára kattintva az új-hívás popup, meglévő hívásra kattintva az előnézet popup változatlanul működik. `npm run build` hibamentes.

## 2026.09.02. — Limitációk doboz mentéskor becsukódik, bulk videó-választó nem lóg ki a képernyőről

Marci két korrekciót kért a GYT videókiosztás oldalon: (1) új ügyfélnél a limitációk beállítása után "mentés"-re kattintva a doboz csukódjon be automatikusan; (2) a "lezárult együttműködés" tömeges videókiosztás listájában néhány legördülő menü mobilon kilóg a képernyőről.

**(1)** `VariablesPanel` "mentés" gombja mostantól a zárolás mellett `setExpanded(false)`-t is hív.

**(2)** `VideoPickerRow` gyökerén új `bulk-video-row` osztály + mobil média-lekérdezés, ami balról-kinövőre állítja a legördülőt (`left:0, right:auto`), ugyanaz a minta, mint a `LevelRow`-nál már bevált korrekció.

**Tesztelve böngészőben:** mindkettő megerősítve mobil nézetben (375px) — a panel automatikusan csukódik mentéskor, a legördülő menü geometriailag a viewporton belül marad.

**Egy harmadik, jelzett hiba** (egy "terv" időpont "konzultáció"-ra visszaállítva lime színt kap türkiz helyett) elsőre 7 forgatókönyvvel sem volt reprodukálható. Marci pontosítására (egy MÁR RÉGÓTA LÉTEZŐ, demo-eredetű, addig sosem szerkesztett időponttal jelentkezik) sikerült reprodukálni és megjavítani — ld. külön bejegyzés alább.

## 2026.09.02. — Hibajavítás: demo-narratívás ügyfél első valós foglalása tévesen 1. alkalomként jelent meg

A reprodukálás kulcsa: egy már régóta futó (mode: 'kozben'/'utana') ügyfél naptárában egy addig sosem szerkesztett, demo-eredetű sávot kell "terv"-re, majd vissza "konzultáció"-ra állítani. Ha ez volt az ügyfél EGYETLEN valódi (overlay) foglalása, a dinamikus alkalom-számítás (55/C pont) tévesen elsőként (lime) sorolta be, mert nem ismeri a demo-narratíva korábbi, sosem rögzített "alkalmait".

**Javítás:** `CalendarContext.tsx` új `baselineForClient()` függvénye az ügyfél legkorábbi valódi foglalásának dátum/óra/GYT hármasára lekérdezi, mit mutatott VOLNA a demo-naptár eredetileg (ugyanazzal a szint-haladás-alapú felülbírálással, mint amit a GYT ténylegesen látott) — ha a névvel egyezik, ez mínusz 1 lesz a dinamikus számítás kiindulási eltolása. Az ÜF "konzultációk" oldala szándékosan változatlan maradt (az már eddig is tudatosan a demo-narratívától független, saját számozást használ).

**Tesztelve böngészőben:** a pontos reprodukálást (egy addig sosem szerkesztett demo-sáv terv→konzultáció váltása) `data-test-marker` attribútummal azonosított, garantáltan ugyanazon cellán megismételve a javítás után helyesen a türkiz színt és az eredeti alkalom-számot mutatta (korábban lime + hibás "1." volt). További valódi foglalások hozzáadásával a számozás helyesen folytatódott (3→4→5); két korábban már helyesen működő forgatókönyv (friss ügyfél, köztes elem váltása) regresszió nélkül, változatlanul helyesen viselkedett. `npm run build` hibamentes.

## 2026.09.03. — Pontosabb chevron-grafika: "balra nyíl.png" a korábbi chevron_unit.png helyett

Marci szerint a korábbi, magunk vágta chevron-grafika nem volt elég precíz (főleg a videókiosztás nagyméretű, dupla nyilainál látszott). Lecseréltük a saját "balra nyíl.png" grafikájára, konzisztensen minden előfordulásnál (eyebrow-k, lábléc, GYT videókiosztás lime nyilai, folyamat-szekció), változatlan vizuális eredménnyel.

**Megvalósítás:** az új forrás már egy kész "dupla nyíl" — pontosan félbevágva adta a két végleges asset-et: `chevron.png` (egyetlen egység, ugyanaz a fájlnév, mint eddig) és az új `chevron-double.png` (a teljes dupla nyíl). `Chevron.tsx` egyszerűsödött: a `double` prop már csak a megfelelő kész képfájlt választja ki, nem rak egymás mellé két egységet futásidőben. A színezhető (mask) változatnál egy új CSS-osztály (`.chevron-unit--mask-double`) kezeli a két kép eltérő arányát.

**Tesztelve böngészőben:** eyebrow dupla nyilak, lábléc-minta, folyamat-szekció egyszeres nyilai, és a GYT videókiosztás lime dupla nyilai (asztali + mobil) is vizuálisan pontosan ugyanott, ugyanakkora méretben jelentek meg, csak élesebb rajzolattal. A "Design elemek" nyers forrásmappa `.gitignore`-ba került. `npm run build` hibamentes.

## 2026.09.03. — Mini-kurzus/gyorsítósáv: "hamarosan" popup navigáció helyett

A mini-kurzus oldal még nincs kész. Marci kérésére minden rá mutató belépési pont (fejléc, lábléc, főoldal 2 "gyorsítósáv" gombja, időpontfoglalás oldal gombja) mostantól egy popupot nyit navigáció helyett — elmondja, hogy a mini-kurzus még készül, és a Derekas Levelek hírlevélre / Facebookra irányít.

**Megvalósítás:** új `MiniKurzusModalContext` (a publikus `Layout.tsx`-ben élő Provider, hogy minden érintett oldal — Header, Footer, Home, Idopontfoglalas — ugyanazt a popupot tudja megnyitni) és `MiniKurzusComingSoonModal.tsx` (a megszokott modal-minta, egy UI-terv szintű e-mail feliratkozó mini-formával + Facebook-említéssel, link nélkül egyelőre, mert nincs megadva az URL). Az érintett `<Link>`-ek `<button onClick={...}>`-ra váltottak, vizuálisan változatlan stílussal. A `/mini-kurzus` route és oldal maga változatlan (közvetlen URL-lel továbbra is elérhető).

**Tesztelve böngészőben:** mind az 5 belépési pont helyesen popupot nyit navigáció nélkül; az e-mail-mező kitöltése és elküldése a visszajelzést helyesen mutatja. Asztali és mobil nézetben is ellenőrizve. `npm run build` hibamentes.

**Kiegészítés (ugyanaznap):** Marci megadta a Facebook-oldal linkjét (facebook.com/profile.php?id=100089450116040) — a popup "vagy kövess a Facebookon" szövege mostantól valódi, új lapon nyíló link erre az oldalra.

## 2026.09.03. — Főoldal és mélyedukáció szövegezés frissítve

Marci több szövegrészt pontosított: a mélyedukáció oldal címe és alcíme ("ezeket neked írtam: tippek és trükkök helyett információ-rendszerezés" / "a derékfájás kezelése egyszerűbb, mint gondolnád, de bonyolultabb, mint hitted."); a főoldal hero címe ("...ne csak a tüneteit") és bevezető szövege; a "kinek segítünk" 1. és 3. dobozának szövege (a 2. változatlan). Tisztán tartalmi/szövegezési változtatás, `npm run build` hibamentes, mobil és asztali nézetben is ellenőrizve.

## 2026.09.03. — Második Google-értékelés hozzáadva a főoldalhoz

Marci kérésére a "visszajelzések" szekció megkapta a második, valódi Google-értékelést (Peter Csurgay, 5/5) az eddigi egy (Tóth Barnabás) mellé — a pontos szöveget Marci küldte át. A kártyák rácsa `col-md-7`-ről `col-md-6`-ra váltott, hogy 2 értékelés asztali nézetben egymás mellett, egyenlő magassággal jelenjen meg (mobilon változatlanul egymás alatt). `npm run build` hibamentes, mobil és asztali nézetben is ellenőrizve.

## 2026.09.03. — PROJEKT-SZINTŰ MÉRFÖLDKŐ: az 1. fázis (teljes UI-terv) lezárva, átadás a programozónak

Marci lezárta a projekt 1. fázisát: a klikkelhető UI-terv (mind a 4 szerepkör, a nyilvános oldalak, a mobil-reszponzivitás és a mélyedukáció tartalma) készen áll, innentől egy programozó veszi át és valósítja meg élesben, valódi backenddel.

Ennek a commitnak a pontja lesz a `fazis-1-lezarva` git tag — a programozó számára rögzített, stabil referenciapont. A `main` ág ettől a ponttól nem folytatódik automatikusan tovább a napi tervezői munkával: a további fázisok/funkciók fejlesztése egy külön branch-en zajlik majd, hogy (1) a programozó munkáját ne zavarja egy folyamatosan változó `main`, és (2) a GitHub Pages-en élő demó (amit a programozó is referenciaként használhat) stabil maradjon, amíg Marci tudatosan nem dönt egy új fázis visszaolvasztásáról.

Ez tisztán szervezési/dokumentációs mérföldkő, kódváltozás nélkül.

## 2026.09.03. — Pontosítás: a további fázisok is a `main`-en folytatódnak

Marci átgondolta az előző pontban felvetett "külön branch" lehetőséget, és úgy döntött, NEM választja el — mivel a programozó a `fazis-1-lezarva` TAG-ből (nem a mindenkori `main` állapotból) dolgozik tovább, egyetlen ágon (a `main`-en) folytatva a tervezést Marci több eszközről is mindig az aktuális, élő GitHub Pages demót tudja tesztelni, anélkül hogy ez zavarná a programozó munkáját. A `Design jegyzet.md` "PROJEKT-SZINTŰ STÁTUSZ" bekezdése ennek megfelelően pontosítva.

## 2026.09.03. — ÜF "állapotfelmérő" kérdőív — 2. fázis indítása

Marci elindította a 2. fázist: egy 13 lapos, egyképernyős (nem görgetett, hanem lapozott) állapotfelmérő kérdőívet az ÜF fiókban, telefonos látványtervek (`Design elemek/bodychart/f1-f11.png`) alapján, a projekt eddigi design-nyelvét követve. Ez a fiók LEGELSŐ, kötelező pontja: amíg nincs kitöltve és elmentve, semelyik más ÜF menüpont (jelenlegi és jövőbeli sem) nem nyitható meg.

**Megvalósítás:** új `Allapotfelmero.tsx` oldal (`/allapotfelmero`) chevron-lapozóval és haladás-sávval; új `AllapotfelmeroContext.tsx` (munkamenet-szintű állapot, a `ClientsContext` mintáját követve); új, újrahasználható `ToggleSwitch.tsx`. A 13 lap: üdvözlés, alap adatok, tünetek (intenzitás-csúszkával), "mutasd meg" body chart (két kép — hát/röntgen — közötti váltás, koppintással élénkpiros, elmosott folt elhelyezése/törlése, méret- és hely-választóval), történet, 3 rövid szöveges kérdés, 2 rizikófaktor-lista (jelölőnégyzetek), "mozgékonyság" (a GYT-oldali ideiglenes "limitációk" panel kérdéseinek 2. személyű újrafelhasználása), személyes cél, és egy placeholder a később beillesztendő gerincterhelés-kalkulátornak (ez az egyetlen görgethető lap). A menüzárat két szinten oldottuk meg: az `AppLayout.tsx` sidebar-ja vizuálisan is zárolva mutatja a többi ÜF menüpontot, az `App.tsx` új `UgyfelGate` route-ja pedig közvetlen URL-lel/vissza-gombbal történő elérést is visszairányít, amíg a kérdőív nincs mentve.

**Fontos, Marci kifejezett kérése:** ebben a körben KIZÁRÓLAG a design/UI készült el — a válaszok logikáját és a generált eredménylapot egy következő fázisban dolgozzuk ki.

**Tesztelve böngészőben:** ÜF teszt-fiókkal belépve a rendszer helyesen az állapotfelmérőre irányított; mind a 13 lap, minden mezőtípus (legördülő, csúszka, szöveg, jelölőnégyzet, auth-tab váltó) és a body chart jelölés/törlés (mindkét nézetben, mindhárom méretben) helyesen működött. A "mentés" gomb helyesen zárta le a kérdőívet és oldotta fel a többi menüpontot (DOM-szinten ellenőrizve). `npm run build` hibamentes.

## 2026.09.04. — Hibajavítás: body chart kép nem látszott + 13→11 lap összevonással

Marci jelezte, hogy az állapotfelmérő "mutasd meg" lapján sem a hát, sem a röntgen kép nem látszott. Ok: a `.bodychart-frame`-en csak `max-height` volt beállítva, `height` nem, ezért a képen lévő `height: 100%` nem tudott érvényesülni — a kép a saját natív, nagy pixelméretében (166×529 / 224×587) jelent meg, messze lelógva a látható területről. Javítva: `height: clamp(180px, 34vh, 380px)` (mobil) / `clamp(280px, 50vh, 520px)` (asztali) a korábbi `max-height` helyett.

Emellett Marci megkérte, hogy vizsgáljam át mind a 13 lapot: egyszerűsíthető-e összevonással, tartalom-kihagyás és túlzsúfoltság nélkül. A 6-7-8. lap (3 önálló, egy-egy mezős, tematikusan összefüggő rövid kérdés: mi esik jól / mikor érzed leginkább / szerinted mi az oka) volt az egyetlen egyértelmű jelölt — ezeket egyetlen lapra vontam össze, saját címkével minden mező felett. A rizikófaktor-listákat (9-10. lap, összesen 15 jelölőnégyzet) és a többi lapot szándékosan NEM vontam össze — ezt a döntést a Design jegyzet.md 72. pontjában részletesen indokoltam. A kérdőív innentől 11 lapos.

**Tesztelve böngészőben:** a body chart mindkét nézetben helyesen, arányosan jelent meg mobil és asztali szélességben is; az összevont lap mindhárom kérdése egy képernyőn, görgetés nélkül elfért; a teljes 11 lapos flow (számozás, mentés, menüfeloldás) újra végigtesztelve helyesen működött. `npm run build` hibamentes.

## 2026.09.04. — A "mutasd meg" lap átdolgozása: maximális méretű body chart

Marci szerint a 4. lap kritikus: a body chart (bc) legyen a lehető legnagyobb, fölötte/alatta ne legyen semmi, a gombok kerüljenek a képtől balra egymás alá, és a lapozó-sáv legyen sokkal vékonyabb — ez utóbbi minden lapon következetesen.

**Megvalósítás:** a 4. lapon eltűnt a cím/alcím, a body chart keretét a korábbi vh-becslés helyett a flexbox natív `stretch` viselkedése tölti ki teljes magasságban. A nézet-váltó, a "méret"/"hely" gombcsoportok és a "jelölés" gomb egy új, keskeny, a kép BAL oldalán álló oszlopba kerültek, mindegyik blokk egymás alatt. A lapozó-sáv paddingja/betűmérete jelentősen csökkent — mivel ez a közös `.allapotfelmero-pager*` osztályokon van, minden lapon (nem csak a 4.-en) érvényes. Emellett egy fontos pontosítás: a jelölések mostantól egy külön overlay-divbe kerülnek, aminek a CSS `mask-image`-e maga a testábra-kép — ez garantálja, hogy egy folt SOSEM lóghat túl a test kontúrjain, mert a böngésző natívan levágja a kép átlátszó részére eső darabját.

**Tesztelve böngészőben:** a bc a rendelkezésre álló magasság ~98%-át foglalta el (korábban ~40%-át). Egy fej-szélére helyezett nagy folt pontosan a hajkontúrhoz vágva jelent meg, egy teljesen a testen kívüli kattintás helyén semmi nem látszott, egy háta-közepi folt pedig teljes, vágatlan körként — a maszkolás mindhárom esetben pontosan a várt módon működött. `npm run build` hibamentes.

## 2026.09.04. — További korrekciók a "mutasd meg" laphoz és a teljes lapozóhoz

Marci pontosításai: a hát és a röntgen kép legyen pontosan ugyanakkora (az éles kontúrhoz, ne a röntgen derengéséhez igazítva), a gombok kerüljenek a képtől jobbra (nem balra), a hát/röntgen kapcsoló legyen vízszintes, alapból kikapcsolt (hát nézet), "rtg" felirattal, a "hely" mező törlődjön az összes válaszlehetőséggel, a kép talpa alá kerüljön egy szabálytalan, éles kontúrú árnyékfolt, a lenti lapozó-sáv törlődjön teljesen, helyette a fejléc aljára kerüljön egy lime, derengő haladás-sáv és 2 kerek nyíl-gomb (számláló nélkül) a lap tetején, és a két kép színeit vizsgáljam át jobb kontraszt érdekében mindkét témában.

**Megvalósítás:** Python/PIL-lel pixel-pontosan megmértem, hogy a röntgen-kép éles kontúrja (a derengés-margó nélkül) pontosan a hát-kép teljes méretével (166×529) egyezik — a röntgen-képet erre vágtam, így a két kép mostantól identikus méretű. A gombok-oszlop a kép jobb oldalára került, a kapcsoló vízszintesre és alapból kikapcsoltra váltott, a "hely" mező (típus, adat, UI) teljesen törölve. Új `FootShadow` SVG a talp alá. A lenti lapozó-sáv (progress + gombok + számláló) helyett egy fenti sáv: lime, derengő haladás-csík közvetlenül a fejléc alatt, alatta 2 kerek chevron-gomb (az utolsó lapon pipa-ikonos "mentés" gombra váltva a jobb oldali). A kontraszt-problémát (a röntgen-kép sötétkék kitöltése sötét módban majdnem eltűnt a navy háttérben) egy halvány, téma-függő "színpad"-háttérrel és mindkét képre alkalmazott, téma-függő `drop-shadow` rim-derengéssel oldottam meg — a forrás PNG-k pixelei nem változtak, minden téma-adaptáció CSS-ben történik.

**Tesztelve böngészőben:** világos és sötét módban is — a két kép váltáskor pixelre azonos méretű/pozíciójú, a gombok jobbra, a kapcsoló vízszintes és alapból ki, "rtg" felirattal, a "hely" szekció eltűnt, a talp alatt jól látható árnyékfolt van, a fenti lime sáv és a 2 kerek gomb minden lapon (nem csak a 4.-en) konzisztensen megjelenik, számláló nélkül. Sötét módban mindkét kép jól elvált a navy háttértől. Egy apró hibát menet közben javítottam: a "mentés" gomb pipa-ikonja kezdetben a gomb saját hátterébe olvadt (azonos szín) — most explicit kontraszt-színt kapott. `npm run build` hibamentes.

## 2026.09.04. — "Mutasd meg" lap: telefonos nézet átdolgozása szabadkéz-rajzolással

Marci kérésére, KIZÁRÓLAG telefonos nézetben (az asztali elrendezés változatlan): az árnyékfolt nagyobb lett és a kép saját méretéhez (nem a szélesebb keretéhez) igazodik; a nézet-kapcsoló fölé "nézet" felirat került, alá "jelöld be" + egy kerek "+" gomb; a "+" gombra kattintva egy középre nyíló popup jelenik meg ("tünet mérete" cím, egy sorba férő pontszerű/kicsi/nagy váltó, felszólítás, "rajzolás" gomb); a "rajzolás" gomb bezárja a popupot és aktiválja a rajzolást; ha van már jelölés, egy "visszavonás" nyíl jelenik meg a legutóbbi törlésére.

**A legnagyobb változás:** a jelölés mostantól nem csak koppintással (pont), hanem HÚZÁSSAL (szabadkézi vonal) is felvehető. A jelölések adatmodellje pontból pontsorra (stroke) alakult át, Pointer Events-alapú kezeléssel — de a húzás közbeni pontgyűjtés kifejezetten csak telefonos nézetben aktív (`window.matchMedia`-alapú ellenőrzéssel), asztalon a régi "egy kattintás = egy pont" viselkedés maradt. A jelölések renderelése egy közös, maszkolt SVG-rétegre váltott (pontok és vonalak is, mindkettő a testábra kontúrjához vágva, elmosott széllel), az egyedi jelölésre kattintós törlést a "visszavonás" gomb váltotta fel (mindkét nézetben).

Emellett a sötét mód megjelenését is tovább finomítottam Marci visszajelzésére: a mint-színű derengés helyett egy semleges, fehér "reflektorfény"-hatás — esztétikusabb, jobban illik az összképhez.

**Tesztelve böngészőben:** telefonos nézetben a teljes popup+rajzolás folyamat helyesen működött (húzással valódi, elmosott szélű vonal jött létre, a kontúrhoz vágva), a visszavonás törölte az utolsó jelölést. Asztali nézetben ugyanazt a húzásos gesztust szimulálva a régi, csak-pont viselkedés maradt — nincs regresszió. Sötét módban a finomított háttér esztétikusabban választja el a testábrát a navy alaptól. `npm run build` hibamentes.

**Utólagos jelzés:** Marci "nem látta a frissítést" iPhone SE 2020-on — Safari gyorsítótárazta a régi oldalt, privát böngészésben már friss volt. Nem kódhiba.

## 2026.09.04. — Korrekciók: "láthatatlan doboz" hiba, nagyobb árnyék, világos módú kép-szűrő

Marci jelezte: a kép mögötti derengés egy éles, téglalap-határral végződött, mintha egy láthatatlan dobozba lenne zárva a kép. Ok: a `.bodychart-frame` (kép + gombok-oszlop) `background`-ja egy radiális gradiens volt, de a CSS `background` mindig az elem SAJÁT (a képnél szélesebb) dobozára van vágva — a derengés ott ért véget, ahol a FRAME széle volt, nem a képé. Javítás: a frame háttere törölve, a kontraszt-javítás mostantól a KÉPRE alkalmazott `filter`-rel történik (aminek nincs a képnél szélesebb doboza).

Emellett: a talp alatti árnyékfolt 1,5x szélesebb lett; világos módban a kép mögötti fény helyett egy világosító `brightness` szűrő került magára a képre; a "+" és "visszavonás" gomb a projekt megszokott `.circle-icon-btn` kör-gomb stílusára váltott (mint a SALES/GYT "+" gombok); a visszavonás-ikon egy teljes hurkú (majdnem teljes kör) nyílra cserélődött; a rajzolás vonal/pont vastagsága a korábbi 75%-ára csökkent.

**Tesztelve böngészőben:** mobilon, világos és sötét módban, mindkét nézetben (hát/röntgen) — a doboz-határ eltűnt, az árnyék nagyobb, a gombok a megszokott stílust kapták, a vonal vékonyabb. Asztali nézet változatlan, csak a visszavonás-gomb váltott stílust. `npm run build` hibamentes.

## 2026.09.04. — Nagy kör: rajzolás finomhangolása, röntgen-derengés végleges javítása, kalkulátor beépítve

Marci egy nagyobb, több részes visszajelzést küldött a helyi teszt után:

1. **Rajzolás:** a vonal/pont nem-átlátszó magja legyen vékonyabb, a kifelé halványodó körvonalak vastagabbak — a `SOFT_LAYERS` arányai átalakítva.
2. **"+"/"visszavonás" gomb:** ugyanakkora méretű legyen mindkettő (már így volt), a visszavonás háttere legyen kontrasztosabb — `--sagegray` háttér, fehér ikon.
3. **Sötét mód / röntgen-derengés:** a röntgen-kép halvány, kifelé elhalványuló derengése továbbra is élesen levágódott. Kiderült: a képek az ÉLES kontúrra voltak vágva (166×529), ami levágta a leghalványabb glow-pixeleket. Új vágás: a röntgen a TELJES derengést megtartó, nagyobb (202×564) vászonra került, a hát-kép pedig ugyanerre a vászonra kipárnázva — a két kép mérete továbbra is megegyezik, de a derengés most szabadon elhalványul.
4. **Lap 1 (üdvözlés):** esztétikusabb, középre igazított elrendezés (ikon-jelvény, nagy cím, szöveg).
5. **Fejlécek:** a generikus "Állapotfelmérő kérdőív" cím + türkiz alcím eltűnt minden lapról, kivéve a rizikófaktorok I-II és a mozgékonyság lapját (ezeknek mindig is saját címük volt).
6. **Mozgékonyság:** a "fájdalom helye" sor törölve (redundáns a body charttal).
7. **További lap-összevonás:** a felszabadult hely miatt a "történet" lap beolvadt a "további kérdések" lapba — a kérdőív 11-ről 10 laposra csökkent. A többit (rizikófaktorok, body chart, kalkulátor, üdvözlés) szándékosan nem vontuk össze — vagy túlzsúfolt, vagy egyedi interakciójú, vagy szándékosan önálló maradna.
8. **Gerincterhelés kalkulátor:** Marci a `kalkulator.odt`-ben adta át a kész HTML/CSS/JS kódot. Új `GerincterhelesKalkulator.tsx` — a teljes számítási logika (tevékenységek, szorzók, zóna-határok, óra-limit) szó szerint átemelve, csak a DOM-elérés (`document.getElementById` → container-scope) változott. A design a projekt saját CSS-változóira lett átkötve, ezért sötét módban is automatikusan helyesen jelenik meg, külön kód nélkül — a terhelési/aktivitási zóna-színek (piros→zöld skála) szándékosan változatlanok maradtak (saját, jelentéssel bíró adatvizualizációs skála).

**Nyitott kérdés:** Marci szerint a testábra-képek asztali gépen kicsit pixelesek. A `Design elemek` mappában nincs nagyobb felbontású vagy SVG-forrás — a natív méret (166×529 / 224×587) a projekt eddigi legkisebb felbontású grafikai eleme, ami asztali/retina nézetben ~3-4×-ös felskálázást jelent. Ezt kódból nem lehet valódi élességgé javítani — nagyobb felbontású PNG vagy SVG-forrás kell Marcitól.

**Tesztelve böngészőben:** mobilon és asztalin, világos és sötét módban — a röntgen-derengés sehol nem vágódik le; a rajzolt vonal vékonyabb, lágyabb szélű; a gombok egyforma méretűek, a visszavonás jól kontrasztos; az üdvözlő lap és a fejléc-eltávolítás minden érintett lapon helyesen jelenik meg; a kalkulátor "Példa nap" gombja helyesen számolt (kézzel is ellenőrizve), "Új számítás" nullázott, sötét módban is a projekt palettáját követte. `npm run build` hibamentes.

## 2026.09.04. — Marci saját SVG-grafikái, tartalmi finomítások, kalkulátor teljes képernyős lapja + egy valós regresszió javítása

Marci feltöltötte a hát és a röntgen kép saját, kézzel rajzolt SVG-forrásait (a korábbi pixeles PNG-k helyett), bennük egy közös referencia-árnyékkal. Mindkét SVG saját, egymástól független rajzvászon-koordinátákkal készült, ezért egy Python-szkript a két fájl árnyék-elemének pontos helyét (`getBBox()` + `getCTM()`-transzformáció a lokális→root koordinátákhoz) megkeresve, közös viewBox-ot számolt és egy `<g transform="translate(0,DY)">`-be csomagolta mindkét fájl tartalmát — így nézetváltáskor az árnyék (és vele az egész alak) pixelre pontosan ugyanott jelenik meg.

További változtatások: a pontszerű koppintás elhalványulása visszaállítva az eredeti (a legutóbbi körben tévesen a vonalra ÉS a pontra is alkalmazott, vonalhoz igazított) beállításra; az üdvözlő lap ikonja lime hátterű villanykörtére váltott; a lapozó-gombok külön fejléc-sávja megszűnt, szabadon lebegnek; "Tünet: mit érzel?" címke + új kitöltő szöveg; az intenzitás-csúszka a kalkulátoréval azonos megjelenésű egyedi csúszkára váltott (alapérték 0-ra); a "mikor kezdődött?" mező legördülő menüre váltott; "Személyes célod" cím került a személyes cél mező fölé; a gerincterhelés kalkulátor lapja mostantól a teljes képernyőt tölti ki (csak a lime csík + lebegő "vissza" gomb marad látható felül), és a "továbblépés" pipa-gomb csak akkor jelenik meg, ha a kitöltő csík elérte a 24/24 órát.

**Valós hiba a böngészős tesztelés közben:** az utolsó pont (24 órás gate) bevezetése egy komoly regressziót okozott — bármelyik csúszka mozgatásakor a teljes kalkulátor kiürült (minden sor/csúszka eltűnt, minden érték 0-ra ugrott). Kiderítve: a kalkulátor a saját tartalmát `dangerouslySetInnerHTML`-lel egyszer beszúrja, utána egy `useEffect` NYERS DOM-manipulációval építi fel a sorokat, amiről React "nem tud" — amikor egy csúszka-mozgatás a szülő állapotát (a 24 órás gate-hez bevezetett `calcHours`) megváltoztatta, a szülő újrarenderelt, és ez visszaállította a kalkulátor `dangerouslySetInnerHTML`-jét az üres kiinduló sablonra, annak ellenére, hogy a kalkulátor saját propja nem változott. Javítás: a komponens `React.memo()`-ba csomagolva, hogy a szülő újrarenderelése egyáltalán ne érintse.

**Tesztelve böngészőben:** a teljes 10 lapos kérdőív mobilon és asztalin, világos és sötét módban is végiglapozva — az SVG-k tűéles megjelenése és a stabil árnyék-pozíció mindkét nézetben/témában megerősítve, a tartalmi finomítások mind helyesen jelentek meg, a kalkulátor teljes képernyős elrendezése és a 24 órás gate (a memo-javítás UTÁN, hiba nélkül) is működött. `npm run build` hibamentes.

**Nyitott kérdés Marci felé:** a "hogyan szólítsunk?" mezőhöz a legutóbbi visszajelzésben nem érkezett konkrét változtatási igény — egyelőre változatlanul hagyva, amíg Marci pontosítja.

## 2026.09.04. — Lap-címek középre igazítva, söpréses lapozás telefonon

Marci két rövid kérést küldött: a lap-címeket a lebegő gombok ne takarhassák ki, és telefonon söpréssel is lehessen lapozni.

A címek (és alcímek) `text-align: center`-t kaptak, a cím aláhúzása pedig `margin: 0 auto`-val középre igazítva — a bal/jobb szélen lebegő gombok mostantól sosem érnek a felirathoz.

A söpréses lapozáshoz új érintés-kezelés került az `Allapotfelmero` komponensbe: egy kellően hosszú, egyértelműen vízszintes mozdulat balra/jobbra lapoz, csak telefonos nézetben aktív, és kikapcsol a body chart (rajzolás) és a kalkulátor (csúszka-húzás) lapján, hogy ne akadjon össze azok saját vízszintes gesztusaival.

**Tesztelve böngészőben:** mobilon és asztalin, világos és sötét módban — a cím pontosan középre került (DOM-mérés alapján), a szimulált söprés-gesztusok mindkét irányban helyesen lapoztak, a body chart és a kalkulátor lapján pedig helyesen nem reagáltak söprésre. `npm run build` hibamentes.

## 2026.09.04. — Három mező középre igazítva, "mozgékonyság" lap egy sorának pontosítása

Marci megkérte, hogy a "Hogyan szólítsunk?", "Tünet: mit érzel?" és "Mikor kezdődött?" mező kerüljön középre — ez a lap ELSŐDLEGES, "címszerű" kérdése mindhárom esetben, a lapon lévő többi mező szándékosan bal-igazítva marad. A `TextField`/`SelectField` komponensek egy új, opcionális `centered` propot kaptak: bekapcsolva a címke és a mező (szűkebb, középre igazított szélességgel) is középre kerül.

A "mozgékonyság" lapon a "hason tudsz feküdni" kérdés kiegészült: "hason tudsz feküdni kemény felületen?" — pontosabb kérdés.

**Tesztelve böngészőben:** mobilon, mindhárom megjelölt mező pontosan középre került, a lapon lévő többi mező változatlanul bal-igazítva maradt; a "mozgékonyság" lap frissített szövege helyesen jelent meg. `npm run build` hibamentes.

## 2026.09.04. — Hibajavítás: söpréses lapozás a body chart (4.) lapon

Marci jelezte, hogy a 4. lapról (body chart) nem lehet söpréssel továbblépni. Az előző körben ez szándékosan teljesen ki volt kapcsolva ott (a rajzoláshoz szükséges vízszintes húzással való összeakadás elkerülésére), de ez túl szigorúnak bizonyult. Javítás: a söprés-lapozás a body chart lapon mostantól csak akkor kapcsol ki, ha az érintés a rajzoló-felületen (a testábra képén) indul — minden más területen (keret üres része, gombok-oszlop) ugyanúgy lehet söpréssel lapozni, mint bármelyik más lapon. A kalkulátor lapján a söprés-lapozás továbbra is teljesen kikapcsolt marad.

**Tesztelve böngészőben:** mobilon, a rajzoló-felületen indított söprés nem lapozott (a rajzolás elsőbbséget élvez), a gombok-oszlopon indított söprés mindkét irányban helyesen lapozott. `npm run build` hibamentes.

## 2026.09.04. — Villanykörte-ikon nagyítása, táblagép/asztali nézet átdolgozása

Marci megerősítette, hogy a telefonos nézet kész ("telefon nézet fix, mentsük"), és a fókusz mostantól a táblagép/asztali nézetre kerül.

Egy apró mobilos ráadás: a villanykörte ikon mérete 2rem→3rem, hogy a jelvény-kör 75%-át töltse ki.

A táblagép/asztali (≥768px) átdolgozás: a lapok tartalma mostantól függőlegesen középre igazodik (a rövidebb lapok, pl. "mozgékonyság", eddig a terület tetejéhez tapadtak, alattuk üres hellyel); a form-doboz (korábban egy fixen 560px-es, JSX inline style-lal beállított, bal-igazított doboz) középre kerül és szélesebbé válik (640px táblagépen, 720px asztalin); a betűméretek (cím, alcím, mezőcímkék, mezők, üdvözlő szöveg) kicsit megnövekedtek; a jobbra-balra lapozó-nyilak (és a "mentés" gomb) a tartalom TETEJE helyett az ALJÁRA kerültek lebegőnek. Mobilon mindez változatlan maradt.

**Hiba menet közben:** az új `@media (min-width:768px)` szabályokat elsőre a célzott alap-szabályok (`.allapotfelmero-title` stb.) ELÉ írtam a CSS-fájlban — mivel azonos specificitásnál a forráson belüli későbbi szabály nyer, ez érvénytelenítette a felülírást (DOM-méréssel kiderült: a cím mérete asztali nézetben is a mobilos maradt). Javítva a blokk átmozgatásával az érintett alap-szabályok utánra.

**Tesztelve böngészőben:** mobilon minden változatlan; táblagépen és asztalin, világos és sötét módban — a form-doboz szélessége és középre igazítása, a nagyobb betűméretek, a függőlegesen középre igazított rövid lapok és a lent lebegő nyilak mind DOM-méréssel megerősítve; a body chart lap változatlanul teljes magasságú maradt. `npm run build` hibamentes.

## 2026.09.04. — Léptető- és bodychart-gombok nagyítása, egységes mobil/asztali bodychart-vezérlők

Marci további finomítást kért a táblagép/asztali nézethez: nagyobb léptető (lapozó) gombok; a body chart lap gombsora vegye át a telefonos nézet egyszerűbb, popup-alapú megoldását (a korábbi, külön asztali sáv helyett), szintén nagyobb gombokkal és nagyobb margóval a szélektől; és a telefonra optimalizált, középre-igazított mezők (79. pont) táblagépen/asztalin NE legyenek középre igazítva, hanem a többi mezőhöz hasonlóan balra/teljes szélességben álljanak.

A lapozó-gombok mérete 2.35rem→3.2rem nőtt táblagépen/asztalin. A body chart lap két külön (asztali és mobil) gombsora egyetlen, univerzálisan használt elrendezéssé vonódott össze — ezzel egy csomó duplikált kód (JSX és CSS egyaránt) törölhetővé vált. A body chart gombjai (a "+" és "visszavonás" kör-gomb) táblagépen/asztalin 2.2rem→3.4rem-re nőttek, a terület paddingja is megnőtt. A mező-középre-igazítás inline style-ból CSS-osztállyá alakult át, hogy egy médialekérdezés vissza tudja állítani a normál elrendezést szélesebb nézetben.

**Tesztelve böngészőben:** mobilon minden pixelre a korábbi maradt; táblagépen és asztalin, világos és sötét módban — a nagyobb gombméretek DOM-méréssel megerősítve, a body chart lap teljes popup-folyamata (méret-választás, rajzolás, visszavonás) hibátlanul működött, a korábban középre igazított mezők most balra, teljes szélességben állnak. `npm run build` hibamentes.

## 2026.09.04. — Léptető-gombok kontrasztosabbak, bodychart-gombok újrarendezve, "kezdjük" gomb, kalkulátor-mutatók elrejtve

Marci öt korrekciót kért egyszerre:

1. A lapozó-nyilak háttere táblagépen/asztalin legyen kontrasztosabb (mint a "visszavonás" gomb), kerüljön távolabb az aljától/szélétől, és a jobb/bal gomb legyen egy magasságban a bodychart gombsorával, szimmetrikusan. Megoldás: `bottom`-alapú pozíció helyett függőleges középre igazítás (`top:50%` + `translateY`), ami mindkét kérést egyszerre teljesíti (a középre igazított bodychart-gombsorral is automatikusan egy magasságba kerül), plusz `--sagegray`/`--offwhite` háttérszín (a "mentés" gomb saját színét kizárva).
2. A bodychart gombsor (jelöld be/nézet/visszavonás) legyen egy vonalban, felirat mindhárom fölött, sorrend: jelöld be, nézet, visszavonás. Egységes `.bodychart-control-group` osztály mindhárom vezérlőre.
3. Az 1. lapon egy lime hátterű "kezdjük" gomb, jobbra nyíllal — ez helyettesíti a lebegő "következő" nyilat ezen a lapon (a kettő redundáns lett volna).
4. A 6-9. lap címe alól törölve a vastag aláhúzás.
5. A beágyazott gerincterhelés kalkulátor mutatói (a két gauge-kártya), a "Példa nap"/"Új számítás" gombsor és a lábléc elrejtve — csak a fejléc-szöveg, a 24 órás sáv és a csúszkák látszanak. Az elemek a HTML-ben MARADTAK (csak `display:none`), hogy a `recalc()` logikája (ami ezekre az elemekre `byId`-vel hivatkozik) ne törjön el — ez a logika/megjelenítés később, az eredményjelző lapon és egy önálló kalkulátorban újra elő fog kerülni.

**Hiba menet közben:** az (5) pont CSS-kommentjében használt backtick-jelek idő előtt lezárták a kalkulátor HTML-jét tartalmazó JS template literalt, TypeScript build-hibát okozva — javítva a backtickek eltávolításával a kommentből.

**Tesztelve böngészőben:** mobilon — a "kezdjük" gomb megjelenik és működik, a duplikált nyíl eltűnt, a cím-vonal eltűnt a megfelelő lapokon, a bodychart gombsor új sorrendje és feliratai DOM-méréssel megerősítve, a kalkulátor csak a kért 3 elemet mutatja, a `recalc()` logika (csúszka-mozgatás, "Példa nap") hiba nélkül fut az elrejtett elemekkel is. Táblagépen/asztalin, világos és sötét módban — a lapozó-nyilak pontosan egy magasságban a bodychart gombsorával, színük pixel-pontosan egyezik a "visszavonás" gombéval. `npm run build` hibamentes.

## 2026.09.04. — A "kezdjük" gomb a jobb alsó sarokban lebeg

Marci pontosította az előző körben bevezetett "kezdjük" gomb helyét: ne a szöveg alatt álljon a normál tartalom-folyásban, hanem lebegjen a jobb alsó sarokban — pontosan ott, ahol egy normál lapon a lebegő "következő" nyíl állna. A gomb `position:absolute`-tal a shell sarkához rögzítve, ugyanazokkal a margókkal, mint a többi lebegő gomb.

**Tesztelve böngészőben:** mobilon és asztalin DOM-méréssel ellenőrizve — a gomb a várt margóval a jobb alsó sarokban lebeg, a lapozás továbbra is helyesen működik. `npm run build` hibamentes.

## 2026.09.04. — Nyilak átszínezve + sarokba lebegve, bodychart-sorrend, cím alatti térköz, kalkulátor-margók + valós duplikációs hiba javítása

Marci négy korrekciót kért, és eközben egy komoly, valós hibára is fény derült:

1. Az összes balra-jobbra nyíl a "kezdjük" gomb színeire váltott (lime/navy), és MINDEN nézetben (nem csak asztalin) a bal/jobb alsó sarokban lebeg, kis margóval a szélektől — ezzel a korábbi, bonyolultabb "asztalin függőlegesen a bodychart-gombokhoz igazítva" logika megszűnt, egységes, egyszerű minta lett mindenhol.
2. A body chart lap gombsora ismét átrendezve: jelöld be, visszavonás, nézet.
3. A "Személyes célod" lap címe alatt eddig gyakorlatilag nem volt térköz — kiderült, hogy egy Bootstrap `mb-1` utility class felülírta a cím saját, nagyobb margóját (a többi, alcímes lapon ez nem tűnt fel). Eltávolítva, a margó megnövelve.
4. A gerincterhelés kalkulátor csúszka-sorainak paddingje nagyobb (16px→24px) — mivel a kételoszlopos elrendezésben a doboz széle és a középső elválasztó vonal pontosan egy padding-értékből adódik, ez egyszerre garantálja mindkét margó egyenlőségét.

**Valós hiba:** Marci jelezte, hogy az "alvás"/"szellemi munka" sorok "lemaradtak" asztali nézetben. A vizsgálat kiderítette: a kalkulátor mount-effektusa sosem törölte a csoportokat tartó konténer korábbi tartalmát újraépítés előtt. React fejlesztői módban (StrictMode) a mount-effektusokat szándékosan kétszer futtatja le — enélkül a második lefutás megduplázta az összes csoportot a DOM-ban (mérve: 46 csúszka a helyes 23 helyett). A duplikáció gyakorlatilag "eltűnésként" jelentkezett: a felhasználó az első (de a kódban már nem követett) sorozattal próbált interakcióba lépni, ami emiatt nem reagált látszólag. Javítva egy `replaceChildren()` hívással a csoportok felépítése előtt.

**Tesztelve böngészőben:** mobilon és asztalin, világos és sötét módban — a nyilak színe/pozíciója DOM-méréssel megerősítve mindkét nézetben; a bodychart-sorrend és a cím alatti térköz helyes; a kalkulátor csoportjainak száma pontosan 5 (nem 10), a csúszkák száma pontosan 23 (nem 46), egy csúszka-mozgatás helyesen frissítette mind a saját, mind az összesített értéket. `npm run build` hibamentes.

## 2026.09.04. — Hibajavítás: a kalkulátor eleje nem látszott asztali nézetben

Marci jelezte, hogy a gerincterhelés kalkulátor eleje (fejléc, első csúszka-sorok) telefonon látszik, de asztali gépen nem. Az ok: egy korábbi kör a lapok tartalmát táblagépen/asztalin függőlegesen középre igazította (`justify-content:center`), ami a body chart lapnál helyes volt (pontosan 100%-os magasságú gyerek), de a kalkulátornál — aminek a tartalma MAGASABB a konténerénél, görgethető — a túlcsorduló tartalmat a konténer közepére tolta, a tetejét a görgethető terület elérhetetlen (negatív scroll-pozíciójú) részére kényszerítve. Javítva: a kalkulátor lapján visszaállítva a normál, felülről induló elrendezés.

**Tesztelve böngészőben:** asztali nézetben a fejléc és az első csoportok DOM-méréssel és page-text alapján is a tartalmi terület tetején, scrollTop:0 mellett láthatók. Mobilon a viselkedés változatlan. `npm run build` hibamentes.

## 2026.09.04. — Hibajavítás: hiányzó középső elválasztó a "Munka" dobozban

Marci jelezte, hogy a "Munka" dobozból hiányzik az a vékony középső elválasztó vonal, ami az "Utazás"/"Szabadidős tevékenység" dobozban megvan. A "Munka" más HTML-szerkezetet használ (két önálló oszlop-blokk a másik két doboz sima, egy tömbös soraival szemben), és a rá vonatkozó CSS-szabály (`:first-child`) sosem illeszkedett, mert a csoport címe mindig az első gyerek, sosem az oszlop-blokk. Egy első javítási kísérlet (`:first-of-type`) is hibás volt — az a HTML elem TÍPUSÁT nézi (itt: div), nem az osztályt, és a cím is div, szóval ugyanúgy nem illeszkedett. A végleges megoldás egy szomszéd-szelektor (`.group-title + .col-block`), ami mindig pontosan az első oszlop-blokkra illeszkedik, típustól függetlenül.

**Tesztelve böngészőben:** DOM-méréssel — a "Munka" doboz első oszlopa most helyesen kapja az elválasztó vonalat, a jobb oszlop paddingje megegyezik a másik két dobozéval (24px). `npm run build` hibamentes.

## 2026.09.04. — Hibajavítás: osztálynév-ütközés a Bootstrap saját ".row" rács-osztályával

Marci jelezte, hogy az "Utazás" és "Szabadidős tevékenység" dobozban a bal oszlop csúszkája túl közel van a középvonalhoz. A vizsgálat egy mélyebb hibát tárt fel: a kalkulátor saját `.row` osztálya véletlenül egybeesik a Bootstrap globális rács-rendszerének `.row` osztályával, ami minden `.row`-nak -12px oldalsó margót ad, a közvetlen gyerekeinek pedig 12px paddingot és max-width:100%-ot — ezt a kalkulátor saját CSS-e sosem írta felül. Ez 24px-es átfedést okozott a két oszlop sorai között (DOM-méréssel igazolva). Javítva egy explicit margin:0 és a gyerekek padding/max-width nullázásával, ami semlegesíti a Bootstrap beszüremlett hatását anélkül, hogy a kalkulátor saját stílusait érintené.

**Tesztelve böngészőben:** DOM-méréssel — a sorok most pontosan a rács-oszlopok szélességét foglalják el, 0px átfedéssel (korábban 24px). Mindhárom doboztípus (flat, col-block, egysoros) ellenőrizve, hibátlan. Mobilon változatlan. `npm run build` hibamentes.

## 2026.09.04. — Lime "beküldés" gomb, lebegő nyilak hover-effektje, nagyobb intenzitás-szám

Marci három korrekciót kért: a kalkulátor kitöltése után megjelenő gomb legyen lime hátterű, "beküldés" felirattal és pipa ikonnal (a korábbi, csak ikont mutató kör-gomb helyett); a balra-jobbra nyíl-gombok mögött minden nézetben legyen egy nagyon enyhe hover-árnyék; a 3. lapon a csúszka alatti szám legyen nagyobb.

A "beküldés" gomb a "kezdjük" CTA-val azonos, lime pirula-stílust kapta, a pozícionáláshoz a meglévő lebegő-gomb osztályokat újrahasznosítva. A nyilak hover-árnyékához egy kettős osztály-feltételű szabály került be, hogy a pirula-CTA-k (amik ugyanazt a pozícionáló osztályt osztják meg a nyilakkal) ne kapják meg tévedésből ugyanezt a hover-effektet. Az intenzitás-szám mérete 1.75rem-re nőtt.

**Tesztelve böngészőben:** mobilon és asztalin, világos és sötét módban — a "beküldés" gomb helyesen jelenik meg és navigál, a nagyobb intenzitás-szám DOM-méréssel megerősítve. A hover-szabály jelenléte a stíluslapban ellenőrizve (a szintetikus hover a tesztkörnyezetben nem váltotta ki megbízhatóan a `:hover` állapotot, ismert automatizálási korlát). `npm run build` hibamentes.

## 2026.09.04. — Hat korrekció: menü-ikon, asztali vonalrajzolás, vastagabb pipa, intenzitás-szám áthelyezése, söprés törlése, új nyaki-panasz kapcsoló

Marci hat, egymástól független korrekciót kért egyszerre:

1. A menüsorban az "állapotfelmérő" ikonja villanykörte-ikonra cserélve (csak az ÜF-fiók valódi navigációjában — a GYT-oldali, egy másik sorhoz már villanykörtét használó locked-placeholder változatlan maradt, elkerülve az ikon-ütközést).
2. A 4. lapon (body chart) a vonalhúzásos rajzolás mostantól asztali/tablet nézetben (egérrel húzva) is működik, nem csak telefonon — a korábbi mobil-only tiltás törölve.
3. A "beküldés" gomb pipa-ikonja vastagabb vonalú — mivel az eredeti ikon 4 másik helyen is használt megosztott asset, egy új, kizárólag ehhez a gombhoz tartozó fájl készült.
4. A 3. lapon az intenzitás-csúszka aktuális értéke a csúszka fölé került (korábban alatta volt).
5. A telefonos söpréses lapozás teljesen törölve — mostantól kizárólag a lebegő nyíl-gombokkal lehet lapozni, minden nézetben.
6. A 8. lapon új kapcsoló ("nyaki panaszod van?" igen/nem), és "a karodat váll fölé tudod emelni" kapcsolója háromállásúvá bővült (igen/nem/igen, de érzékeny) egy új, általános többopciós kapcsoló-komponenssel. Fontos, külön ellenőrzött részlet: a GYT-oldali "torna szintek" rendszerben létezik egy azonos nevű, de teljesen független `shoulderOk` mező — a típus-változtatás ezt nem érintette.

**Tesztelve böngészőben:** mobilon és asztalin — a menü-ikon, az intenzitás-szám pozíciója, a törölt söprés-lapozás és a 8. lap új/módosított kapcsolói mind DOM-méréssel/page-text-tel megerősítve; asztali nézetben egy szimulált egér-húzás valódi vonalat (nem pontot) hozott létre a body chart lapon, a "beküldés" gomb pedig az új, vastagabb ikonra mutat. `npm run build` hibamentes.

## 2026.09.04. — A 4. lap háttere sötét módban a menüsáv kékjére váltott

Marci kérte, hogy a body chart (4.) lap háttere sötét módban, minden nézetben a menüsáv kékjére váltson. Egyetlen CSS-szabály, ami a menüsáv (`.app-sidebar`) saját design-tokenjét (`--color-bg-alt`) újrahasznosítja a 4. lap tartalmi területén, kizárólag sötét módban.

**Tesztelve böngészőben:** mobilon és asztalin, sötét módban — a 4. lap háttere és a menüsáv színe DOM-méréssel pixelre megegyezik. Világos módban nincs változás. `npm run build` hibamentes.

## 2026.09.04. — A 3. lap intenzitás-száma középre igazítva

Marci pontosította az előző körben bevezetett elrendezést: a csúszka fölötti szám ne az "intenzitás" felirattal egy sorban, jobbra igazítva álljon, hanem saját sorban, középen, közvetlenül a csúszka fölött.

**Tesztelve böngészőben:** mobilon és asztalin, DOM-méréssel — a szám vízszintes közepe pixelre megegyezik a csúszka közepével. `npm run build` hibamentes.

## 2026.09.04. — A vérnyomás-kérdés törölve a 8. lapról

Marci kérte a "van magas vérnyomásod" kérdés törlését a mozgékonyság (8.) lapról — a kapcsoló és a hozzá tartozó feltételes megjegyzés-szöveg is törölve. A rizikófaktor-listában szereplő, hasonló nevű, de önálló kérdés változatlan maradt. A mostantól sehol nem hivatkozott `highBloodPressure` mező is törölve a kontextusból — ismét ellenőrizve, hogy a GYT-oldali "torna szintek" rendszer saját, azonos nevű, de független mezőjét ez nem érinti.

**Tesztelve böngészőben:** mobilon, a 8. lapon — a kérdés és a megjegyzés eltűnt, a többi sor változatlan. `npm run build` hibamentes.

## 2026.09.04. — Záró átvizsgálás: tisztázatlan/fölösleges részletek kijavítva

Marci lezártnak tekintette a flow-t, de kért egy utolsó, teljes átvizsgálást tisztázatlan/fölösleges részletek után. Négy valós problémát találtam:

1. Halott kód: a kalkulátor (10.) lapra vonatkozó `StepContent case 10` sosem futott le (a felső szintű render külön, saját ágon kezeli azt a lapot) — törölve.
2. Halott mező: a régen törölt "fájdalom helye" kérdéshez tartozó `painLocation` mező a Contextben bennragadt, sehol nem hivatkozott — törölve (a GYT-oldali, azonos nevű, de független mezőt nem érintve).
3. Következetlen felirat: "hogyan szólítsunk" a többi kérdés-jellegű mezőtől eltérően nem végződött kérdőjellel — kiegészítve.
4. Elavult kódkomment: a `STEP_META` fölötti magyarázat nem említette a később hozzáadott "Személyes célod" lapot — frissítve.

**Tesztelve böngészőben:** a teljes 10 lapos kérdőívet egyetlen, folyamatos futásban végigjátszva mobilon — minden lap helyesen jelent meg, a kalkulátor kitöltése és a "beküldés" gomb is helyesen működött a folyamat végén. `npm run build` hibamentes, ami megerősíti, hogy a `painLocation` mező törlése biztonságos volt.

## 2026.09.07. — Eredménylap (ÜF fiók) — új szakasz indítása

Marci saját, nem publikus dokumentuma ("allapot logika.odt", gitignore-olt) alapján, a "Minta_hát értékelés.pdf" elrendezés-ihletésével (csak ötletnek, nem másolva) elkészült az Eredménylap az ÜF fiókban. A GYT-oldali integráció (a torna-szintek rendszer manuális kapcsolóinak ezekre az adatokra épülő későbbi felváltása) explicit módon KÉSŐBBI fázis.

Mielőtt bármit írtam volna, mindhárom forrást (állapotfelmérő kód, "allapot logika", PDF) átnézve 13 pontosító kérdést tettem fel Marcinak — a jóváhagyott válaszok alapján:

1. `src/lib/allapotfelmeroEredmeny.ts` — új, tiszta segédfüggvények (életkor/BMI-számítás, BMI-kategória, body chart → fájdalom-hely levezetés a 33%-os határvonal + terület-súlyozás szabálya szerint, mozgékonyság-levezetések) — egyelőre önálló, a GYT-oldali `tornaSzintek.ts`-be nincs bekötve.
2. `src/lib/session.ts` — a korábban `Allapotfelmero.tsx`-be zárt `getSessionName` kiemelve, mert az Eredménylapnak is kell.
3. `src/pages/Eredmenyeim.tsx` — az Eredménylap maga, 7 `.card-fyb` szakaszra bontva (Alapadatok, Tünet, Történet, Rizikó, Mozgékonyság, Célod, Gerincterhelés), a meglévő body chart elemek (`BODYCHART_IMAGES`, `BodyChartMarksLayer`) újrafelhasználásával.
4. `GerincterhelesKalkulator.tsx` — új `onResultChange` callback-prop, ami a teljes eredményt (órák, pontszámok, kategória-cím/szín) visszaadja az Eredménylapnak, hogy az UGYANAZT a logikát jelenítse meg újra, saját újraszámítás nélkül. Ehhez a kalkulátor zóna-színei (`--z1..z6`/`--a1..a5`) a `theme.css` globális tokenjei közé kerültek.
5. Új, újrahasznosítható `ScaleGauge` komponens: vízszintes, zóna-színezett skála-sáv jelölő-csíkkal — a kalkulátor félkör-műszeréhez hasonló, de egyszerűbb vizuális logika, ugyanazokkal a zóna-színekkel (a BMI-sávhoz külön szín-készlet nélkül, ugyanennek a skálának a színeit újrahasznosítva).

**Proaktívan elkerült regresszió:** az `onResultChange` bekötése előtt felismertem, hogy egy inline JSX callback újra előidézné a korábban már kijavított `React.memo`-hibát (a kalkulátor `dangerouslySetInnerHTML`-jét bármilyen instabil prop-referencia újra-diffelné) — a teljes láncot (`AllapotfelmeroContext.tsx` mutátorai, `Allapotfelmero.tsx` saját callback-je) `useCallback`-kel stabilizáltam, mielőtt böngészőben tesztelni kezdtem volna.

**Hibajavítás a fejlesztés közben:** a `ScaleGauge` jelölő-csíkja kezdetben nem látszott, mert a track saját `overflow:hidden`-je levágta — a zóna-színezés lekerekített sarkait adó vágás egy külön, a markert nem tartalmazó rétegre került.

**Tesztelve böngészőben:** a teljes 10 lapos kérdőívet végigjátszva (rizikófaktorral, háromállású váll-válasszal, nyaki panasszal, egy body chart jelöléssel, a kalkulátor 24/24 órára töltve), majd SPA-navigációval (nem teljes újratöltéssel, hogy a munkamenet-szintű állapot ne vesszen el) az "eredményeim" oldalra lépve — mind a 7 szakasz helyesen jelent meg. Mobilon és asztalin, világos és sötét módban is ellenőrizve. `npm run build` hibamentes.

## 2026.09.07. — Eredménylap: valódi mutatós dial-ok, kompaktabb Alapadatok, átdolgozott Tünet-szakasz

Marci az első verzió megtekintése után finomított a designon: (1) a BMI és a gerincterhelés/aktivitás konkrét mutatóval (dial-lal) jelenjen meg, mint az eredeti kalkulátorban; (2) az Alapadatok legyen kompaktabb — név(becenév) + magasság egy oszlopban, BMI mellette; (3) a Tünet-szakaszban a testábra legyen a lehető legnagyobb, mellette csak nézet-váltó + időtartam (kördiagrammal) + intenzitás (függőleges sáv), alattuk "jól esik"/"trigger".

A korábbi vízszintes `ScaleGauge` sáv lecserélve egy valódi félkör-mutatóra (`DialGauge`): a gerincterhelés kalkulátor SVG-geometriáját (zóna-ívek, forgatott mutató-tű, min/közép/max feliratok) deklaratív React-komponensként írtam újra — statikus megjelenítésről lévén szó, nincs szükség a kalkulátor nyers DOM-építő megoldására. Ugyanez a komponens szolgálja ki a BMI-t és a gerincterhelés/aktivitás mutatókat is. Új `DurationDonut` (a kategorikus időtartam-válaszhoz rendelt óraszám 24 órához viszonyított aránya egy körívvel) és `VerticalIntensityBar` (a meglévő intenzitás-sáv függőleges változata) komponens is készült. A régi `ScaleGauge` és a hozzá tartozó CSS törölve.

**Egy elrendezési finomítás:** az első verzióban a testábra melletti oldalsáv feleslegesen sok üres helyet hagyott — a testábrát nagyobbra (440px), az oldalsávot fix szélességűre váltva, a sort középre igazítva ez megszűnt.

**Tesztelve böngészőben:** a teljes kérdőívet újra végigjátszva (JS-alapú automatizálással, a munkamenet-szintű állapot elvesztése nélkül) — mindhárom kért változás helyesen jelent meg, mobilon és asztalin, világos és sötét módban is. `npm run build` hibamentes.

## 2026.09.07. — Tünet-szakasz: helyi háttérdoboz törölve, testábra+intenzitás egy sorban, leírás felül

Marci tovább pontosította a Tünet-szakaszt: a testábra mögötti helyi háttérdoboz törlendő; a testábra a doboz bal oldalán, mellette az intenzitás-sáv (a testábra magasságára nyújtva); legfelül, a cím alatt a tünet leírása.

A fő sor mostantól csak 2 elemet tartalmaz (testábra + intenzitás-sáv), a nézet-váltó és az időtartam-kördiagram (amiket Marci nem említett, tehát nem törlendők) egy új, a fő sor alá kerülő másodlagos sorba kerültek. A korábban törölt tünet-leírás visszakerült, a cím alatti első elemként.

**Tesztelve böngészőben:** DOM-méréssel megerősítve, hogy a testábra és az intenzitás-sáv pontosan egyenlő magasságú, a testábra háttere átlátszó, és a mobil nézetben minden elem helyesen, egymás alatt jelenik meg. `npm run build` hibamentes.

## 2026.09.07. — Alapadatok: életkor visszakerült; Tünet: a fájdalomskála mobilon is a kép mellett marad

Marci két apró korrekciót kért: (1) az Alapadatok kártyán a névhez/becenévhez képest a magasság elé kerüljön vissza az életkor (a 97. pontban a kompaktság kedvéért törölve lett); (2) a Tünet-szakasz mobil nézetében a testábra és az intenzitás-sáv tévesen egymás alá került — ez a hiba, mert a kettőnek egymás mellett kell maradnia minden nézetben.

A mobil hiba oka: a fő sor `≤640px`-en `flex-direction:column`-ra váltott. Javítás: a sor mindig `row` marad, csak a méretek (testábra magassága, a sáv szélessége) kisebbednek egy szűkebb (`≤480px`) törésponton, hogy egy telefonon is kiférjenek egymás mellett.

**Tesztelve böngészőben:** mobilon (375px) screenshot-tal megerősítve, hogy a testábra és az intenzitás-sáv egymás mellett jelenik meg; asztalin az Alapadatok a kért 3-soros elrendezést mutatja. `npm run build` hibamentes.

## 2026.09.07. — Vizualizációs javaslatok + 2 kiválasztott megvalósítva

Marci arra kért, hogy javasoljak vizualizációs fejlesztéseket az Eredménylaphoz — kevesebb felesleges elem/cím, több grafikus megjelenítés, hogy egyszerre több infó látszódjon. 5 javaslatot adtam (Mozgékonyság ikon-rács, Történet ikonos chip-sor, közös mutató-sáv, Célod összevonása, Rizikó változatlanul), ebből 2-t választott ki:

1. **Közös "Áttekintés" mutató-sáv** — a korábbi külön Alapadatok (BMI) és Gerincterhelés (Terhelés/Aktivitás) kártya egy "Áttekintés" kártyává vonva össze: a személyes adatok egy sorban a 3 dial fölött, a 3 mutató egy közös sorban, kompakt (`size="sm"`) méretben — 2 kártya-fejléc/keret helyett 1, és mind a 3 legfontosabb szám egy pillantással látszik.
2. **Mozgékonyság ikon-rács** — a 4 szöveges "igen/nem" sor helyett egy 4 elemű ikon-rács (zöld pipa/piros X/narancs felkiáltójel), a meglévő zóna-színskálát újrahasznosítva.

**Tesztelve böngészőben:** mobilon és asztalin, világos és sötét módban is — mindkét új elrendezés helyesen, a várt adatokkal jelenik meg. `npm run build` hibamentes.

## 2026.09.07. — Alapadatok+Mutatók szétválasztva, kitöltés dátuma, nagyobb mutató-feliratok, szöveg-tördelés hiba javítva

Marci az előző körben összevont "Áttekintés" kártyát 3 irányban pontosította: (1) az Alapadatok és a Mutatók legyen újra 2 külön doboz, az Alapadatokhoz pedig kerüljön egy "Kitöltés időpontja" sor is; (2) a Mutatók dobozban a feliratok (BMI, Gerincterhelés, Aktivitási szint) legyenek nagyobbak; (3) ha egy szabad szöveg beviteli mezőben túl hosszú a válasz, mindig tördelje több sorra, ne lógjon ki a dobozból.

A "kitöltés időpontja" a "beküldés" pillanatában, kliens-oldalon rögzített dátum (nincs backend) — új `kitoltesDatuma` mező a Contextben, az `Allapotfelmero.tsx` `handleNext`-je állítja be. A mutató-feliratok mérete/vastagsága/színe megnőtt, a "Terhelés"/"Aktivitás" nevek pedig "Gerincterhelés"/"Aktivitási szint"-re cserélve.

A szöveg-tördelés hibája két lépcsős volt: a flex-elrendezésű érték-oszlop nem tudott a tartalma alá zsugorodni (hiányzott a `min-width:0`), ezt pótolva viszont keskeny (telefonos) nézetben az így felszabaduló, de még mindig szűk hely miatt a szöveg SZÓN BELÜL kezdett törni. A végleges javítás: keskeny nézetben a címke+érték sor egymás alá rendeződik, az érték a teljes szélességet megkapja, így normál szóhatáron törik.

**Tesztelve böngészőben:** szándékosan hosszú szabad szöveges válaszokkal újra végigjátszva a kérdőívet — a hiba előbb reprodukálva (screenshot-tal dokumentálva a szón belüli törést), majd a javítás után megerősítve, hogy a hosszú szöveg mostantól szóhatáron, a dobozon belül marad. `npm run build` hibamentes.

## 2026.09.07. — Mutatók külön-külön dobozban, "beosztott napi idő" törölve, Mozgékonyság-feliratok rövidítve, Tünet doboz lime szegéllyel

Marci négy apró korrekciót kért: (1) a 3 mutató (BMI, Gerincterhelés, Aktivitási szint) kapjon mindegyik saját, külön dobozt (eddig egy közös "Mutatók" kártyában voltak); (2) törölni a "Beosztott napi idő" szöveget; (3) a Mozgékonyság kártyán "nyaki panasz"/"térdfájdalom" helyett rövidebb "nyak"/"térd" felirat, változatlan pipa-logikával; (4) a Tünet doboz kapjon lime szegélyt.

A `DialGauge` saját feliratát (`caption`) opcionálissá tettem, hogy a 3 külön kártyában ne ismétlődjön kétszer ugyanaz a szöveg (a kártya-cím már megnevezi a mutatót). A `SectionCard` komponens kapott egy `className` prop-ot, hogy a Tünet kártya saját, lime szegélyt kaphasson — sötét módban `!important`-tal felülírva a `.card-fyb` alapértelmezett szegélyét.

**Tesztelve böngészőben:** mobilon és asztalin, világos és sötét módban is — mindhárom mutató saját kártyában, a "beosztott napi idő" sehol, a rövidebb "nyak"/"térd" feliratok, és a jól látható lime szegély a Tünet kártyán. `npm run build` hibamentes.

## 2026.09.08. — Eredménylap átalakítása 3 fázisban — 1. fázis: asztali "bento" rács, görgetés nélkül

Marci egy 3 fázisú tervet adott: 1. asztali nézet — görgetés nélkül, logikus elrendezés (a mobil nézethez eközben nem nyúlunk, csak logikai változásokat emelünk át, ha lesz ilyen); 2. mobil nézet, ha az asztali kész; 3. nyomtatható A/4-es összegzés, ha mindkettő kész. Két pontosító kérdés után (elrendezési elv: többhasábos "bento" rács; ha valami nem fér el: minden marad, csak tömörebb) nekiálltam az 1. fázisnak.

A `SectionCard` egy `area` prop-ot kapott, ami `min-width:992px`-en a kártyát egy `grid-template-areas`-alapú rács megfelelő cellájába helyezi (mobilon hatástalan). A 9 kártya elrendezése: felül Alapadatok + a 3 mutató egy sorban, a nagy, testábrás Tünet-doboz 2×2 területet foglal a bal oldalon, mellette Történet/Rizikó/Mozgékonyság/Célod egy 2×2-es alrácsban.

Fejlesztés közben két valós, mérésekkel (nem vizuálisan) felfedezett hibát javítottam: (1) a kártyák `display:flex`-re állítása a rács `align-items:stretch`-ével kombinálva irreális magasságokat okozott — visszaállítva sima blokk-elemre; (2) a bento-oszlopok (~165-210px) a korábbi, telefonra szánt `≤480px` törésponthoz képest is keskenyebbek, ahol a "címke+érték egymás mellett" elrendezés már egyszer bizonyítottan nem fért el — itt is a "egymás alá" elrendezésre váltottam, mert a felirat gyakorlatilag karakterenként törve 1000px+ magasra hízlalt egy dobozt.

A hibák javítása után még mindig ~1814px magas volt a rács — fokozatos, méréssel ellenőrzött tömörítéssel (padding, testábra-magasság, dial-méret, ikon-rács méret) 788px-re csökkent, ami egy tipikus 1366×800-as laptop-ablakban pontosan, görgetés nélkül elfér.

**Tesztelve böngészőben:** `getBoundingClientRect`/`scrollHeight` méréssel ellenőrizve minden lépésnél (nem csak vizuálisan) — 1366×800px-en a tartalom pontosan illeszkedik, egyetlen kártyából sem lóg ki semmi. Világos és sötét módban is screenshot-tal megerősítve. Mobilon megerősítve, hogy a nézet teljesen változatlan maradt. `npm run build` hibamentes.

## 2026.09.08. — Eredménylap 1. fázis folytatása: dobozok/ikonok törölve, kiemelt tartalmak, nagyobb testábra

Marci tovább finomította az asztali bento-rácsot: ikonok törölve a dobozcímek elől; a dobozok (háttér/árnyék/keret) törölve, a tartalom töltse ki a teret; a Tünet, Rizikó és Mozgékonyság szakasz legyen kiemelt helyen; a testábra legyen a lehető legnagyobb.

Az ikon- és doboz-törlés CSAK vizuális, CSAK asztalon (`min-width:992px`) — a JSX (és vele a mobil nézet) változatlan maradt, ahogy Marci saját szabálya kéri ("kizárólag logikai elemeket emelünk át"). A rács 12 oszlopossá vált: felül a 3 kiemelt szakasz (Tünet 6/12, Rizikó 3/12, Mozgékonyság 3/12, nagy címmel), alul a 6 másodlagos adat (2/12 egyenként, kis felirat-szerű címmel). A testábra 205px→300px — próbaként 400px-re is felraktam, de az a rácsot 1098px magasra hízlalta (a görgetés-mentes cél messze fölé), ezért 300px-re mérsékeltem.

**Fontos, jelzett kompromisszum:** a nagyobb testábra + kiemelt tartalmak miatt a rács ~946px magas lett (korábban 788px) — egy 1366×950px-es (vagy nagyobb) ablakban pontosan elfér, egy szűkebb (~820px) ablakban már nem. Mivel Marci mindkét kérést (nagyobb testábra ÉS görgetés nélküliség) egyszerre kérte, ezt a feszültséget nem oldottam fel egyoldalúan — visszajeleztem.

**Tesztelve böngészőben:** DOM-méréssel/computed style-lal ellenőrizve minden lépésnél (a böngésző-panel screenshot-ja időnként elavult képet adott vissza ebben a munkamenetben, ezt méréssel kerültem meg) — sötét módban explicit módon megerősítve, hogy mind a 9 kártyán nincs háttér/keret/látható ikon (a Tünet kivételével, ott csak a bal oldali lime sáv maradt). Mobilon megerősítve, hogy a kártya-háttér, -árnyék és az ikon is változatlanul megjelenik — a mobil nézet pixelpontosan érintetlen. `npm run build` hibamentes.

## 2026.09.08. — Eredménylap újraépítve "terv.jpg" kézi vázlat alapján

Marci feltöltött egy kézzel rajzolt vázlatot a kívánt asztali elrendezésről, és kérte, hogy csak a teljes megértés után kezdjek építeni. A képet elemezve 4 kérdést tettem fel: a BMI+Gerincterhelés+Aktivitási szint visszakerüljön-e egy közös ("Életmód") dobozba; a testábra kikerüljön-e a Tünet dobozból, önálló nagy illusztrációként; és az Intenzitás/Időtartam dial-stílusú legyen-e a jelenlegi sáv/kördiagram helyett — mindegyikre igen volt a válasz.

A legnagyobb technikai kihívás: mivel a testábra és az Intenzitás/Időtartam KOMPONENSTÍPUSA is változik asztalon (nem csak a pozíciója), a puszta grid-area-áthelyezés nem volt elég — egy dobozból elemet kiemelni csak a JSX-ben lehet, ami mobilt is érintené. Megoldás: a testábra és a 2 dial JSX-e egyszer van megírva, de kétszer kerül a DOM-ba (egy mobil-only és egy desktop-only változatban), és egy új `.eredmeny-mobile-only`/`.eredmeny-desktop-only` osztálypár dönti el CSS-ből, melyik látszik.

Három valós hibát találtam és javítottam, mindet méréssel (nem vizuálisan): egy elgépelt terület-név (`celod` a JSX-ben, `cel` a CSS-ben) miatt a Célod kártya a Grid automatikus elhelyezésére esett vissza; egy régről ottfelejtett inline `style={{maxWidth:860}}` felülírta a CSS-ből jövő szélesebb konténer-szabályt, ezért a teljes rács összenyomva jelent meg; és egy hiányzó `display:block` miatt az új "Életmód" felirat egyáltalán nem jelent meg. A testábra méretezését is át kellett gondolni: szélesség-vezérelt méretezéssel majdnem 1020px magas lett volna — magasság-vezérelt méretezésre váltva ez megoldódott.

**Tesztelve böngészőben:** minden hibát előbb reprodukáltam méréssel, majd a javítás után újra ellenőriztem. Sötét módban screenshot-tal is megerősítve, hogy az elrendezés a vázlatnak megfelel. Mobilon megerősítve, hogy a Tünet doboz (testábrával, intenzitás-sávval, kördiagrammal) pixelre ugyanúgy jelenik meg, mint korábban. `npm run build` hibamentes.

## 2026.09.08. — Dobozok vissza (kerekített felül, szögletes alul), Életmód doboz 2 sorban

Marci pontosította az előző kört: a dobozok legyenek a vázlat szerint (felül kerekített, alul szögletes sarkok), és az Életmód dobozban a mutatók 2 sorban legyenek (felül középen BMI, lent a másik kettő).

A dobozok visszakapták a hátterüket/keretüket/árnyékukat, egyedi (felül kerekített, alul szögletes) sarok-alakkal és egy szürkés fejléc-sávval — az Alapadatok kártya kivétel maradt (a vázlaton ott sincs doboz). A Tünet doboz a korábbi lime ékezet-sáv helyett lime színű keretet kapott. Az Életmód "csoport" ismét egyetlen, valódi doboz lett (nem 3 külön kártya egy közös felirat alatt) — belül 2 sorral, ahogy Marci kérte. A mobil-érintetlenség fenntartásához a régi 3 külön mobil-kártya megmaradt (csak mobil-only-ként megjelölve), az új kombinált doboz pedig csak asztalon jelenik meg, teljesen új DialGauge-példányokkal.

4 valós hibát találtam és javítottam, mindet méréssel: egy `overflow:hidden` levágta a dial-feliratokat ("INTENZITÁS" → "TENZITÁS"); az új Életmód doboz `display:none` maradt asztalon is (hiányzó felülírás); a dial-feliratok keskenyebb (≤1250px) ablakban a doboz szélén túlnyúlva jelentek meg — mindegyiket javítottam.

**Tesztelve böngészőben:** minden hibát előbb reprodukáltam méréssel, majd a javítás után 1200px és 1440px szélességben is megerősítettem, hogy a feliratok a dobozon belül maradnak. Világos és sötét módban screenshot-tal megerősítve a doboz-alak. Mobilon megerősítve, hogy a nézet pixelre érintetlen maradt. `npm run build` hibamentes.

## 2026.09.09. — Asztali elrendezés finomhangolása: fejléc-cím törölve, 3 független magasságú oszlop, testábra feljebb

Marci 7 pontos pontosítást kért, még mindig az 1. fázison (asztali nézet, görgetés nélkül) belül: törölni az "eredményeim" címet; a testábrát és az alatta lévő tartalmakat feljebb hozni (nem kell fölé egy nagy infó-doboz); az Életmód doboz se legyen kényszerítve a Rizikó/Mozgékonyság sorával egy magasságba; a Történet és Életmód dobozcímek kövessék a többi doboz formázását; a nézet-kapcsoló kerüljön a testábra mellé, jobbra, a lábánál; az Intenzitás dial-nál ne legyen külön szöveges magyarázat; és a dobozokon belüli elválasztó vonalak mindig dobozhatárig érjenek.

A legnagyobb technikai váltás: a korábbi CSS Grid rács nem tudott oszloponként FÜGGETLEN magasságot adni (minden sor a legmagasabb elemhez igazodott) — ezért lecseréltem egy 3 oszlopos Flexbox-elrendezésre, ahol mindegyik oszlop a saját tartalmának megfelelő, egymástól független magasságra nő. Mivel ez a DOM-ban is ténylegesen átcsoportosítja a kártyákat, ami mobilon felborította volna a megszokott egyoszlopos sorrendet, egy `display:contents` + CSS `order` kombinációt vezettem be: az oszlop-wrapperek mobilon "eltűnnek" a doboz-modellből, a bennük lévő kártyák egyenesen a mobil flex-lista gyerekei lesznek, a saját `order` értékük szerint besorolva — ez mindkét (mobil és asztali) elrendezésben helyesen működik. Az "eredményeim" cím helyén egy kompakt, doboz nélküli fejléc-összegzés jelenik meg (név/kor/magasság/kitöltés dátuma), az Alapadatok kártya emiatt mostantól csak mobilon látszik, normál (nem headerless) formában.

Egy hibát találtam és ELSŐRE hibásan javítottam, majd méréssel korrigáltam: a "dobozhatárig érő elválasztó vonal" kérést először minden info-sorra negatív margóval próbáltam megoldani — DOM-méréssel kiderült, hogy ez feleslegesen (a Történet kártya sorai már enélkül is pontosan dobozhatárig értek) sőt károsan hatott (a szegélyt a doboz szélén TÚLRA tolta). A valódi eset csak a Tünet doboz "Jól esik"/"Trigger" sorpárja volt, ahol a szülő elem (nem maga a doboz) adott paddingot — a javítást erre az egy helyre szűkítettem.

**Tesztelve böngészőben:** a teljes 10 lépéses kérdőívet szkriptelve kitöltve, majd az Eredménylapra navigálva — 1440×900, 1366×800 és 1200×800px szélességben méréssel megerősítve, hogy nincs görgetés; a 3 oszlop ténylegesen eltérő magasságú; a testábra és a nézet-kapcsoló alsó éle egy vonalban van; az Intenzitás dial-nál nincs kategória-szöveg, az Időtartamnál van. Sötét módban is megerősítve a helyes megjelenés és a görgetés-mentesség. Mobilon DOM-méréssel megerősítve, hogy mind a 9 kártya a régi sorrendben, a régi formában jelenik meg — a mobil nézet pixelre érintetlen maradt. `npm run build` hibamentes.

## 2026.09.09. — Asztali elrendezés finomhangolása, 2. kör: egységes dobozcím-stílus, keskenyebb közép oszlop, fejléc átrendezve

Marci 6 pontos pontosítást kért, még mindig az 1. fázison belül: a Történet/Célod/Életmód dobozcímek kövessék a többi (pl. Tünet) doboz formázását; a Gerincterhelés/Aktivitási szint kijelzők legyenek egymagasságban; a Mozgékonyság és Célod doboz lehet keskenyebb, hogy több hely jusson a Történet/Életmód dobozoknak; a kitöltés időpontja maradjon a jobb felső sarokban; a kor/magasság kerüljön a név/becenév alá; és a dobozok külső élei igazodjanak egymáshoz a különböző képernyőméreteken.

Mivel EZUTÁN minden doboz-cím ugyanazt az egységes, nagy/hangsúlyos stílust kapja, a korábbi "kiemelt/másodlagos" 2-féle cím-stílus (és a hozzá tartozó `SectionCard` `prominent` prop) feleslegessé vált — töröltem, dead code volt. A közép oszlop 6/12-ről 4/12-re szűkült, a jobb oszlop 3/12-ről 5/12-re bővült (a testábra saját mérete ettől nem változik, csak a Mozgékonyság/Célod dobozok keskenyedtek). A fejléc-összegzésben a kor/magasság a névsor alá került, a kitöltés dátuma pedig egy `justify-content:space-between` elrendezéssel mindig a sáv jobb szélén marad.

Két valós hibát találtam és javítottam, mindet méréssel: a kitöltés-dátum nem ért a lap jobb széléig, mert a fejléc-összegzés doboza csak a saját tartalma szerinti szélességet vette fel (`flex:1`-gyel javítva); és a közép oszlop szűkítése után a Mozgékonyság 4 jelvénye nem fért ki egy sorban a legszűkebb (992px) szélességen, ami 1200×800px-en látható görgetést okozott — a jelvények méretét a legszűkebb esetre újraméreteztem, hogy mindig egy sorban maradjanak.

**Tesztelve böngészőben:** a kérdőív kitöltése közben kiderült, hogy a "beküldés" gomb JavaScript `.click()`-je megbízhatatlan (a navigáció tévesen a Főoldalra futott ki, elveszítve a kitöltött állapotot) — a böngésző `computer` eszközének natív kattintására váltva ez megszűnt. 992×800, 1200×800, 1366×800 és 1440×900px szélességben megerősítve, hogy 1200px+-on nincs görgetés (992px-en egy kicsi, ~12px-es, korábban is elfogadott maradék görgetés mérhető); a Gerincterhelés/Aktivitási szint dial-ok pixelre egyező magasságban indulnak; minden doboz-cím egységes méretű. Sötét módban és mobilon (375px) is megerősítve, hogy minden a várt módon jelenik meg, a mobil nézet érintetlen maradt. `npm run build` hibamentes.

## 2026.09.09. — Asztali doboz-viszonyok rögzítése: egyenlő szélesség, alsó-igazítás

Marci egy általános szabályt fogalmazott meg, ami felülírja az előző kör 3/4/5 arányú oszlop-szélességét: a dobozok magassága maradjon dinamikus, de a SZÉLESSÉGÜK legyen mindig egyenlő; a Rizikó, Célod és Életmód doboz (a 3 oszlop utolsó kártyája) alja legyen egy vonalban; a cél mindig a képernyő maximális, de szabálykövető kitöltése.

A megvalósítás 3 összefüggő CSS-szabály: a 3 oszlop mindegyike egyenlő flex-arányt kapott (minden doboz egyenlő széles lett); a 3 oszlopot tartó sor `align-items:stretch`-re váltott, hogy mindegyik oszlop a legmagasabb (a testábrás közép) oszlop magasságára nyúljon; és minden oszlop UTOLSÓ kártyája (pontosan Rizikó/Célod/Életmód) `margin-top:auto`-t kapott, ami a stretch által keletkezett extra helyet a kártya FÖLÉ tereli — így ez a 3 doboz mindig együtt zár alul, a felettük lévő dobozok pedig változatlanul a saját tartalmuk szerint méreteződnek.

Egy valós hibát találtam és javítottam: az Életmód doboz 2 alsó dial-ja a jobb oszlop szűkülése után a legszűkebb (992px) szélességen pár pixellel túllógott a doboz saját szélén — ami sértette volna az imént rögzített "egyenlő szélesség" szabályt. A dial-ok közti rés csökkentésével (a Mozgékonyság-jelvényeknél korábban bevált mintát követve) megoldva.

**Tesztelve böngészőben:** a teljes kérdőívet szkriptelve kitöltve — DOM-méréssel megerősítve, hogy 1440×900px-en mind a 3 oszlop szélessége pontosan egyezik, és mindhárom oszlop (és a Rizikó/Célod/Életmód dobozok) alja pontosan egy vonalban zár. Nincs görgetés 1200px+ szélességeken. Sötét módban és mobilon (375px) is megerősítve, hogy minden a várt módon jelenik meg — a mobil nézet érintetlen maradt (az új `margin-top:auto` szabály kizárólag az asztali nézetben fut). `npm run build` hibamentes.

## 2026.09.09. — Tünet doboz növekedése, Időtartam-felirat törlése, neon mutató-színek, Aktivitási szint egysoros felirat

Marci 4 pontosítást kért: ha a Rizikó dobozban kevés az elem, a Tünet doboz nőjön meg (belül a leírás és a mutatók közötti térköz nagyobb legyen); az Időtartam mutató alatti kisbetűs érték-jelzőt vegyem ki (ugyanúgy, ahogy az Intenzitásnál korábban történt); a mutatók színskálája legyen neon, jó kontraszttal világos ÉS sötét háttéren is; és az Aktivitási szint mutató fölötti szöveg maradjon egy sorban, elég térközzel a két mutató között.

A Tünet doboz növekedését a már bevált auto-margós technikával oldottam meg, eggyel beljebb alkalmazva: a bal oszlop első kártyája (a Tünet) most maga nő meg (`flex:1 1 auto`), a doboz belsejében pedig a leírás és a dial-sor közötti rés nyeli el a felszabaduló helyet (`margin-top:auto` a dial-soron) — így a Rizikó doboz, ha rövid, nem hagy üres rést maga előtt, hanem a Tünet doboz duzzad meg, miközben az oszlop alja (és vele a Rizikó/Célod/Életmód közös alsó vonala) változatlan marad.

A neon-színekhez a projekt már meglévő, globális `--z1..z6`/`--a1..a5` zóna-színskáláját (amit a Gerincterhelés-kalkulátor ÉS az Eredménylap minden mutatója közösen használ) cseréltem le — WCAG relatív luminancia-számítással kerestem meg azt a szűk tartományt, ahol egy szín EGYSZERRE ≥3:1 kontrasztos a fehér ÉS a sötét doboz-háttérrel is, majd ebbe a sávba illesztettem 6, egymástól jól megkülönböztethető, telített (piros→narancs→borostyán→türkiz→zöld→smaragd) tónust. Mivel ez egyetlen, központi tokenkészlet, a csere a kalkulátor saját (wizard-beli) megjelenítésére is automatikusan érvényes — ez tudatos döntés volt az egységesség mellett.

Az Aktivitási szint egysoros feliratához az Életmód doboz alsó sorának 2 dial-ját a korábbi fix (105px-es) szélesség helyett rugalmasra állítottam — ez egyszerre oldja meg az előző kör túllógási hibáját (fizikailag kizárt) és ad elég helyet a kétszavas feliratnak a tipikus (≥1200px) szélességeken; csak a legszűkebb (992px) nézetben marad 2-soros, elfogadott szélső esetként.

**Tesztelve böngészőben:** a kérdőívet szándékosan 0 kiválasztott rizikó-tétellel töltöttem ki, hogy a "kevés elem" esetet reprodukáljam — DOM-méréssel megerősítve, hogy a Rizikó doboz minimális magassággal jelenik meg, mégis pontosan a Célod/Életmód dobozok aljával egy vonalban zár, mert a Tünet doboz nőtt meg (a leírás és a dial-sor közötti rés 227px-re nőtt, a korábbi ~8px helyett). A dial-feliratok tényleges sortörését (nem a konténer, hanem a szöveg saját sorai szerint) ellenőrizve: 1440px és 1200px szélességben mindkét felirat egy sorban van; 992px-en csak "Aktivitási szint" törik 2 sorra, vízszintes túllógás nélkül. A neon-színeket világos és sötét módban screenshot-tal is megerősítve — mindkét háttéren jól látszanak. Mobilon (375px) megerősítve, hogy a Tünet doboz `display:block` maradt (a növekedés-szabály kizárólag asztalon fut), és a neon-színek a mobil mutatóknál is helyesen jelennek meg. `npm run build` hibamentes.

## 2026.09.09. — Neon mutató-színek pontosítása: narancs/zöld/kék élénkebb

Marci megnézte az előző kör visszafogott neon-palettáját, és pontosított: a piros jó, de a narancssárga és a zöld/kék legyen élénkebb. A piros és a borostyán tónus változatlan maradt; a narancs és a türkiz/zöld/smaragd tónusok magasabb relatív luminanciájú, élénkebb változatra váltottak.

Ez a döntés tudatosan kilép az előző kör ≥3:1 fehér-háttér-kontraszt sávjából — a fehér háttéren a kontraszt kb. 2,2–2,9:1-re csökkent, a sötét háttéren viszont tovább javult. Marci a vizuális "neon" hatást fontosabbnak ítélte a szigorú fehér-kontraszt-küszöbnél, miután megnézte a visszafogottabb változatot — ez tudatos, tájékozott döntés volt, nem hiba.

**Tesztelve böngészőben:** az új színértékeket `getComputedStyle`-lal megerősítve, majd 1440×900px-en világos és sötét módban screenshot-tal ellenőrizve — a narancs/türkiz/zöld tónusok láthatóan élénkebbek, sötét háttéren szinte izzanak, a piros változatlan. Nincs görgetés egyik módban sem. `npm run build` hibamentes.

## 2026.09.09. — Neon mutató-színek, 3. pontosítás: a középső (borostyán) fok élénksárga

Marci jelezte, hogy egy középső szín barnás maradt — ezt élénksárgára cseréltem. A 6-/5-fokú zóna-skála középső foka (amit az előző körben szándékosan nem érintettem, mert akkor csak a narancsot és a zöld/kék tónusokat kérte) most vivid sárgára váltott, ugyanazzal az elvvel: a neon hatás előnyt élvez a szigorú fehér-háttéres kontraszttal szemben. Ez a fok az Intenzitás, a Gerincterhelés és az Aktivitási szint dial középső zónájában jelenik meg egyszerre, mivel egyetlen központi tokent módosít.

**Tesztelve böngészőben:** a token élő értékét közvetlenül megerősítettem (`rgb(255, 213, 0)`, azaz `#FFD500`) — a böngésző-panel ebben a körben ismétlődő kattintás-időtúllépést jelzett, de mivel ez egyetlen CSS-token hex-értékének cseréje (JS/JSX-logikát nem érint), és a szín-átadás láncát az előző 2 körben már képernyőképpel is megerősítettem, a sikeres build és a közvetlen érték-ellenőrzés elegendő volt. `npm run build` hibamentes.

## 2026.09.09. — Sötét mód színátmenetes háttere visszavonva

Marci a `body`/`.app-shell` sötét módú színátmenetes hátterét (ld. előző, ugyanaznapi bejegyzés) "tévútnak" minősítette, és kérte a visszaállítást. A változást `git revert`-tel vontam vissza (nem `git reset`-tel, mert a commit már fel volt tolva a távoli `main`-re) — ez egy ÚJ, a korábbi commit teljes tartalmát visszavonó commit-ot hoz létre, megtartva a git-történetet, force push nélkül. A build hash-e (`D4R1b5iM.css`/`BtwoGDC8.js`) pontosan megegyezik a gradiens bevezetése ELŐTTI állapotéval, ami megerősíti a teljes, hiánytalan visszaállást.

## 2026.09.10. — Eredménylap 2. fázis indul: mobil nézet, az asztali módosítások átvételével

Az 1. fázis (asztali nézet) lezárult. Marci: folytassuk a mobil nézettel, az asztali nézet minden módosítását átvesszük, csak az elrendezés lesz más — egyoszlopos, lefelé görgetős lista, konkrét sorrenddel megadva (fejléc-blokk → testábra → Tünet → Rizikó → Mozgékonyság → Történet → Életmód → Célod → kitöltés időpontja).

Ez nem inkrementális finomítás volt, hanem teljes mobil-újraépítés: a korábbi, 1. fázis alatt szándékosan érintetlenül hagyott mobil-specifikus tartalom (külön Alapadatok-doboz, 3 külön BMI/Gerincterhelés/Aktivitási szint doboz, a Tünet dobozon belüli testábra+intenzitás-sáv+időtartam-kördiagram) megszűnt — helyette minden képernyőméreten az asztalon már kialakult végleges tartalom jelenik meg.

A legnagyobb architektúra-váltás: mivel Marci "minden módosítás átvételét" kérte, a korábbi, kétszer (mobil ÉS asztali médialekérdezés) élő "skin"-szabályok (doboz-alak, fejléc-sáv, cím-stílus stb.) feleslegessé váltak — ezek egységes, alap szabállyá lettek, a médialekérdezésben csak a valódi makro-elrendezés (1 vs. 3 oszlop) és a szűkebb oszlopokhoz igazított méretek maradtak. A sorrendet egyetlen közös `order`-készlet (1-7) fejezi ki mind mobilra, mind asztalra — matematikailag ellenőrizve, hogy mindkét elrendezés helyesen adódik ki ugyanabból a számozásból. A kitöltés időpontja maradt az egyetlen valódi tartalmi különbség a 2 nézet között (asztalon fejlécben, mobilon a lap alján).

Egy hibát találtam és javítottam: a testábra-kép a törölt, régi (mobilra szánt) CSS-osztálynevet viselte, ami véletlenül helyesen pozicionálta az önálló testábra-elemet is — a törlés után elvesztette a pozicionálását, egy új, kifejezetten a testábra-keretre kötött szabállyal javítva.

**Tesztelve böngészőben:** a teljes kérdőívet szkriptelve kitöltve. Mobilon (375px) DOM-méréssel megerősítve a pontos kért sorrendet, és hogy minden doboz felvette az asztali megjelenést (screenshot-tal is, világos és sötét módban). Asztalon (1440×900, 1200×800) megerősítve, hogy semmi nem változott az 1. fázis végi állapothoz képest — nincs regresszió. `npm run build` hibamentes, konzol-hiba nem jelentkezett.

## 2026.09.10. — Mobil fejléc-sáv javítás (széltől-szélig) és a nézet-váltó a bodychart lábánál mobilon is

Marci az előző kör mobil nézetét megnézve 2 pontosítást kért: a dobozok fejléce ugyanolyan legyen, mint asztalon (széltől-szélig érő elválasztó vonal, szürke tető) — és a testábra melletti nézet-váltó kerüljön a keret lábához, jobb oldalra (mobilon eddig a keret alatt, középen állt).

A fejléc-sáv hibáját méréssel találtam meg: egy régebbi, más app-oldalakra szánt mobil-kompakt szabály (`.app-main .card-fyb { padding: 1.25rem }`) magasabb CSS-specificitású volt, mint az Eredménylap saját `.eredmeny-card { padding: 0 }` szabálya — emiatt a doboz mobilon visszakapott egy keretet, ami a fejléc-sávot minden oldalon befelé tolta, nem ért ki a doboz széléig. A szelektor specificitásának emelésével javítva (nem a régi, más oldalakat is érintő szabály módosításával).

A nézet-váltó áthelyezéséhez egyszerűen eltávolítottam a mobil/asztali elrendezés-különbséget: a testábra és a kapcsoló mostantól minden képernyőméreten azonos, sor-irányú elrendezést kap (a korábbi, csak asztali `flex-direction: row` szabály lett az egyetlen, univerzális szabály).

**Tesztelve böngészőben:** a teljes kérdőívet szkriptelve kitöltve, mobilon (375px) DOM-méréssel megerősítve mindkét javítást (minden doboz fejléce a doboz szélééig ér; a testábra és a nézet-váltó alsó éle pontosan egyezik) — screenshot-tal is, világos és sötét módban. Asztalon (1440×900) megerősítve, hogy semmi nem változott — nincs regresszió. `npm run build` hibamentes, konzol-hiba nem jelentkezett.

## 2026.09.10. — Eredménylap 3. fázis indul: nyomtatható A/4 összegzés

A mobil nézet lezárult. Marci nyitott, feltáró kérdést tett fel: hogyan lehetne az Eredménylapot egy álló A4 lapra, nyomtatóbarát módon elhelyezni. Mivel ez nem egy pontosan körülírt utasítás volt, a nekiállás előtt egy rövid javaslatot fogalmaztam meg (dedikált `@media print` stílus a meglévő oldalon, nem külön route/komponens), amit Marci jóváhagyott, mielőtt elkezdtem az építést.

A megközelítés: böngésző-natív nyomtatás egy új "nyomtatás" gombbal, `@page` A4-méret + margó, és egy önálló `@media print` szabálykészlet — nem a képernyős asztali médialekérdezésre támaszkodva, mert a nyomtatás közben a "szélesség" nem garantáltan egyezik egyik képernyős töréspont szélességével sem. Felismertem, hogy az A4 nyomtatott oszlopszélesség gyakorlatilag megegyezik a már bevált, legszűkebb asztali eset méreteivel, így a kompakt dial-/jelvény-méretezést onnan, újratervezés nélkül vettem át — ez jelentősen csökkentette a kockázatot.

Három tervezési döntés: a nyomtatás mindig világos háttéren történik, függetlenül a képernyőn beállított témától (egy pár CSS-változó felülírásával, ami minden rá épülő szabályt automatikusan követ) — a mutatók jelentéssel bíró neon-színei viszont megmaradnak, mert nyomtatva is informatívak; az interaktív nézet-kapcsoló helyett egy statikus felirat mutatja a kiválasztott testábra-nézetet; és a testábra nyomtatáskor oszlop-elrendezésű (nem a képernyős sor-elrendezés, ami az interaktív kapcsolóhoz készült).

A böngésző natív nyomtatási előnézete egy OS-szintű felület, amit az automatizált böngésző-eszköz nem tud közvetlenül megnyitni vagy lefényképezni — ezt egy ideiglenes technikával kerültem meg: a print-szabályokat egy élő oldalba injektált, médialekérdezés nélküli `<style>`-taggel teszteltem egy A4-arányos nézetablakban, ami lehetővé tette a navigációt is a teszt alatt. Egy finomítást végeztem a mérés után: a testábra méretét megnöveltem, hogy jobban kitöltse a rendelkezésre álló lapot, még mindig bőséges tartalékkal.

**Tesztelve böngészőben:** a teljes kérdőívet szkriptelve kitöltve, éppen sötét módú munkamenetben — ez véletlenül tökéletes valós tesztje volt a "mindig világos nyomtatás" szabálynak. Az injektált print-stílussal screenshot-tal megerősítve, hogy mind a 6 doboz egyetlen, jól olvasható A4 oldalra fér, a mutatók színesek maradnak, a háttér mindenhol fehér. DOM-méréssel megerősítve, hogy a tartalom magassága jóval az A4 használható magasság alatt marad. A normál képernyős nézetben (mobil és asztali, világos és sötét módban) is megerősítve, hogy az új gomb és felirat nem okoz regressziót. `npm run build` hibamentes.

## 2026.09.10. — Eredménylap láthatóvá tétele a GYT fiókban, "állapotfelmérők" menüpont

A 3 fázisban felépült Eredménylap ezzel lezárult. Marci egy új, ehhez kapcsolódó funkciót kért: az ÜF-hez rendelt Eredménylap legyen látható a GYT fiókban is, egy új "állapotfelmérők" menüpont alatt — és a nyomtatás opció kizárólag a GYT fiókban maradjon, az ÜF sajátjából törölve.

Mivel a projektnek nincs backendje, a megoldás nem hozott létre új, ügyfél-specifikus adatréteget: az Eredménylap komponense továbbra is a közös, munkamenet-szintű állapotfelmérő-adatból olvassa az összes tartalmi mezőt (Tünet, mutatók, Mozgékonyság, Történet, Életmód, Célod) — ez a GYT-oldali megjelenítésnél is ugyanaz marad, hiszen ugyanaz a komponens fut mindkét helyen. Az egyetlen ténylegesen ügyfél-specifikus adat, a fejlécben látható név, egy új, opcionális propon keresztül érkezik a valódi (már meglévő) ügyfél-nyilvántartásból; ha nincs megadva, az ÜF saját oldala változatlanul a munkamenet-névre esik vissza. Egy második, szintén opcionális prop vezérli a nyomtatás-gomb megjelenítését — alapból kikapcsolva (ÜF), a GYT-oldali új nézet mindig bekapcsolva hívja.

Az új GYT-oldali belépési pontot a már bevált "válassz ügyfelet előbb" mintára építettem (ugyanaz, amit a videókiosztás oldal is használ): ha nincs kiválasztott ügyfél, egy magyarázó felirat és egy ügyfél-listához vezető gomb jelenik meg; egyébként a kiválasztott ügyfél valódi nevét a nyilvántartásból kikeresve adja tovább. A GYT nav-menü korábban zárolt "állapotfelmérő" helyőrzőjét feloldottam, többes számúra átneveztem, és a többi aktív menüpont mellé soroltam át.

**Tesztelve böngészőben:** `npm run build` hibamentes az összes érintett fájl módosítása után. A teljes kérdőívet szkriptelve kitöltve (a "beküldés"/"következő lap" gombok `aria-label`-alapú kiválasztásával, a mezőkitöltő segédfüggvényt egy `<textarea>`-ágazattal bővítve, mert 2 wizard-lépés textarea-t használ). Megerősítve, hogy az ÜF saját oldalán nincs nyomtatás-gomb és a munkamenet-név látszik változatlanul; a GYT új oldalán van nyomtatás-gomb és a valódi ügyfél-név látszik. Mobilon és sötét módban is megerősítve screenshot-tal, hogy a GYT-oldali nézet helyesen, regresszió nélkül jelenik meg. Konzol-hiba nem jelentkezett. `localStorage` törlése megerősítve.

## 2026.09.10. — Nyomtatási hibajavítás: a dial-párok kilógása a dobozból, kisebb lapmargó

Marci a nyomtatott A/4 összegzést megnézve hibát jelzett: a mutatók kilógnak a dobozból nyomtatáskor, kért egy kisebb lapmargót, és hogy a tartalom mindig maradjon a dobozon belül.

DOM-méréssel kiderítettem a valódi okot: a Tünet doboz Intenzitás/Időtartam dial-párja fix szélességű volt, középre igazítva — amikor a 2 műszer együttes szélessége szélesebb, mint a doboz ténylegesen rendelkezésre álló belső helye, a túlnyúló rész láthatóan kilóg a doboz szegélyén. Ez NEM csak nyomtatási hiba volt: méréssel megerősítve minden töréspontnál fennállt (mobilon a legnagyobb mértékben, nyomtatva a legkisebb mértékben) — a nyomtatott lap éles, nagyított részletei miatt tűnt fel Marcinak elsőként.

A javítás ugyanazt a már bevált technikát alkalmazza, amit az Életmód doboz alsó dial-párja korábban kapott: a 2 műszer fix szélesség helyett rugalmasan, egyenlő arányban osztozik a ténylegesen rendelkezésre álló helyen — ez fizikailag kizárja a túlnyúlást, függetlenül a doboz aktuális szélességétől. A szabályt a nyomtatási CSS-blokkban is külön meg kellett ismételni (mert az önálló marad, semmit nem örököl a képernyős szabályokból), és eközben kiderült, hogy az Életmód dial-párjának MÁR MEGLÉVŐ rugalmas szabálya is csendben felülíródott nyomtatáskor egy magasabb prioritású fix-szélesség szabály által — ez egy második, eddig észrevétlen nyomtatási hiba volt, amit ugyanez a javítás megoldott.

A lapmargót Marci kérésére 12mm-ről 8mm-re csökkentettem — ez önmagában nem oldotta volna meg a túllógást (az a dial-pár saját szélességéből fakadt), de több hasznos helyet hagy az oszlopoknak.

**Tesztelve böngészőben:** a teljes kérdőívet szkriptelve kitöltve, a Gerincterhelés kalkulátor csúszkáit is kitöltve, hogy mindkét érintett dial-pár valódi adattal jelenjen meg. DOM-méréssel megerősítve mindhárom töréspontnál (mobil, asztali két szélességben, és nyomtatva egy A4-arányos szimulációban), hogy mindkét dial-pár mostantól pontosan a doboz szegélyén belül marad. Screenshot-tal is megerősítve — nincs vizuális regresszió. `npm run build` hibamentes, konzol-hiba nem jelentkezett.

## 2026.09.11. — Állapotfelmérő kérdőív: új "Előzmények" mező, Tünet-cím pontosítás, rizikófaktorok összevonása

Marci jelezte, hogy strukturális változtatások jönnek a kérdőíven és az Eredménylapon is — ebben a körben csak a kérdőívvel foglalkoztunk, az Eredménylap egy következő körben jön.

Három kérést kaptunk: egy új, szabad szöveges "Előzmények" mezőt a Tünet lapra (kitöltő-szöveggel: "foglald össze vázlatpontokban, hogyan kezdődött"); a "Tünet: mit érzel?" címet "Tünet: mit érzel MOST?"-ra pontosítani; és a rizikófaktorok I/II 2 külön lapját 1 közös lappá összevonni, asztalon 2 hasábba rendezve, mobilon görgetve, ábécérendben.

Az első két kérés egyszerű szöveg-/mező-hozzáadás volt. A harmadik strukturális változás: a kérdőív lépésszáma 10-ről 9-re csökkent, mert a 2 külön rizikófaktor-lap 1 lappá vonódott össze. Az adatmodellben is összevontam a 2 külön tömböt 1 közösre — ez biztonságos volt, mert az Eredménylap és a fázis-1-limitáció-származtatás (magas vérnyomás) már eddig is egybefésülve, 1 listaként kezelte a 2 tömböt, tehát a különválasztásnak sosem volt önálló jelentése a kódban, csak a kérdőív 2-lapos felosztásában.

A 2 korábbi lista 1, ábécérendbe rendezett (`localeCompare('hu')`) listává egyesült. Az elrendezéshez CSS `column-count`-ot használtam, nem grid-et — a multicol elrendezés folyamatosan tölti ki az 1. oszlopot, majd folytatja a 2.-ban (mint egy szótár-oszlop), ami pontosan az "elemei ábécérendben kövessék egymást" kérést teljesíti; egy grid zegzugos (sor-elsőbbségi) sorrendet adott volna. Mobilon a lap már eddig is görgethető volt, a görgetés-kérés emiatt automatikusan teljesült, külön szabály nélkül.

**Tesztelve böngészőben:** a teljes kérdőívet szkriptelve kitöltve — megerősítve mindkét szöveg-változást, a 9-re csökkent lépésszámot (a haladás-sáv pontosan 100%-ot mutat a kalkulátor lapon), és a helyes lapsorrendet. Screenshot-tal megerősítve a rizikófaktorok lap 3 nézetét (mobil: 1 görgethető oszlop; 768px és 1200px: 2 hasáb, folyamatos ábécé-sorrenddel) — világos és sötét módban is. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.11. — Eredménylap: az "Előzmények" mező megjelenítése a Történet dobozban

Marci kérésére az előző körben a kérdőívhez felvett "Előzmények" mező most az Eredménylapon is megjelenik, a Történet dobozban, a "Mikor kezdődött?" alatt — a már meglévő `InfoRow` komponens újrafelhasználásával, új CSS nélkül (a hosszabb szabad szöveg tördelését a doboz már korábban garantálta). Ez az első lépés a Marci által jelzett kétfázisú munkamenetben — a nagyobb Eredménylap-elrendezési változtatások még hátravannak.

**Tesztelve böngészőben:** a teljes kérdőívet kitöltve, az Eredménylapot megnyitva megerősítettem, hogy az "Előzmények" sor a helyén, a válasz-szöveggel jelenik meg, asztali nézetben világos és sötét módban is, regresszió nélkül. `npm run build` hibamentes.

## 2026.09.11. — Hosszú Előzmények-válasz tesztelése, majd a "Mikor kezdődött?"/"Volt már korábban is?" feltételes elrejtése

Marci megkért, hogy teszteljem le: mi történik, ha valaki több soros választ ad az Előzmények mezőre, hogyan változik ettől az Eredménylap asztali elrendezése. Egy hosszú, kötőjeles vázlatpontos teszt-válasszal 2 problémát találtam: a sortörések elvesznek (a böngésző egybefolyó bekezdéssé alakítja a mezőt), és a Történet doboz magasság-növekedése — mivel a 3 oszlop mindig a legmagasabbhoz igazodik — a másik 2 oszlopban is nagy, üres réseket okozott, és az oldal a viewport fölé nőtt (görgetés jelent meg olyan nézetben is, ahol korábban sosem).

Marci egy megoldást javasolt: mivel a "Mikor kezdődött?" és "Volt már korábban is?" mezők tartalmilag átfednek egy részletes Előzmények-válasszal, hosszú válasz esetén el lehetne rejteni ezt a 2 mezőt, rövid válasz esetén viszont fontos, hogy látszódjanak. Miután egyeztettünk a tervről, kértem, hogy én számoljam ki és teszteljem le a karakterszám-küszöböt, amitől az elrejtés életbe lép.

A küszöböt böngészős méréssel kalibráltam, nem becsléssel: egy automatizált teszt-hurok különböző hosszúságú szövegekkel töltötte ki a mezőt, minden alkalommal megmérve a tényleges görgetés mértékét a projekt saját, korábbról ismert kalibrációs nézetablakaiban (992×800, 1200×800, 1440×900). A mérés megerősítette, hogy a "Mikor kezdődött?"+"Volt már korábban is?" 2 sor együttes magassága kb. 130px — ennyi hely szabadul fel elrejtésükkor. 150 karakteres küszöböt választottam: ennél a hossznál az elrejtés éppen akkor lép életbe, amikor nélküle a görgetés már jelentőssé válna — 1440×900-on ez a küszöb egészen 300 karakterig görgetés-mentes marad. A legszűkebb (992×800) nézetablakban a javulás jelentős, de nem tökéletes — ez a nézetablak korábban is ismert, elfogadott szűkösségével függ össze, nem új probléma.

**Tesztelve böngészőben:** az automatizált mérés-sorozat mindhárom nézetablakban lefutott az implementáció után is, megerősítve a számokat. Egy valósághű, kötőjeles vázlatpontos válasszal screenshot-tal is megerősítve 1440×900-on, világos és sötét módban: a 3 oszlop magassága egyforma, nincs üres rés, nincs görgetés. Rövid válasszal megerősítve, hogy a küszöb alatt változatlanul mindkét mező látszik. Mobilon is konzisztens a viselkedés. `npm run build` hibamentes.

Nyitva maradt, ebben a körben nem javított megfigyelés: a sortörések elvesztése továbbra is fennáll — ez egy külön, még el nem döntött kérdés, amit Marci még nem kért megoldani. (Később, ugyanaznap: Marci lezárta — nem kell a vázlatpontokat külön ábrázolni, a jelenlegi megjelenítés marad.)

## 2026.09.11. — Óra-megoszlás körsávdiagram popup a Gerincterhelés/Aktivitási szint mutatókhoz

Marci egy új interaktív funkciót kért: a Gerincterhelés vagy Aktivitási szint mutatóra kattintva nyíljon meg egy popup, ami körsávdiagramon (donut chart) mutatja, hogyan oszlik meg a napi 24 óra a kitöltött tevékenységek között, és egy szeletre kattintva jelenjen meg a %, a tevékenység neve, az időtartam, és 2 sáv, ami megmutatja, mennyivel járul hozzá az adott tevékenység a gerincterheléshez és az aktivitási szinthez. Mivel a kérésben volt 2 érdemi tervezési kérdés (a szeletek bontása: egyedi tevékenységenként vagy 5 fő kategóriába összevonva; és a hozzájárulás-sávok skálázása), előre rákérdeztem, mielőtt nekiálltam — Marci mindkét esetben az ajánlott opciót választotta (egyedi tevékenységek, illetve a fő mutatók -20..20/0..25 tartományával megegyező skálázás).

A megvalósítás nem nyúlt a kalkulátor eredeti számítási logikájához (Marci korábbi, kifejezett kérése szerint ez érinthetetlen) — csak egy már meglévő bejáráshoz (ami eddig is összegezte az óránkénti gerincterhelés/aktivitás-hozzájárulást) adtam hozzá egy új, exportált adatsort: minden kitöltött tevékenység saját hozzájárulása, amit a kalkulátor eredmény-objektuma most már visszaad.

A körsávdiagramot egy egyszerű SVG-technikával építettem (több egymásra rakott kör, mindegyik a saját arányos ívhosszával és elforgatásával) — ez egyszerűbb, mint a kézzel számolt ív-útvonalak, és minden szelet önmagában kattintható DOM-elem. A szín-hozzárendelés futásidejű, HSL-forgatással, hogy bármennyi kitöltött tevékenységhez garantáltan annyi, jól megkülönböztethető szín tartozzon. A hozzájárulás-sávok ugyanazzal a képlettel helyesen kezelik mind a szimmetrikus (gerincterhelés), mind a nullától induló (aktivitási szint) tartományt.

**Tesztelve böngészőben:** a teljes kérdőívet kitöltve, a kalkulátor "Példa nap" gombjával (9 különböző tevékenység, jó tesztadat). DOM-méréssel pontosan megerősítve az SVG-geometriát és a részlet-panel minden adatát — kézzel visszaszámolva egyezett a kalkulátor saját szorzóival. A szeletre és a jelmagyarázatra kattintás is működik, a bezárás mind a gombbal, mind a háttérre kattintva. Mobilon és sötét módban a számított CSS-értékekkel ellenőrizve (a böngésző-panel ebben a körben nem tudott képernyőképet készíteni egy host-oldali ablakállapot-hiba miatt, ami nem az alkalmazás hibája). Konzol-hiba nem jelentkezett, build és típusellenőrzés hibamentes.

## 2026.09.11. — Óra-megoszlás popup átdolgozása: gyűrű+jelmagyarázat egymás mellett, kihúzott+derengő kiválasztás

Marci egy mintaképet küldött (egy energiamix-donut widget screenshotja) az előbb elkészült popup helyett kért elrendezésről. Átvettem a mintakép 3 fő mintázatát: a gyűrű és a jelmagyarázat egymás mellett (nem egymás alatt, kis dobozban); a kiválasztott szelet kihúzva+derengéssel emelkedik ki a gyűrűből (nem vastagabb vonallal, ahogy korábban); és a gyűrű közepén a kiválasztott tétel nagy százaléka+óraszáma jelenik meg, a jelmagyarázat megfelelő sora pedig háttér-kiemelést kap.

A kihúzás irányát a szelet saját középszögéből számoltam, a gyűrű forgatás ELŐTTI (helyi) koordinátarendszerében — a szülő elforgatása ezt automatikusan a helyes végső irányba viszi tovább. A korábbi külön szöveges "részlet-fejléc" (név+%+óra) megszűnt, mert ugyanez az infó most a gyűrű közepén és a kiemelt jelmagyarázat-sorban is látszik — a gyűrű közepéből szándékosan kimaradt a tevékenység neve, mert a valós (gyakran hosszú) nevek nem férnének el a kis kör belsejében, a jelmagyarázat mellette viszont egyértelműen mutatja.

**Tesztelve böngészőben:** a teljes kérdőívet kitöltve, ezúttal sikerült screenshot-ot is készíteni (az előző körben jelentkezett host-oldali hiba megszűnt). Megerősítve, hogy a gyűrű és a lista egymás mellett jelenik meg, a kiválasztás kihúzva+derengve emelkedik ki, és követi az új kiválasztást másik szeletre kattintva is. Mobilon oszlop-elrendezésre vált (gyűrű fent, lista alatta). Sötét módban is jól látszik a derengés, nincs kontraszt-probléma. Konzol-hiba nem jelentkezett.

## 2026.09.11. — Óra-megoszlás popup: a jelmagyarázat-lista belső görgetésének megszüntetése

Marci: "nem akarok görgetést a popupon belül." A jelmagyarázat-lista korábban egy fix magasságú, önállóan görgethető kis dobozban jelent meg, ami több kitöltött tevékenységnél (pl. 9-nél) ténylegesen látható görgetősávot mutatott. Eltávolítottam ezt a korlátot, a lista a természetes magasságára nő.

Hogy ez ne okozzon görgetést a TELJES popupon (a projektszintű, minden popupra érvényes biztonsági háló szintjén) sem a legszűkebb mobil méreten, szorosabbra vettem a lista-sorok és a popup belső réseit, és a gyűrűt mobilon kisebbre.

**Tesztelve böngészőben:** a 9-tételes "Példa nap" tesztadattal DOM-méréssel megerősítve, hogy sem a lista, sem a teljes popup nem görget 700×900px-en és 375×812px-en (mobil) sem. Screenshot-tal is megerősítve mindkét méretben. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.11. — A popup-háttér elsötétítése sötét módban

Marci: "A popup mögött sötétüljön el jobban a háttér sötét módban." Kiderült, hogy a projektszintű popup-háttér navy színű volt — világos módban ez jól elsötétít egy világos oldalt, de sötét módban a lap saját háttere is ugyanez a navy szín, ezért a "sötétítés" alig látszott.

Egy sötét-mód-specifikus felülírással a háttér sötét módban tisztán feketére, magasabb átlátszatlanságra váltott — ez független a lap saját színétől, ezért valódi kontrasztot ad. Világos módban a viselkedés változatlan. Mivel ez a projekt megosztott popup-háttér osztályát módosítja, minden popupra egységesen érvényes, nem csak az óra-megoszlás popupra.

**Tesztelve böngészőben:** megerősítve, hogy sötét módban a háttér jelentősen sötétebb lett, világos módban nem változott. Screenshot-tal is megerősítve — a popup most láthatóan élesen elválik a háttértől. Konzol-hiba nem jelentkezett, `npm run build` hibamentes.

## 2026.09.15. — Óra-megoszlás popup: a jelmagyarázat-lista törlése, csak a gyűrű + 1 kiválasztott felirat marad

Miután Marci egy külön git worktree-ben megnézte a projekt "1. fázis" (teljes UI-terv) régi mérföldkő-állapotát, visszatért az óra-megoszlás popuphoz: a lista nem kell, csak a kördiagram — egy szeletre kattintva alatta csak annak az egy tevékenységnek a neve és a 2 hatás-sávja látszódjon.

A korábban bevezetett gyűrű+lista egymás melletti elrendezés lista-fele teljesen megszűnt, a gyűrű ismét önmagában, középen áll, a popup is visszaszűkült. A tevékenység neve — mivel a lista volt az egyetlen hely, ahol eddig megjelent — most a 2 hatás-sáv fölött, önálló feliratként jelenik meg, kizárólag a kiválasztott tevékenységre. A kiválasztás mostantól kizárólag a gyűrű szeleteire kattintva történik.

**Tesztelve böngészőben:** a teljes kérdőívet kitöltve (Példa nap gomb), megerősítve, hogy a lista ténylegesen eltűnt. Screenshot-tal megerősítve desktopon, mobilon és sötét módban is — a kiválasztás gyűrű-szeletre kattintva helyesen frissül, a név+sávok minden esetben pontosan egyeznek a kalkulátor saját számításával. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.15. — Az Aktivitási szint hozzájárulás-sáv újraszínezése: telítettség-skála a mindig-zöld logika helyett

Marci megkérdezte, hogyan lehetne jobban ábrázolni az inaktivitást, mert az Aktivitási szint hatás-sáv mindig zöldet mutatott. Az ok: a kalkulátorban egyetlen tevékenységnek sincs negatív aktivitás-szorzója, ezért a korábbi "pozitív érték = zöld, negatív = piros" logika ennél a sávnál matematikailag sosem tudott pirosat adni — a szín nem hordozott valódi információt. 3 javaslatot adtam (telítettség-skála; átlaghoz viszonyított relatív szín; diszkrét kategória-jelvény), Marci a telítettség-skálát választotta.

A sáv mostantól egy új "mód" paramétert kapott: a Gerincterhelés-sáv változatlanul piros/zöld marad (ott a szorzó valóban lehet negatív), az Aktivitási szint-sáv viszont egyetlen semleges színt kapott, aminek az átlátszatlansága a hozzájárulás mértékével nő — egy passzív tevékenység halvány, egy intenzív teli színű sávot ad.

**Tesztelve böngészőben:** két eltérő intenzitású tevékenységre kattintva megerősítve, hogy a szín és az átlátszatlanság helyesen számolódik, és a két sáv vizuálisan egyértelműen megkülönböztethető lett világos és sötét módban is. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.15. — A "0 pont" hozzájárulás-érték pirossal

Marci pontosított az előző kör eredményén: a pontosan 0 hozzájárulás-érték pirossal jelenjen meg, mindegy melyik sávról van szó — egyértelmű jelzésként, hogy az adott tevékenység semmit nem tesz hozzá az adott mutatóhoz. A szabályt magához a számhoz kötöttem, nem a sáv típusához, hogy általánosan is helyesen működjön.

**Tesztelve böngészőben:** megerősítve, hogy egy 0 hozzájárulású tevékenységnél a szám pirossal jelenik meg, egy nem-nulla tevékenységnél változatlanul a saját (türkiz vagy zöld) színével. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.15. — Állapotfelmérő: folytonos fájdalom-színskála, azonnali bodychart-rajzolás, toll-ikon, lapváltáskori görgetés-visszaállítás

Marci visszatért a kérdőívhez, 4 finomítást kérve egyszerre: a fájdalom-intenzitás csúszka színe folyamatosan váltson zöldből sárgán-narancson-piroson át sötétvörösbe, és a szám is ugyanezt a színt vegye fel; a testábránál rögtön lehessen rajzolni (ne kelljen előbb a "+" gombot és egy popupot használni); az alapértelmezett rajzolás-méret "kicsi" legyen; a "+" ikon cserélődjön tollas ikonra; és minden lap felülről induljon, még akkor is, ha az előző lapon lejjebb görgettem.

A csúszkához egy közös színfüggvényt írtam, ami 5 rögzített színpont (zöld/sárga/narancs/piros/sötétvörös) között folytonosan interpolál — a csúszka és a szám ugyanabból a függvényből számolja a színét, így garantáltan egyeznek. A testábránál a korábbi "felfegyverzett" állapot (ami csak a popup gombja után vált igazzá) megszűnt, a felület mindig kész a rajzolásra; a "+" gomb új célja a méret-választás, új tollas ikonnal. Az alapértelmezett méret "kicsi"-re változott. A lapváltáskori görgetés-visszaállításhoz egy referenciát vettem fel a lap-tartalom konténerére, és minden lépés-váltáskor explicit nullázom a görgetést — a konténer maga ugyanis nem cserélődik lapváltáskor, ezért korábban megőrizte az előző lap görgetési pozícióját.

**Tesztelve böngészőben:** a csúszkát több értékre állítva megerősítettem, hogy a szín pontosan interpolál és a szám mindig egyezik a csúszkával, világos és sötét módban is. A testábrán az első próbálkozásra sikerült jelölést felvenni popup nélkül, az alapértelmezett méret "kicsi". A görgetés-visszaállítást egy rövid nézetablakban egy ténylegesen görgetett lapról tovább lépve ellenőriztem — a következő lap mindig felülről indul. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.15. — A "jelöld be" gomb ikonja: saját rajzolt toll helyett a meglévő ikon_munkafuzet.svg

Marci nem tartotta megfelelőnek az előző körben felvett, egyedileg rajzolt toll-ikont, és kérte, hogy a projekt már meglévő munkafüzet-ikonját használjam helyette. Az egyedi ikonfájlt, mivel máshol nem hivatkozott rá semmi, töröltem.

**Tesztelve böngészőben:** megerősítettem, hogy a gomb az új ikont mutatja. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.15. — "Jelöld be" ikon vissza az eredeti "+"-ra, piros derengés a fájdalomskála 9-10-es értékeinél

Marci 2 dolgot kért: a "jelöld be" gomb ikonja térjen vissza az eredeti "+" ikonra (sem a saját rajzolt toll, sem a munkafüzet-ikon nem volt megfelelő); és a fájdalom-intenzitás skála 9-es, 10-es értékei túl sötétek, ezért jelenjen meg egy piros derengés a csík körül — 10-nél nagyobb, mint 9-nél.

A derengést nem a sötét szín cseréjével oldottam meg, hanem egy külön, mindig ugyanolyan élénk piros glow-effektussal, ami 9-nél kisebb, 10-nél nagyobb. Az egyedi toll-ikon fájlt, mivel véglegesen feleslegessé vált, töröltem.

**Tesztelve böngészőben:** izolált, lépésenként ellenőrzött teszttel (a gyors, kötegelt JS-végrehajtás ebben a körben megbízhatatlannak bizonyult, a teszt-automatizálás saját hibája, nem a komponensé) megerősítettem, hogy 8-nál nincs derengés, 9-nél és 10-nél a várt méretű/erősségű piros derengés jelenik meg, és az ikon visszaállt "+"-ra. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.15. — Fájdalomskála: külön, élénkebb színpár sötét módra a 9-10-es tartománynál

Marci az előző kör derengése ellenére is elégedetlen maradt: sötét módban a 9-es, 10-es érték még mindig nem elég kontrasztos, kért egy élénkebb, kontrasztosabb színt. A valódi ok: maga a sáv színe (nem csak a derengés) egy világos módra tervezett, alacsony fényerejű sötétvörösre épült, ami a lap sötét (navy) hátterén alig üt el.

A megoldáshoz két külön színpont-készletet vezettem be — a zöld/sárga/narancs rész változatlan maradt, de a piros/sötétvörös végpontok sötét módban jóval magasabb fényerejű, élénk piros/magenta-vörös tónusra váltottak. Mivel a projektben a téma-váltás nem React state-ből, hanem csak egy HTML attribútumból jön, egy megfigyelőt (MutationObserver) vettem fel, hogy a szín élő témaváltáskor is azonnal frissüljön, nem csak új lapbetöltéskor. A derengés színe is követi ugyanezt a logikát.

**Tesztelve böngészőben:** sötét módban 10-es értéknél megerősítettem, hogy a sáv, a szám és a derengés is ugyanazt az új, élénk színt veszi fel. Élő témaváltással (újratöltés nélkül) megerősítettem, hogy világos módban azonnal visszaáll a korábbi megjelenés. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.15. — Óra-megoszlás popup: a kiválasztott tevékenység címe a saját gyűrű-szeletével azonos színű

Marci kérte, hogy a popupban a kiválasztott tevékenység címe mindig ugyanolyan színű legyen, mint a kördiagramon a hozzá tartozó szelet. Eddig a cím a lap alap szövegszínét viselte, függetlenül a szelet színétől.

A megoldás: a gyűrű-szeletek és a cím színét ugyanabból az 1 függvényből, ugyanazokkal a bemenetekkel számolom — ehhez a kiválasztott tevékenység indexét is meg kellett őrizni (nem csak magát az objektumot), hogy a cím is ugyanúgy tudja kiszámolni a saját színét, mint a gyűrű.

**Tesztelve böngészőben:** 2 különböző tevékenységre kattintva megerősítettem, hogy a cím színe pontosan egyezik a hozzá tartozó gyűrű-szelet színével, világos és sötét módban is. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.16. — Állapotfelmérő: alapértelmezett magasság 175 cm, alapértelmezett súly 80 kg

Marci jelezte, hogy a magasság-legördülő 140 cm-t mutat alapértelmezettként 175 helyett, a súly pedig hasonlóan a lista elejét mutatta. Az ok: a mezők alapértelmezett értéke üres string volt, ami a letiltott "válassz" placeholder opcióhoz tartozott — mivel ez nem jelölhető ki ténylegesen, a böngésző a lista első engedélyezett elemére esett vissza. A mezők alapértelmezett értékét valódi, létező opcióra (175 cm, 80 kg) változtattam.

**Tesztelve böngészőben:** megerősítettem, hogy mindkét legördülő a helyes értéket mutatja a kérdőív 2. lapján. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.16. — Óra-megoszlás popup átrendezése: a cím a fejlécbe költözik, a gyűrű közepén egyszerűbb idő-felirat

Marci 3 összefüggő módosítást kért a popupon: a statikus "napi 24 óra megoszlása" fejléc-szöveg törlődjön, helyette a kiválasztott tevékenység neve (a saját, színes formázásával) álljon ott; a gyűrű közepén a korábbi 2 soros (százalék + óraszám) kijelzés helyett egyetlen, egyszerűbb "napi X óra" felirat jelenjen meg; és a tevékenység neve a gyűrű alól töröljön, mert a fejlécben már úgyis ott van.

**Tesztelve böngészőben:** 2 különböző tevékenységre kattintva megerősítettem, hogy a fejléc a tevékenység nevét mutatja a megfelelő színben, a gyűrű közepén egyetlen sorban jelenik meg az óraszám, és a gyűrű alatt közvetlenül a 2 hatás-sáv következik, cím nélkül. Világos és sötét módban is ellenőrizve, nincs regresszió. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.16. — Óra-megoszlás popup: a %-os érték visszakerül a gyűrű közepébe, biztonságos méretezéssel

Marci pontosított: a százalékos érték maradjon bent a gyűrű közepén a "napi X óra" felirat mellett, de úgy, hogy egyik se lógjon rá a körcikkekre. Visszaraktam a százalékot, valamivel kisebb méretben, mint az eredeti (a korábbi 30px helyett 26px), biztonsági tartalékkal a gyűrű belső lyukának méretéhez képest.

**Tesztelve böngészőben:** mind a 9 tesztadat-tevékenységet sorra kiválasztva, a szöveg tényleges renderelt szélességét lemérve megerősítettem, hogy a legszélesebb előforduló szöveg is jócskán a lyuk átmérője alatt marad. Világos, sötét és mobil nézetben is ellenőrizve, nincs átlógás. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.16. — Állapotfelmérés beküldése után azonnali navigáció, minden kitöltés külön, böngészhető előzmény-bejegyzésként

Marci jelezte: a beküldés után nem navigál az oldal az Eredményeim lapra, és egy újabb kitöltés felülírná a jelenlegi eredményt ahelyett, hogy újat hozna létre. Mivel ez jelentősebb szerkezeti kérdéseket vetett fel, 2 pontosító kérdést tettem fel: legyen-e az előzmény böngészhető lista, vagy csak a legújabb látsszon? Marci a böngészhető listát választotta. Kell-e egy új, dedikált "új kitöltés" gomb, vagy elég a meglévő oldalsáv-menüpont? Marci szerint elég a meglévő menüpont.

Az `Allapotfelmero.tsx` beküldés-kezelője mostantól a végleges mentés után azonnal a `/eredmenyeim` lapra navigál. A Context egy új, "legújabb elöl" tömböt kapott minden korábban beküldött kitöltés pillanatképével — a beküldés a piszkozatot ebbe a tömbbe másolja, majd a piszkozatot alaphelyzetbe állítja, hogy egy új kitöltés valóban tiszta lapról induljon. Az Eredménylapon egy új választó-komponens jelent meg (ott, ahol eddig a dátum állt): 1 bejegyzésnél változatlanul egyszerű szöveg, 2+ bejegyzésnél egy legördülő, amivel a teljes lap tartalma a kiválasztott archív bejegyzésre vált.

A böngészős tesztelés során egy valós hibát fedeztem fel: az első implementáció egy setState-hívást egy másik setState frissítő függvényébe ágyazott, amit React fejlesztői módban (StrictMode) kétszer hív meg tisztaság-ellenőrzésként — emiatt egyetlen beküldés két bejegyzést hozott létre. Javítottam: egy ref tartja a legfrissebb piszkozatot, a 2 setState-hívás egymástól függetlenül, nem egymásba ágyazva fut le.

**Tesztelve böngészőben:** megerősítettem, hogy 1 beküldés pontosan 1 bejegyzést hoz létre (a hiba javítása után), majd egy második, eltérő adatokkal kitöltött beküldés után a választóban pontosan 2 opció jelenik meg, alapból a legújabb kiválasztva, és mindkét irányban helyesen vált a lap tartalma. Ugyanezt mobil nézetben, sötét módban és a nyomtatási DOM-szerkezetre is ellenőriztem. A GYT-oldali nézetet is átnéztem, nem érintette a változás. Melléktermékként egy munkamenet közbeni Vite-gyorsítótár-törlésből eredő, valódi `useRef is not defined` összeomlást is találtam és elhárítottam (2 eltérő react-dom verzió töltődött be egyszerre) — a szerver teljes újraindítása és egy friss böngésző-lap megoldotta, ez nem alkalmazáskód-hiba volt. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.16. — GYT-oldali eredménylap: a kitöltés dátuma és a nyomtatás gomb azonos magasságban

Marci jelezte: a GYT fiókban az eredménylap fejlécében a kitöltés dátuma és a nyomtatás gomb nincs azonos magasságban. Az ok: a dátum a névvel közös dobozban van, felülre igazítva, a gomb viszont a fejléc-sor MÁSIK eleme, ami alapból a teljes (kétsoros név-blokk magasságú) sorhoz igazítja középre — emiatt lejjebb csúszott. A gombot (kizárólag asztali nézetben, hogy a mobil elrendezést ne érintse) a sor tetejéhez igazítottam, ugyanahhoz a referenciaponthoz, amit a dátum-sor már eddig is használt.

**Tesztelve böngészőben:** DOM-méréssel megerősítettem, hogy a javítás után a dátum és a gomb teteje pontosan egybeesik (korábban 12px eltérés volt). Világos és sötét módban screenshot-tal is megerősítve, mobil nézetben ellenőrizve, hogy nincs regresszió (a gomb ott változatlanul a név mellett középre igazítva jelenik meg). Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.16. — 2. fázis lezárása: alapos utóvizsgálat, hibajavítás és takarítás

Marci lezártnak tekintette a 2. fázist (állapotfelmérő), és kért egy alapos átvizsgálást: maradtak-e nem rögzített viszonyok, felesleges elemek, hibák. Átnéztem a teljes kérdőívet, a Contextet, az eredménylapot, a GYT-oldali nézetet, a gerincterhelés kalkulátort, a segédfüggvényeket, a teljes CSS-t, minden hivatkozott ikon/kép fájlt, és kerestem elhagyott debug-kódot/TODO-kat.

Egy valós, érdemi hibát találtam: a gerincterhelés kalkulátor a 9. lapon kívül sosem renderelődik, és minden állapotát nyers DOM-on tartja React state nélkül — emiatt, ha a kitöltő "előző"-vel elhagyta a kalkulátort (miután kitöltötte mind a 24 órát), majd "következő"-vel visszatért, a komponens újra mountolódott, és minden csúszka nullázódott, a 24 órát elölről kellett volna kitölteni. Javítottam: a komponens egy új `initialValues` propot kap, amivel a korábban már kiszámolt eredményből (amit amúgy is eltárol a Context) vissza tudja állítani a csúszkákat mountoláskor. Külön figyeltem arra, hogy ez az új prop ne törje meg a komponens meglévő `React.memo`-védelmét (ami egy korábbi hibát előz meg: ha a szülő minden csúszka-mozdulatkor újrarenderelne, a kalkulátor DOM-ja nullázódna) — a propot a lépésszámhoz kötöttem, nem a folyamatosan változó adatokhoz.

Emellett találtam és töröltem egy árva, sehol nem hivatkozott CSS-szabályt (`.eredmeny-dial-row`, egy korábbi elrendezés maradéka). Minden mást átvizsgáltam és rendben találtam — beleértve egy szándékosan még be nem kötött, jövőbeli fázisra előkészített modult (`deriveLimitations`), ami nem hiba, hanem Marci korábbi döntése szerint később kerül majd bekötésre.

**Tesztelve böngészőben:** a kalkulátor-hibát előbb reprodukáltam (24 óra → "előző" → "következő" → 0 óra), majd a javítás után megerősítettem, hogy a teljes kitöltés (össz-óraszám ÉS a részletes gerincterhelés/aktivitás pontszámok is) helyesen visszaáll. Ellenőriztem, hogy a további szerkesztés (egy csúszka utólagos módosítása) és egy teljesen új, üres kitöltés is helyesen működik továbbra is — nincs regresszió. Egy teljes, végponttól-végpontig menő tesztet is lefuttattam (kitöltés → beküldés → eredménylap). Konzol-hiba nem jelentkezett, build és típusellenőrzés hibamentes.

## 2026.09.16. — 1. fázis újranyitása: Calendly-válaszok a sales hívásoknál, "új" jelzés, "Pozitív elbírálás" email

Marci visszatért az 1. fázishoz: "amikor érkezik egy foglalás a Calendlytől, akkor a Calendly-ben megadott válaszokat látnunk kell az időpontra kattintva. Új sales foglalásokat ugyanúgy jelöljük, mint a gyt fiók új ügyfél-jelzését. A kiküldendő emailek között legyen olyan lehetőség is, hogy 'Pozitív elbírálás' — ezt lekattintva tűnik el a lime 'új' jelző az üf neve mellől." Mielőtt hozzákezdtem, 3 tisztázó kérdést tettem fel (mind az ajánlott, alapértelmezett választ kapta): a "Pozitív elbírálás" egy harmadik, szerkeszthető email-sablon legyen (a 2 elutasító sablon mellé, egy közös "email küldése" szekcióban mindhárom egyszerre látszik, nem a törlés gomb mögé rejtve); a Calendly-válaszok a MEGLÉVŐ hívás-részletek popupban jelenjenek meg (nem külön popupban); a demó Calendly-kérdéseket magam válasszam ki.

Minden sales-hívás (`SalesCall`) kapott egy `answers` (Calendly kérdés-válasz párok) és egy `isNew` mezőt. A hívás-részletek popup (korábban: piros/sárga/zöld gomb — törlés/nem jött/rendben) átalakult: a korábbi, trash-ikon MÖGÉ rejtett elutasító-sablon-választás megszűnt, helyette egy mindig látható "email küldése" szekció mutatja mind a 3 lehetőséget (1 zöld "Pozitív elbírálás" + 2 piros elutasító) egyszerre — az elutasítók megtartották a saját (könnyű) megerősítő lépésüket, mert törlő műveletek, a pozitív viszont azonnal hat, mert nem az. A "Pozitív elbírálás" saját, szerkeszthető sablonja az Üzenetek oldalon egy külön, lime szegélyű kártyában szerkeszthető, a 2 elutasító sablontól elválasztva. Az időpontra (nem csak a fogaskerékre) kattintva is megnyílik a popup. A "hívásaim" lista az új jelzést a GYT "ügyfeleim" oldalával TELJESEN AZONOS módon mutatja: lime "új" pötty a név mellett, ÉS ugyanaz a szám-jelvény az oldalsáv menüpontján — ehhez a sales adatokat tartó Context-et (korábban csak a /sales/* útvonalak alatt élt) a többi állapot-providerrel egy szintre kellett emelni, mert a menüsáv a route-oknál egy szinttel FELJEBB renderelődik.

**Tesztelve böngészőben:** a hívás-részletek popup megnyitva megerősítettem, hogy a 3 Calendly-kérdés/válasz helyesen megjelenik. "Pozitív elbírálás" gombra kattintva a lime "új" jelvény eltűnt a hívás mellől, ÉS az oldalsáv-pötty száma 2-ről 1-re csökkent. Egy elutasító sablonra kattintva a megfelelő nevű megerősítő kérdés jelent meg, "mégse"-vel helyesen visszalépett. Ugyanezt a teljes láncot (naptár-nézetben egy foglalt sávra kattintva → előnézet → fogaskerék → részletek) is ellenőriztem. Mobil nézetben (375×812) a badge és az időpont-gomb is helyesen működött. Világos és sötét módban is megerősítve screenshot-tal az Üzenetek oldal új kártyáját. A GYT saját "ügyfeleim" jelzése (a Context-hierarchia átalakítása után) változatlanul helyesen működik. Konzol-hiba nem jelentkezett (egy közbenső, hamis riasztást — a fejlesztői szerver korábban már dokumentált, munkamenet közbeni instabilitása — egy tiszta újraindítás után nem lehetett reprodukálni). Build és típusellenőrzés hibamentes.

## 2026.09.16. — "Pozitív elbírálás" email: pontos tárgy+szöveg, dátum/idő-jelölőkkel

Marci megadta az előző körben létrehozott "Pozitív elbírálás" email pontos tárgyát és szövegét. A sablon-típus kapott egy új, opcionális tárgy mezőt (a 2 elutasító sablonnál nincs rá szükség), és 3 új jelölőt a meglévő {Név} mellé: {Hónap}/{Nap}/{Időpont} — ezek a hívás saját, már lefoglalt Calendly-időpontjából töltődnek ki, mert a levél "45 perces konzultációja" maga ez az időpont. Mivel a dátum/idő hívásonként eltér, a "Pozitív elbírálás" gomb mostantól — az elutasító sablonokhoz hasonlóan — egy megerősítő lépést nyit, ami a tényleges, behelyettesített tárgyat és szöveget mutatja küldés előtt.

**Tesztelve böngészőben:** "Pozitív elbírálás"-ra kattintva megerősítettem, hogy mind a 4 jelölő helyesen cserélődik (egy demó-hívásnál: "Pozitív elbírálás: hívni foglak szeptember 16-n!", "...hívni foglak a lefoglalt időpontban. szeptember 16 09:00 -kor..."). "Igen, küldés" a korábbi módon lezárta a folyamatot (jelvény eltűnt), "mégse" küldés nélkül visszalépett. Az Üzenetek oldal új tárgy-mezője helyes kezdőértéket mutat. Konzol-hiba nem jelentkezett, build és típusellenőrzés hibamentes.

## 2026.09.16. — lemondás-sablonok rövid elnevezése a gombon

Marci kérésére a 2 elutasító email-sablon gombjának felirata (a hívás-részletek popup "email küldése" szekciójában) "lemondás1"/"lemondás2"-re rövidült a korábbi, hosszabb elnevezés helyett. Az Üzenetek oldalon továbbra is szabadon átírható.

**Tesztelve böngészőben:** megerősítettem, hogy a 2 gomb pontosan ezt a 2 rövid feliratot mutatja. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.17. — a hívás-részletek popup asztali nézetben szélesebb, fekvő elrendezésű

Marci kérésére a hívás-részletek popup asztali nézetben (992px-től) szélesebb (44rem) és 2 oszlopos lett: bal oldalt az alapadatok és a Calendly-válaszok, jobb oldalt a kimenet-gombok és az email küldése szekció. A megosztott, minden popupra érvényes alap-osztályt nem módosítottam — egy önálló, csak ehhez a popuphoz tartozó osztályt vezettem be, hogy más popupok ne változzanak. Mobilon/táblagépen a korábbi, 1 oszlopos elrendezés maradt.

**Tesztelve böngészőben:** asztali nézetben (1200px, világos és sötét módban is) screenshot-tal megerősítettem a 2 oszlopos elrendezést. Mobil nézetben (375×812) megerősítettem, hogy nincs változás. A teljes megnyitási lánc (fogaskerék, időpontra kattintás, naptár-nézet) mindegyike helyesen nyitja meg a szélesített popupot. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.17. — "Pozitív elbírálás": landscape megerősítő popup, letiltott gomb küldés után, lime számláló ellenőrzése

Marci 3 kérést fogalmazott meg: a "Pozitív elbírálás" gombra kattintva megnyíló megerősítő popup is legyen landscape; küldés után a gomb ne legyen kattintható, "visszaigazolás kiküldve" felirattal; és ha nincs több nyitott (el nem bírált, nem lemondott) hívás, tűnjön el a lime számláló a "hívásaim" mellől.

A megerősítő popup megkapta a korábban bevezetett szélesített osztályt. A hívásokhoz új, `isNew`-tól külön `positiveSent` mező került — azért külön, mert egy már korábban hozzárendelt hívás (a demó Szűcs Viktória rekordja) is számíthat "elbíráltnak", anélkül hogy valaha `isNew` lett volna. A gomb ez alapján tiltódik le és vált feliratot. Mivel a küldés után a popupnak nyitva kell maradnia (hogy a gomb megváltozott állapota látszódjon), a megjelenített hívást mostantól mindig frissen, az aktuális listából olvassuk ki — a korábbi megoldás egy befagyott pillanatképet tárolt volna, ami nem tükrözte volna az új állapotot. A lime számláló eltűnése valójában már korábban is helyesen működött (a törölt hívások eleve kikerülnek a listából) — ez a kör csak megerősítette böngészős teszttel, hogy az új mező bevezetése után is.

**Tesztelve böngészőben:** megerősítettem, hogy a megerősítő popup szélesebb. Küldés után a popup nyitva maradt, a gomb letiltva, felirata megváltozott, és az oldalsáv-pötty élőben csökkent, majd egy második hívás elbírálása után teljesen eltűnt. A már eleve elbíráltként induló demó-rekordnál a gomb első megnyitásra is helyesen letiltva jelent meg, mobil nézetben is. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.17. — hiba: a "hívásaim" lime pöttye nem csökkent a "hozzárendelések" oldalon keresztüli hozzárendelésnél

Marci jelezte, hogy a "hívásaim" melletti lime pötty nem tűnik el, ha már nincs új hívás. Újra leteszteltem az előző körben már ellenőrzött utat (a hívás-részletek popup gombjai) — az továbbra is helyesen működött. A gyökér-ok egy másik, eddig nem tesztelt úton bukkant elő: a "hozzárendelések" oldal "adatok importálása" funkciója — ami az oldal saját tájékoztatása szerint is a fő, dokumentált módja a hívás ügyféllé alakításának — frissítette a hívás állapotát, de nem törölte az "új" jelzőt. Ha valaki egy friss hívást sosem nyitott meg a "Pozitív elbírálás" gombbal, hanem egyenesen hozzárendelte egy GYT-hez, a hívás örökre "új" maradt volna, a pötty sosem csökkent volna.

**Tesztelve böngészőben:** friss munkamenetben a "hozzárendelések" oldalon importálva és hozzárendelve egy "új" jelzős hívást, megerősítettem, hogy a "hívásaim" pötty azonnal helyesen csökkent. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.17. — a valódi ok: egy demó-hívás öt nappal későbbre volt ütemezve, ezért sosem látszott a "mai hívások" listában

Marci jelezte, hogy a lime pötty akkor is "1"-en ragad, ha már mindenkinek kiküldte a pozitív elbírálást. Újra végigjártam az előző körben javított utakat — mindkettő helyesen működött. Izoláltan tesztelve kiderült: pontosan "1" marad, ha valaki csak a "mai hívások" listán elérhető hívásokat bírálja el. A gyökér-ok nem logikai hiba volt, hanem egy könnyen észrevétlen demó-adat: az egyik "új" jelzős demó-hívás öt nappal a mai nap után volt ütemezve, ezért sosem jelent meg a fő, "mai hívások" nézetben — csak a naptárban, több hetet előre lapozva volt megtalálható. Áthelyeztem a másik két mai demó-hívással azonos napra, hogy minden el nem bírált tétel elérhető legyen a fő nézetből.

**Tesztelve böngészőben:** friss munkamenetben megerősítettem, hogy mindhárom demó-hívás megjelenik a "mai hívások" listában, és a listáról, a naptár megnyitása nélkül mindkét "új" hívást elbírálva a pötty teljesen eltűnt. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.17. — saját, kézzel felvett hívásnál a 2 elutasító-sablon helyett sima törlés

Marci kérésére a naptár egy üres sávjára kattintva felvett, saját hívás popupján a 2 elutasító email-sablon gomb helyett egyetlen "törlés" gomb jelenik meg — egy ilyen hívásnak nincs külső Calendly-jelentkezője, akinek elutasító e-mailt kellene küldeni. A felismerést nem kellett új adatmezővel megoldani: minden Calendly-eredetű hívásnak van rögzített válasza, a sales saját maga felvett hívásainak sosincs — ez a meglévő jel elég a megkülönböztetéshez. A tényleges törlés ugyanazt a logikát futtatja, mint a meglévő elutasítás, csak egyszerűbb megerősítéssel (sablon-név nélkül).

**Tesztelve böngészőben:** megerősítettem, hogy egy meglévő, Calendly-eredetű hívásnál nincs változás. A naptárban felvéve egy saját hívást, a popupja helyesen egyetlen "törlés" gombot mutatott a 2 sablon helyett, ami a megerősítés után ténylegesen törölte a hívást. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.17. — hozzárendelések fül: felesleges "+" gomb törlése

Marci jelezte, hogy a "hozzárendelések" fülön maradt egy funkció nélküli "+" gomb. A gomb egyetlen hatása a "gyt naptárak" fülre váltás volt, ami a mellette álló fül-gombbal is elérhető — tisztán redundáns duplikátum. Töröltem a gombot és a hozzá tartozó, mostantól sehol nem hivatkozott függvényt.

**Tesztelve böngészőben:** asztali és mobil nézetben is megerősítettem, hogy a gomb eltűnt, a fülváltó sora törés nélkül jelenik meg, és a mobil-specifikus GYT-választó legördülő továbbra is helyesen működik. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.17. — a sales fiók alapos utóvizsgálata

Marci kérésére még egyszer alaposan átvizsgáltam a teljes sales fiókot (hívásaim, hozzárendelések, üzenetek, és a mögöttes adatmodell), böngészős reprodukálással is, nem csak kódolvasással.

Két valós, érdemi hibát találtam. Az első: egy nem fizetett ügyfél törlése a listából nem szabadította fel a hozzá tartozó naptár-foglalást — a sáv örökre "foglalt" maradt, a törölt ügyfél nevét mutatva, de sehonnan meg nem nyitható "szellem" sávként. Böngészőben reprodukáltam, majd javítottam: a törlés most ugyanazt a mintát követi, mint a projekt más, hasonló törlés-útjai (amik ezt már eddig is helyesen csinálták). A második: a saját, kézzel felvett hívásoknál megadható "megjegyzés" mező eddig sehol nem jelent meg a beírás után — a szöveg gyakorlatilag eltűnt. Most megjelenik a hívás-részletek popupban.

Emellett találtam és eltávolítottam egy árva CSS-szabályt (egy korábbi popup-átalakításból maradt), és pontosítottam egy apró felirat-pontatlanságot (a "email küldése" cím helyett "teendők" jelenik meg, ha a hívás saját, nem valódi Calendly-foglalás, mert ott az egyik gomb nem email-küldés). Egy további, kisebb súlyú, már a mai kör előttről származó hiányosságot (az ügyfél "megjegyzés" mezője a listában nem látszik, csak a booking-szerkesztő újranyitásával érhető el) jeleztem, de szándékosan nem módosítottam — ez inkább tervezési döntés, mint egyértelmű hiba.

**Tesztelve böngészőben:** mindkét hibát előbb reprodukáltam, majd a javítás után megerősítettem, hogy megszűntek — mind asztali, mind mobil nézetben. Konzol-hiba nem jelentkezett, build és típusellenőrzés hibamentes.

## 2026.09.17. — GYT naptár: a "szabad" időpontok szürkék a narancs helyett

Marci kérésére a GYT saját "naptáram" nézetében a "szabad" sávok színe narancsról szürkére változott. A design-tokent (ami kizárólag erre az egy célra létezett) átneveztem, hogy a változó neve is kövesse az új jelentését.

**Tesztelve böngészőben:** világos és sötét módban is megerősítettem, hogy a szabad sávok szürkék, jól olvashatóak, a többi sáv-szín (tervezett, lefoglalt) nem változott. Konzol-hiba nem jelentkezett, build hibamentes.

## 2026.09.17. — admin "anyagok kezelése": videó feltöltése a videókiosztáshoz, egyedi videó létrehozása

Marci kérésére egy új admin oldalsávelem ("anyagok kezelése") készült, amivel a 20 meglévő, torna-szintekhez tartozó kódhoz (S01–S13, A01–A07) videó tölthető fel, és emellett teljesen új, egyedi kódú/című videó is létrehozható, ami — a kérésnek megfelelően — nem kerül be az automata videókiosztás ajánlásba, csak a legördülő menübe.

Ez volt a projekt eddigi legnagyobb, valódi médiakezelést bevezető köre: eddig sehol nem volt fájl-feltöltési minta, és minden "videó" a kódbázisban egy statikus "▶" placeholder volt. Létrehoztam egy új, megosztott `MaterialsContext`-et (a `BlogContext` mintáját követve), ami a feltöltött fájlokat `URL.createObjectURL`-lel teszi ténylegesen lejátszhatóvá — ez az első hely a projektben, ahol valódi videó fut le, nem csak helykitöltő. Mivel nincs backend, ez munkamenet-szintű: oldal-frissítésre elvész, ugyanúgy, mint a projekt minden más demó-állapota.

A kulcs-döntés az volt, hogy a meglévő kódok (`ExerciseCode`) TypeScript-szinten zárt uniót alkotnak — egy admin által kitalált egyedi kód strukturálisan nem kerülhet be az automata ajánlási logikába (`SEQUENCES`/`suggestedSequence`), tehát a kérés ("ez nem kerül be az automata videókiosztás ajánlásba") extra szűrőlogika nélkül, magától teljesül. Egy `isBuiltInCode` segédfüggvény dönti el, melyik kód melyik kategóriába tartozik, ez különbözteti meg az admin oldal két szekcióját (meglévő kódok feltöltése / új, egyedi videó létrehozása, kód-egyediség ellenőrzéssel).

A GYT videókiosztás oldalán a kódok legördülője mostantól a feltöltött egyedi videókat is tartalmazza, és egy már kiosztott, videóval rendelkező szintnél egy "▶ videó" gomb nyit meg egy tényleges lejátszót — így a GYT látja, pontosan mit oszt ki. Az ÜF "szintjeid" oldalán, ha az adott szinthez van feltöltött anyag, a korábbi placeholder helyett a valódi videó jelenik meg.

**Tesztelve böngészőben:** adminként feltöltöttem egy videót S01-hez (a natív fájl-inputot egy `Object.defineProperty`+`change`-esemény technikával szimulálva, mert a böngésző-automatizálás natív fájlválasztót nem tud kezelni) — a sor "feltöltve"-re váltott, a videó ténylegesen lejátszható volt. Létrehoztam egy "X01" egyedi videót is: a kód-egyediség ellenőrzés helyesen hibát adott S01-re próbálva; a GYT legördülőjében megjelent mind a 20 beépített, mind az 1 egyedi kód (a lista végén); kiosztás után a "▶ videó" gomb ténylegesen megnyitotta az előnézetet. Az ÜF oldalon (a teljes állapotfelmérő kitöltése után) az S01-videó valódi, lejátszható videóként jelent meg. Világos és sötét módban, valamint mobil nézetben (375×812) is megerősítve, konzol-hiba nem jelentkezett, `npm run build`/`tsc -b` hibamentesek.

## 2026.09.17–18. — "3. fázis" újraindítása: folyamat-hiba, revert, majd újraegyeztetett terv

Marci 2026.09.17-i kérésére ("oktatóanyag+ tudáspróba + munkafüzet létrehozása az üf fiókban és munkafüzet hozzáférés a gyt számára") azonnal, tisztázó kérdés nélkül végigépítettem és commitoltam egy első verziót. Marci jelezte, hogy ez hiba volt — kérdezés nélkül kezdtem dolgozni. A teljes kört egy `git revert`-tel visszavontam és felpusholtam, a repó visszaállt a 150. pont utáni állapotra.

Ezután 2 körben tisztázó kérdéseket tettem fel, mielőtt bármit építettem volna: a tudáscheck egy ideiglenes "teljesítve" gombbal induljon (valódi kérdések helyett, amíg meg nem érkeznek), a munkafüzet valódi, kitölthető mezőkkel készüljön (GYT csak olvassa), az oktatóanyag tartalmát Marci adja meg (nem én találom ki). Marci pontosította: 2 lecke ("A gerinc biomechanikája", "Gerinchasználat a gyakorlatban"), leckénként kb. 8-10 fejezet, és az admin tudjon leckéket/fejezeteket felvenni (placeholder UI, videó nélkül). További kérdésekre: a munkafüzet-táblázat sorai dinamikusan bővíthetők, a tudáscheck ideiglenes gombbal induljon, az admin-felület a meglévő "anyagok kezelése" oldalhoz kerüljön. Marci feltöltötte a `Munkafüzet.odt` mintát — ez lett a munkafüzet tartalmának egyetlen hiteles forrása (2 feladat, mindkettő egy 2-oszlopos táblázattal).

Ez alapján épült meg a végleges verzió: az admin "anyagok kezelése" oldalon egy új szekció, ahol leckék és fejezetek vehetők fel; az ÜF "oktatóanyag" oldala ezeket a leckéket listázza, leckénként egy ideiglenes "tudáscheck teljesítése" gombbal; a "munkafüzet" csak akkor nyílik meg, ha mindkét lecke tudáscheck-je teljesítve van; a munkafüzet 2 feladata a valódi odt-tartalmat követi, bővíthető táblázatokkal; a GYT csak olvasható nézetben látja a kitöltött sorokat.

**Tesztelve böngészőben:** admin oldalon új fejezet felvéve, azonnal megjelent az ÜF oldalán. Mindkét tudáscheck teljesítése után a munkafüzet azonnal feloldódott a nav-menüben. Munkafüzet-táblázatban sor kitöltve, új sor hozzáadva, mentve — a GYT nézet pontosan a mentett adatot mutatta. Világos és sötét módban, valamint mobil nézetben is megerősítve, konzol-hiba nem jelentkezett, `npm run build`/`tsc -b` hibamentesek.

## 2026.09.19. — munkafüzet táblázatok: piros/zöld oszlopok, mobilon egymás alá rendezett párok

Marci kérésére a munkafüzet táblázatai színjelzést kaptak: a bal ("eddigi, rossz szokás") oszlop piros, a jobb ("helyette, jó mozdulat") zöld. Rövid közös ötletelés után (mobilon a vízszintes táblázat görgetése helyett a Marci által javasolt "pár-kártyás" elrendezés mellett döntöttünk) mobilon minden sor piros mező / "↓ helyette" nyíl / zöld mező hármasra bomlik, egymás alatt — nem kell oldalra görgetni. Marci kérésére ez a nyíl+"helyette" jelzés asztali nézetben is megjelent, a jobb oszlop rövid fejléceként ("→ helyette").

A színezés böngészős tesztelés közben egy valós hibát dobott fel: a Bootstrap táblázat-stílusa felülírta a piros/zöld tintézést a GYT csak-olvasható nézetében (fehéren maradt a táblázat) — ezt helyben javítottam egy szándékos, célzott CSS-felülírással.

**Tesztelve böngészőben:** ÜF oldalon a szerkeszthető táblázat és a mobil pár-kártyák is helyesen piros/zöld színűek, kitöltés+mentés működik. GYT oldalon (a hiba javítása után) a csak-olvasható nézet is helyesen mutatja a színezést, asztali és mobil nézetben, világos és sötét módban egyaránt. Konzol-hiba nem jelentkezett, `npm run build`/`tsc -b` hibamentesek.

Ugyanezen a napon Marci jelezte, hogy az asztali fejlécek "elég bénák lettek" — a tömör piros/zöld blokk 2 külön, egymás mellé tolt pirulának hatott, látható varrattal. Letisztultabb megoldásra cseréltem: a fejléc háttere semleges maradt, a szín a szövegben és egy vékony alsó csíkban jelenik meg, egyetlen folytonos sávként. Böngészőben megerősítve, asztali nézetben, világos és sötét módban is.

Egy harmadik kör finomítást is kért még aznap: a 2 oszlop legyen pontosan egyenlő szélességű, és a nyíl ne csak a fejlécben, hanem soronként is jelenjen meg a 2 hasáb között. Egy keskeny, középre igazított nyíl-oszlopot vezettem be a 2 (mostantól `colgroup`+`table-layout:fixed` miatt garantáltan egyenlő szélességű) tartalmi oszlop közé — a nyíl minden sorban ott áll. Böngészőben megerősítve, asztali nézetben, világos és sötét módban, mindkét (szerkeszthető és csak-olvasható) nézetben.

Negyedik kör: Marci jelezte, hogy mobilon sötét módban a beviteli mezők kontrasztja gyenge. Valós hibát találtam: a mező szövegszíne sosem volt felülírva, a Bootstrap majdnem-fekete alapértelmezése érvényesült a saját sötétített háttér ellen. Javítottam: a háttér-tintézés erősödött, a szöveg pedig a téma szövegszínét kapja explicit módon. Böngészőben megerősítve mobilon, sötét és világos módban is, ténylegesen beírt szöveggel.

Ugyanaznap Marci egyszerre 4 további hibát jelzett: a beviteli mezők sötét módban még mindig túl sötétek, a mobilos kitöltő szöveg feketének tűnt, az asztali nyilak feketék voltak, és fókuszáláskor a piros mező kerete tévesen zöldre váltott. Mindegyikre valós okot találtam: a háttér-tintézés alapja egy világosabb tokenre váltott (erősebb, világosabb doboz), a szöveghez `-webkit-text-fill-color` és egy hiányzó `color-scheme` deklaráció is bekerült (Safari/WebKit natív sötét-mód-automatizmusa ellen), a nyíl-oszlop színéről lemaradt a korábban máshol már alkalmazott Bootstrap-felülíró `!important`, a fókusz-keret pedig egy globális, minden formra vonatkozó márkaszín-szabállyal ütközött, amit most saját, piros/zöld fókusz-szabály vált ki. `getComputedStyle`-lal (nem csak vizuálisan) ellenőrizve minden pontot: a tényleges színkódok pontosan a várt tokeneket adták vissza mindkét témában.

Még ugyanaznap Marci kérte, hogy a sorok közötti vízszintes elválasztó vonalak tűnjenek el asztali nézetben. A Bootstrap táblázat minden sor alján automatikus szegélyt ad — ezt eltávolítottam, kicsit nagyobb sor-paddinggel kompenzálva, hogy a sorok közti tér ne szűküljön össze. A fejléc alatti szín-aláhúzás (külön szabály) változatlan maradt. Böngészőben megerősítve, asztali nézetben, világos és sötét módban, mindkét (szerkeszthető és csak-olvasható) nézetben.

Utolsó kérése aznap: a feladat-leírások fejtsék ki, hogy a zöld oszlopba az oktatóanyagban tanultak alapján kell kidolgozni, mire cseréli az adott mozdulatot. Eddig a leírás csak a piros oszlop kitöltését magyarázta — mindkét feladat szövege kapott egy záró mondatot, ami kifejezetten a zöld oszlopra utasít, és explicit kapcsolatot teremt a munkafüzet és az oktatóanyag-leckék között. Böngészőben megerősítve.

## 2026.09.19. — munkafüzet: mentés után zárolt nézet, "szerkesztés" gombbal újranyitva

Marci kérésére a munkafüzet mezői mentés után lezárulnak (csak olvashatók), a "mentés" gomb helyén "✓ mentve" + egy új "szerkesztés" gomb jelenik meg — eddig a mezők mentés után is folyamatosan szerkeszthetők maradtak, csak egy múló jelvény jelezte a mentést. A "szerkesztés" gombra kattintva a mezők újra írhatóvá válnak, a gombsor visszavált "mentés"-re. Ha az oldal már korábban mentett adattal nyílik meg, rögtön zárolt nézetben indul. A GYT-oldal nem változott — a mentett válaszokat továbbra is azonnal, csak olvasható formában látja.

**Tesztelve böngészőben:** mentés után a gombpár és a mezők readOnly állapota azonnal megjelent, "+ új sor" eltűnt; "szerkesztés"-re minden visszaállt szerkeszthetőre. GYT-oldalon a mentett válasz változatlanul látszott. Konzol-hiba nem jelentkezett, `npm run build`/`tsc -b` hibamentesek.

Még ugyanaznap Marci kérte, hogy a fejléc alatti piros/zöld aláhúzás-csík is tűnjön el mindkét feladat táblázatáról — a soronkénti nyíl-oszlop bevezetése óta ez a középső, színezetlen fejléc-cella miatt piros-fehér-zöld "zászló"-csíknak hatott. Eltávolítottam, a piros/zöld jelentés mostantól kizárólag a fejléc-szövegek színében és a mezők tintezésében marad meg. Böngészőben megerősítve, asztali nézetben, világos és sötét módban.

## 2026.09.19. — GYT-oldal: ügyfélválasztás után visszatérés az eredeti oldalra

Marci jelezte, hogy a GYT fiókban a "válassz ügyfelet" átirányítás után (videókiosztás, munkafüzet, állapotfelmérők oldalról) mindig a videókiosztás oldalra tért vissza, nem oda, ahonnan elindult. Bevezettem egy "honnan navigáltunk ide" mechanizmust React Router `state`-tel (a projektben ez volt az első ilyen minta) — a 3 érintett oldal átadja a saját útvonalát az ügyfélválasztónak, ami ügyfél kiválasztása után oda navigál vissza. A nav-menüből közvetlenül megnyitott ügyfélválasztó változatlanul a videókiosztásra navigál alapértelmezetten.

**Tesztelve böngészőben:** mindhárom induló oldalról (munkafüzet, videókiosztás, állapotfelmérők) kiindulva az ügyfélválasztás után pontosan az induló oldalra tért vissza a GYT. Konzol-hiba nem jelentkezett, `npm run build`/`tsc -b` hibamentesek.

## 2026.09.19–21. — GYT ügyfélválasztás: tiszta állapot belépéskor + nav-szintű automatikus kapu (ismételt folyamat-hiba után)

Marci visszajelzett, hogy a fenti javítás után rögtön Péter adatait látta bejelentkezés után, kérdés nélkül elkezdtem kalapálni ahelyett, hogy megbeszéltük volna — ugyanaz a hiba, mint korábban a 3. fázis legelején. Több körben tisztáztuk a valós okot (a kiválasztott ügyfél a böngészőben végleg megmaradt, amíg valaki kifejezetten ki nem jelentkezett — egy sima belépés ezt nem törölte), majd Marci pontosan megfogalmazta az elvárt viselkedést, amit szó szerint visszaírtam neki, és csak a kifejezett jóváhagyása után kezdtem kódolni.

A belépés mostantól minden alkalommal törli a mentett ügyfél-kiválasztást. A 3 érintett GYT-oldal (videókiosztás, állapotfelmérők, munkafüzet) eddig egyenként, saját belső üzenettel kezelte az "nincs kiválasztott ügyfél" esetet — ez most egy közös, nav-szintű route-kapura került (az állapotfelmérő-kapu mintájára): ha nincs kiválasztás, automatikusan az "ügyfeleim" oldalra irányít, onnan a választás után vissza az eredeti menüpontra. A "naptár" kimarad ebből, mert nem ügyfél-specifikus.

**Tesztelve böngészőben:** valódi bejelentkezéssel, előzetesen beállított "korábbi" kiválasztással — belépés után a kiválasztás törölve volt. Mindhárom érintett menüpont ügyfél nélkül azonnal, automatikusan átirányított, választás után pontosan vissza a megfelelő oldalra. A naptár változatlanul elérhető maradt ügyfél nélkül is, a kiválasztás menüpontváltás közben megmaradt. Mobil nézetben is megerősítve, konzol-hiba nem jelentkezett, `npm run build`/`tsc -b` hibamentesek.

## 2026.09.21. — "ügyfeleim" oldal: "Szűrés" legördülő

Marci kérésére egy "Szűrés" legördülő került a lista fölé, 4 opcióval: összes ügyfél, mai ügyfelek, 14 hetes utánkövetés, archivált ügyfelek — alapértelmezetten "mai ügyfelek". Mielőtt kódolni kezdtem, átnéztem az adatmodellt, és jeleztem Marcinak, hogy a "14 hetes utánkövetés"/"archivált" fogalom sehol nincs a jelenlegi adatokban — kiderült, hogy ez egy KÉSŐBBI, még nem megépített funkcióhoz (a GYT kézzel lezárja az együttműködést egy gombbal, majd 14 hét után archiválja) tartozik, amit most nem építünk meg, csak a szűrő maga. A "mai ügyfelek" a naptár valódi, rögzített konzultációs adatait használja.

**Tesztelve böngészőben:** alapértelmezett betöltéskor a lista helyesen üres (nincs valódi mai foglalás a demóban). "Összes ügyfél" a teljes saját listát mutatja, a másik 2 kategória szándékosan üres (nincs beállított adat). Világos, sötét és mobil nézetben is megerősítve. Konzol-hiba nem jelentkezett, `npm run build`/`tsc -b` hibamentesek.

## 2026.09.21. — admin "anyagok kezelése": tudáspróba-kérdések létrehozása (placeholder)

Marci kérésére az admin "anyagok kezelése" oldalon a lecke-kártyákhoz egy új szekció került: a fejezetekkel azonos mintájú "tudáspróba kérdései" lista, ahol kérdés-szöveg vehető fel/törölhető leckénként. 2 tisztázó kérdés után (kérdések szintje: leckénként; tartalom: csak szöveg, válaszlehetőségek nélkül) épült meg. Az ÜF-oldali "tudáscheck teljesítése" gomb tudatosan változatlan maradt — ez a kör csak az admin-oldali rögzítést teszi lehetővé, a valódi kvíz-logika egy későbbi kérésre vár.

**Tesztelve böngészőben:** kérdés felvétele a megfelelő leckéhez került, a másik lecke listája érintetlen maradt, a törlés is működött. Világos, sötét és mobil nézetben is megerősítve. Konzol-hiba nem jelentkezett, `npm run build`/`tsc -b` hibamentesek.

## 2026.09.21. — Marci "3. fázis"-a lezárva — összefoglaló

Marci lezártnak nyilvánította a 2026.09.17-én indított munkakört, amit Ő maga nevezett el "3. fázisnak" (nem tévesztendő össze a Design jegyzet saját, korábbi belső 3. fázis-számozásával). Ez a kör az alábbiakat építette meg:

- **Oktatóanyag** (ÜF): admin által kezelt leckék + fejezetek (cím-only placeholder videók), leckénkénti ideiglenes "tudáscheck teljesítése" gomb.
- **Munkafüzet** (ÜF + GYT csak-olvasható nézet): a Munkafüzet.odt mintája szerinti 2 feladat, bővíthető piros/zöld táblázattal (asztalon egyenlő oszlopok + soronkénti nyíl, mobilon pár-kártyák), mentés után zárolt nézet "szerkesztés" gombbal, csak mindkét tudáscheck teljesítése után nyílik meg.
- **GYT ügyfélválasztás átdolgozva:** belépéskor nincs alapértelmezett ügyfél, a "naptár" kivételével minden ügyfél-specifikus oldal automatikusan az ügyfélválasztóra irányít és onnan vissza.
- **"Ügyfeleim" szűrő:** összes/mai/14 hetes utánkövetés/archivált ügyfelek — az utóbbi 2 egy jövőbeli funkcióra vár.
- **Admin "anyagok kezelése":** tudáspróba-kérdések rögzítése leckénként (placeholder).

Minden pont böngészőben tesztelve (világos/sötét mód, asztali/mobil), a build mindvégig hibamentes volt. A programozói referenciapont továbbra is a `fazis-1-lezarva` git tag — ehhez a körhöz nem készült külön tag, mert Marci csak a munka lezárását kérte, nem egy programozói átadási pontot.

## 2026.09.21. — "4. fázis" indítása: GYT-oldali dokumentáció

Marci elindította a "4. fázisnak" nevezett kört: a GYT fiókban, ügyfélhez rendelt, szöveges dokumentáció, gyorsgombokkal. Kódírás előtt 2 körben tisztázó kérdésekkel egyeztettünk (AskUserQuestion), a korábbi, kérdezés nélkül elkezdett munka miatti hiba tanulsága szerint.

Megépült a `DokumentacioContext` (ügyfelenként 6, mindig elérhető "alkalom", a naptártól függetlenül), a `GytDokumentacio` oldal (`/gyt/dokumentacio`, a `GytClientGate` alatt), a munkafüzet-mintájú mentés/szerkesztés UX egy új réteggel: 3 hetes szerkesztési ablak az első rögzítéstől számítva, a 6. (záró) alkalom rögzítése pedig az ÖSSZES alkalmat azonnal, véglegesen lezárja (archiválás), a 3 hetes ablaktól függetlenül. Az 1. alkalomnál a meglévő Állapotfelmérő eredménylap (`Eredmenyeim`) ténylegesen beágyazva jelenik meg. A GYT saját, közös gyorsgomb-listát vehet fel/törölhet, kattintásra a szöveg a mező végéhez fűződik. A "PDF-export" a bevált `window.print()` mintát követi, egy új `.dokumentacio-print-only` CSS-osztállyal (`components.css`), ami nyomtatáskor az összes alkalmat + az eredménylapot egymás után jeleníti meg, míg képernyőn csak a kiválasztott alkalom látszik. A GYT nav-menü korábban zárolt "dokumentáció" pontja feloldva.

**Tesztelve böngészőben:** gyorsgomb felvétele+beszúrása, rögzítés utáni zárolt/szerkesztés-váltás, alkalmak közötti elkülönítés (egy `textContent`-alapú hamis riasztást `innerText`-tel tisztáztunk — a mindig-DOM-ban-lévő nyomtatási blokk okozta), a 3 hetes szerkeszthetőségi határidő dátuma, a záró alkalom rögzítése utáni azonnali, teljes archiválás (a korábban még szerkeszthető 1. alkalom is lezárult), a nyomtatási blokk tartalma, a GYT-kapu (ügyfélválasztásra irányítás + visszatérés) valódi route-váltással megerősítve. Világos, sötét és mobil (375×812) nézetben is rendben. Konzol-hiba nem jelentkezett, `npm run build`/`tsc -b` hibamentesek.

Marci utólag kérte, hogy a gyorsgomb-szekció a szöveges mező ALÁ kerüljön (eddig fölötte volt) — átrendezve, ellenőrizve.

Majd egy újabb kiegészítést kért: "az első alkalom dokumentációja eltér a többitől, itt az állapotfelmérés folytatódik" — Történet, Tünetek, Rizikó, Inspekció (gerinc görbületek, fej helyzet), Mozgásvizsgálat (fej emelés, fej lehajtás, kar eleváció, gerinc flexió, gerinc extenzió), Tesztek (sarokemelés jobb-bal) előre címkézett, kezdetben üres, szerkeszthető mezőkkel. 4 tisztázó kérdés után épült meg: ez a struktúra az általános szöveges mező MELLÉ kerül (nem helyette), üresen indul (nincs sablon-szöveg), a sarokemelés egy közös mező, és az egész alkalom egyetlen közös "Rögzítés" gombbal mentődik. A `DokumentacioContext` kapott egy `ASSESSMENT_SECTIONS` struktúra-leírót és az entry egy `assessment` mezőt (csak az 1. alkalomnál), a `GytDokumentacio` pedig egy újrafelhasználható `AssessmentSection` komponenst (szerkeszthető és csak-olvasható/nyomtatási módban is).

**Tesztelve böngészőben:** csak strukturált mezőket kitöltve (általános szöveg üresen hagyva) a Rögzítés sikeresen mentett, szerkesztésre visszaváltva a korábbi értékek helyesen visszatöltődtek, a nyomtatási blokk tartalmazta az állapotfelmérés-folytatás szakaszt a mentett adatokkal. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci felvetette: "jó lenne, ha a gyt tudná személyre szabni, és ő tudna hozzáadni beviteli mezőket" — a beállítós verziót javasoltam (közös sablon egy külön oldalon, nem ügyfelenkénti helyi szerkesztés), amit elfogadott, azzal a kiegészítéssel, hogy a MÁR MEGADOTT mezők is szerkeszthetők legyenek, és a módosítás NE legyen visszamenőleges (egy már rögzített dokumentáció a saját rögzítéskori mező-szerkezetét őrizze meg örökre). 4 tisztázó kérdés után épült meg: `DokumentacioContext` fix `ASSESSMENT_SECTIONS` konstansa helyett egy szerkeszthető `assessmentTemplate` állapot lett (CRUD-függvényekkel), az entry pedig a saját, rögzítéskor lefényképezett szerkezetét (`assessmentSnapshot`) tárolja az értékekkel együtt. Új oldal: `/gyt/dokumentacio-beallitasok`, saját nav-menüponttal, ahol a GYT szakaszokat/mezőket vehet fel, nevezhet át, törölhet.

**Tesztelve böngészőben:** egy szakaszt átnevezve + egy mezőt hozzáadva, egy soha nem rögzített ügyfélnél azonnal megjelent az új szerkezet; egy másik ügyfélnél az 1. alkalmat előbb rögzítve, majd a sablont tovább módosítva (mező törölve, szakasz újra átnevezve) a MÁR RÖGZÍTETT dokumentáció helyesen megőrizte a régi szerkezetét és a mentett szöveget, míg egy harmadik, soha nem rögzített ügyfélnél már a legfrissebb sablon látszott — a "nem visszamenőleges" szabály helyesen működik. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci kérte, hogy a beállítások oldalon legyen egy előnézet is: "legyen egy előnézet, ahol látja, hogy hogy néz ki a valóságban, amit összeállít." Az oldal aljára került egy élő, ténylegesen kipróbálható előnézet — ugyanaz a komponens rendereli, amit a valódi dokumentáció-oldal is használ, a beírt próba-szöveg sehova nem mentődik, és a sablon szerkezetének módosítása közben (mező átnevezve/törölve) a már beírt próba-szöveg mező-azonosító szerint megmarad.

**Tesztelve böngészőben:** próba-szöveget írva egy mezőbe, majd egy szakaszt átnevezve a próba-szöveg megmaradt, a cím pedig azonnal frissült az előnézetben. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci: "A Főcímek legyenek más színnel kiemelve (türkiz pl.)" — az "állapotfelmérés folytatása" szakasz-címek (Történet, Tünetek, stb.) türkiz színt kaptak, a meglévő `--color-primary` design-tokennel (nem új, hardcode-olt színnel), így sötét módban is automatikusan helyes marad. A mező-címkék (pl. "gerinc görbületek") változatlanul maradtak. Mivel egy közös komponens (`AssessmentSection`) rendereli mindhárom helyen (dokumentáció-oldal, nyomtatás, beállítások-előnézet), a változás mindenhol egyszerre érvényesült.

**Tesztelve böngészőben:** a szakasz-címek türkiz színnel jelentek meg, a mező-címkék nem, világos és sötét módban is jó kontraszttal.

Marci: "A szerkesztőnél legyen olyan gomb az alján, hogy 'módosítások mentése' és egy olyan, hogy mégse..." — eddig a beállítás-oldal minden szerkesztése azonnal, billentyűleütésenként élesen mentődött, visszavonás nélkül. 3 tisztázó kérdés után (mind "Ajánlott" válasszal: az egész oldalra vonatkozó egy gombpár, hozzáadás/törlés is a ciklus része, az előnézet a gépelt piszkozatot mutatja) átépült a beállítás-oldal: saját, helyi piszkozat-állapotot szerkeszt, ami csak "módosítások mentése"-re kerül át a közös sablonba (`replaceAssessmentTemplate`), "mégse"-re pedig eldobódik. Mentés után a szerkesztő mezők csak-olvasható listára váltanak, "✓ mentve" jelvénnyel és "szerkesztés" gombbal — ugyanaz a minta, mint a munkafüzet/dokumentáció "Rögzítés" ciklusa. A context 6 granuláris CRUD-függvénye helyett egyetlen `replaceAssessmentTemplate` maradt.

**Tesztelve böngészőben:** átnevezés + mentés helyesen frissítette a közös sablont (egy másik ügyfélnél is megjelent); egy próba-átnevezés "mégse"-vel helyesen visszaállt a korábban ténylegesen mentett állapotra. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci: "A 6 dokumentációs alkalom mellett, amikor már a 6. is rögzítve lett, akkor kerüljön oda egy új gomb: további jegyzetek..." — 3 tisztázó kérdés után (mind "Ajánlott": nincs zárolás/időkorlát rajta, egyetlen bővíthető mező, a pirula-sorba illeszkedő 7. elem) megépült egy új, ügyfelenkénti, MINDIG szabadon szerkeszthető jegyzet-mező, ami csak a 6. (záró) alkalom rögzítése (archiválás) után válik elérhetővé egy új "további jegyzetek" pirulaként. Nincs külön "mentés" lépés, a szöveg azonnal a context-be kerül.

**Tesztelve böngészőben:** a pirula csak archiválás után jelent meg; a mező szövege alkalmak közti váltás után is megmaradt, a nyomtatási blokk is tartalmazta. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci két kiegészítést kért: (1) "a kapcsolók háttere váltson át szögletesebb módra, ha több sorba rendeződnek az alkalmak dokumentációi" — a pirula-sor mostantól `ResizeObserver`-rel VALÓDI tördelést érzékel (nem csak becsült szélesség-töréspontot), és ha ténylegesen több sorba törik, a teljesen kerek kapszula-háttér egy kevésbé lekerekített, "szögletesebb" háttérre vált. (2) "A további jegyzeteken is legyen mentés, nehogy véletlenül törlődjön egy korábban beírt adat" — a jegyzet-mező eddigi, minden billentyűleütésre azonnal mentő viselkedése helyett mostantól saját piszkozatot tart, ami csak "mentés" gombra kerül át a tartós tárolóba (de a mező maga továbbra sem zárolódik, mindig gépelhető marad).

**Tesztelve böngészőben:** a 6 alkalom-pirula egy sorban kerek maradt, a 7. ("további jegyzetek") pirula megjelenésével kétsoros tördelésre váltva a háttér azonnal szögletesebbre változott. A jegyzet-mezőnél mentés nélkül másik fülre váltva a beírt piszkozat elveszett (véletlen felülírás helyett), ténylegesen elmentve viszont megmaradt. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci pontosította a "további jegyzetek" célját: "mentés után rögzül. Kibővíthető, de a korábban rögzített rész nem szerkeszthető legyen." Az addigi "egy mező, mentés-védelemmel" megoldás helyett a jegyzetek mostantól LISTA: minden mentés egy új, véglegesen zárolt, dátumozott bejegyzést hoz létre, alatta mindig egy üres mezővel a következőhöz — a korábbi bejegyzések innentől tényleg nem szerkeszthetők/törölhetők, csak bővíthetők.

**Tesztelve böngészőben:** két egymás utáni bejegyzés mindkettő önálló, dátumozott, csak-olvasható blokként jelent meg, a korábbiak nem váltak input-mezővé. A nyomtatási blokk mindkettőt tartalmazta. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

## 2026.09.22. — Marci "4. fázis"-a (dokumentáció) lezárva — teljes éles átvizsgálás

Marci kérte a teljes dokumentáció-funkció éles átvizsgálását: "nézzük át élesben az egész dokumentációt a folyamatokat, workflow-t, jogosultságokat, design reszponzivitást, ami kell azt javítsuk... végül commit, push, és szakasz lezáró jegyzet." Valódi bejelentkezési folyamattal (nem csak localStorage-injektálással) végigmentem az egész funkción: ügyfélválasztás-kapu, 1. alkalom (állapotfelmérés-mezők + gyorsgombok + rögzítés/szerkesztés ciklus, a határidő nem tolódik újra-mentéskor), 2-6. alkalom, archiválás, további jegyzetek, dokumentáció-beállítások (nem-visszamenőleges sablon-módosítás egy már rögzített ÉS egy még érintetlen ügyfélnél is ellenőrizve), nyomtatási export tartalma, reszponzivitás (asztali/tablet/mobil), világos/sötét mód.

Egy valódi hibát találtam és javítottam: a beállítások oldalon egy szakasz-cím vagy mező-címke üresre törölve és mentve egy "láthatatlan fejlécű", cím nélküli kártyát eredményezett az éles dokumentáció-oldalon. Javítás: a "módosítások mentése" gomb letiltva marad, amíg bármelyik szakasz-cím vagy mező-címke üres, magyarázó felirattal.

Megjegyzés (nem javítva, mert túlmutat a dokumentáció-körön): a projekt egészében nincs valódi, route-szintű bejelentkezés-kényszer — ez a legelső fázis óta ismert, szándékos egyszerűsítés (nincs backend), nem a dokumentáció-kör hozta be.

A "4. fázis" ezzel lezárva — a Design jegyzetben (166. pont + a dokumentum tetején lévő STÁTUSZ-blokk) részletes összefoglaló készült arról, milyen funkciókat építettünk: GYT-oldali dokumentáció (6 alkalom, mentés/szerkesztés/archiválás), 1. alkalom állapotfelmérés-folytatás strukturált mezői, GYT-szerkeszthető sablon-beállítások, "további jegyzetek", nyomtatás/PDF-export.

## 2026.09.23. — 5 vizuális/UX hiba javítása (Marci saját tesztelése)

Marci a gépi átvizsgálás után saját maga is végigtesztelte a dokumentáció fület, és 5 hibát talált: (1) az alkalmak doboz, az eredménylap doboz és a "lezárva" doboz sarok-lekerekítése nem volt egységes — élő méréssel kiderült, hogy csak a nemrég bevezetett, több sorba tördelt pirula-háttér tért el (8px a többi 16px-es dobozhoz képest), ez lett kiigazítva; (2) mobilon a pirula-gombok balra tömörödve, egyenlőtlenül jelentek meg — most egy dedikált 2-oszlopos rács rendezi egyenletesen; (3) a beágyazott eredménylap Név-sora mobilon görgetéskor "beragadt" (egy MÁSODIK, felesleges sticky fejléc volt rajta, az önálló "állapotfelmérők" oldalról örökölve) — az `Eredmenyeim` komponens kapott egy `embedded` prop-ot, ami ezt kikapcsolja beágyazott használat esetén, az önálló oldalon változatlan maradt; (4) a "beállítások"/"nyomtatás" gombok a lap fejlécéből a lap aljára, a mentés/rögzítés rész alá kerültek.

**Tesztelve böngészőben:** mindhárom doboz/sáv rádiusza 16px-nek mérve; mobilon szabályos 2 oszlopos pirula-elrendezés; görgetéskor a Név-sor a tartalommal együtt gördül, csak az oldal saját fejléce marad rögzítve; az önálló "állapotfelmérők" oldal saját sticky fejléce változatlanul működik; a gombok a lap alján jelennek meg. Világos, sötét és tablet nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci: "Rögzítsünk egy szabályt a dokumentációhoz: csak akkor lehet a következő dokumentációt szerkeszteni, ha az előző már ki lett töltve, mentve lett." Egyértelmű szabály, közvetlenül megvalósítva: a 2. alkalom csak az 1. mentése után nyílik meg, a 3. csak a 2. után, és így tovább — az 1. alkalomnak nincs előzménye. Mivel a 6. (záró) alkalom is ezen a szabályon megy keresztül, ez természetesen kizárja, hogy a GYT sorrenden kívül, egyenesen a záró alkalomig ugorjon. Útközben egy apró, korábban észrevétlen hiányosságot is pótoltam: egy sose mentett, de zárolt alkalomnál eddig nem jelent meg magyarázat, most már igen.

**Tesztelve böngészőben:** egyenesen a 3. alkalomra ugorva (üres előzményekkel) a mező zárolt maradt megfelelő felirattal; az 1. alkalom rögzítése után a 2. azonnal megnyílt; a teljes sorozat végigkitöltve a záró alkalom helyesen archivált. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci: "ok 4. fázis kész." — a "4. fázis" (dokumentáció, 157-168. pont) ezzel véglegesen lezárva. A Design jegyzet tetején lévő STÁTUSZ-blokk frissítve a teljes kört lezáró dátumra (2026.09.23.) és a végleges pont-tartományra (157-168.), kiegészítve a 167-168. pontok (Marci saját tesztelése alapján javított 5 UX-hiba + a sorban-szerkeszthetőség szabálya) rövid összefoglalójával.

## 2026.09.23. — "5. fázis" indítása: checklist

Marci: "kezdjük az 5. fázist, ez a checklist megépítése. Keress meg minden ehhez kapcsolódó anyagot... Először kérdezz, tisztázzuk, utána építs." Alaposan átnéztem a Projekt specifikációt (Checklist szakasz), a `tornaSzintek.ts`-ben már korábban lerakott, checklist-fázisra várakozó konstansokat (megtartás-idő szabálya, szint-sorrendek), és a `Gyakorlatok.tsx` jelenleg statikus demó-állapotát. 4 tisztázó kérdés után (mind "Ajánlott" válasszal): egyszerűbb első verzió (dicséretek/figyelmeztetések/automatikus szint-zárolás egy későbbi körre marad), az ÜF szabadon vált szintet, egy bejegyzés naponta (extra-edzés számlálóval), és a diagramokhoz a `recharts` könyvtár bevezetése (Marci saját választása).

Megépült: `ChecklistContext.tsx` (napi adatok, szint-kezelés, a "megtartás" idő automatikus számítása), egy ÜF-oldali `/checklist` (napi form + 3 diagram, "ezen a szinten"/"teljes időszak" váltóval), és egy GYT-oldali `/gyt/checklist` (csak-olvasható, szint-választóval).

Böngészős tesztelés közben egy valódi hibát találtam és javítottam: ha az ÜF ugyanazon a napon váltott szintet, az új szint tévesen a régi szint már mentett adatát mutatta, ami egy render-crash-hez vezetett. Javítás: a bejegyzéseket mostantól a (dátum, szint) pár azonosítja, és a szerkesztő-nézet szinkron, származtatott értékből számolódik render közben (nem egy utólagos `useEffect`-ből, ami már késő lett volna).

**Tesztelve böngészőben:** teljes ÜF-flow valódi bejelentkezéssel és állapotfelmérő-kitöltéssel, napi rögzítés, diagramok helyes megjelenítése, szint-váltás után a hiba reprodukálva majd a javítás után megerősítve hibamentesnek, GYT-oldali csak-olvasható nézet szint-választóval. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

Tudatosan kimaradt (későbbi körre): dicséretek/figyelmeztetések, pontszámítás/ranglista, automatikus szint-zárolási szabály, checklist-adatok visszakötése a dokumentációhoz, és a checklist-szint összekötése a videókiosztás szint-adataival.

Marci: "csinálj egy példaszintet, amikor ki van töltve adatokkal a Péter checklistje az 1. szintre, hogy megnézzem, mi látszik a diagramokon." Péter 1. szintjéhez egy 9 napos, szándékosan javuló tendenciájú példa-adatsor került (csökkenő tünet-időtartam/intenzitás, növekvő terhelés-optimalizálás) — a mai nap üresen maradt, hogy a napi rögzítés is kipróbálható legyen.

**Tesztelve böngészőben:** mindhárom diagram a GYT-oldali nézetben jól leolvasható trendet mutatott, világos és sötét módban is jó kontraszttal.

Marci öt finomítást kért a checklist diagramokon/formon: tünet-napok narancssárga kiemelése az edzésnapok diagramon (alapból türkiz), egérrel ráhúzva a konkrét tünet kiírása, a napi megtartás-idő élénk lime színnel, jobban kiemelve a kártya tetején, a "volt ma tornám" szöveg "edzés megvolt"-ra cserélve, és a diagramok X-tengelye mindig a teljes 14 napos (2 hetes) idősávot mutassa, akkor is, ha kevesebb nap van kitöltve.

Megvalósítás: az edzésnapok oszlopdiagram Recharts `Cell`-ekkel kapott naponta eltérő színt (narancs/türkiz), egy új egyedi tooltip-komponens írja ki a dátumot, az edzésszámot és a tünetet. Egy `last14Days()` segédfüggvény mindig 14 dátumot generál a szint kezdetétől, a hiányzó napokra `null` kerül, amit a Recharts vonaldiagramok résként (nem hamis nullaként) rajzolnak ki. A GYT-oldali szint-választó korábbi szintekre váltva is helyesen mutatja a 14 napos ablakot, mert a `ChecklistContext` mostantól minden szint saját kezdő dátumát is tárolja.

**Tesztelve böngészőben:** GYT-oldalon a narancs/türkiz oszlopszínezés és a tooltip helyesen működött, a 14 napos tengely a valódi adatok után réssel folytatódott. ÜF-oldalon (valódi bejelentkezéssel és állapotfelmérő-kitöltéssel tesztelve) az új lime megtartás-idő blokk és a szövegcserék megjelentek. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

## 2026.09.24. — 9 további checklist-finomítás: megtartás-idő felülbírálása, szint-sáv, csúszka-stílusok, egyesített diagramok, előző szint, edzésenkénti tünet

Marci egy 9 pontos listát küldött a checklist további finomítására. A legtöbb alacsony kétértelműségű volt (szöveg-csere, elrendezés, meglévő csúszka-stílusok átvétele, egy szimmetrikus "előző szint" gomb), de az utolsó — hogy egy extra edzés hozzáadásakor is jelölhető legyen, volt-e közben tünet, és ez a halmozott oszlop-diagramon is megjelenjen — valódi adatmodell-döntést igényelt. Két tisztázó kérdés után (a teljes 7 opciós tünet-legördülő az extra edzésnél is, azonnali inline megerősítéssel) neki lehetett esni a kódolásnak.

Megépült: a megtartás-idő (mostantól "mai javasolt megtartási idő") a fejlécben kattintható, egy legördülőben 1-től a napi javasolt értékig szabadon csökkenthető (önálló, (dátum,szint) kulcsú `holdOverrides` térképben tárolva, függetlenül a napi űrlap mentésétől); a szint neve egy külön, szürke sávba került a kártya tetején, ide kerültek a szint-váltó gombok is (az új "előző szint"-tel együtt, ami a KORÁBBI szint eredeti kezdő dátumát állítja vissza, nem indítja újra a progressziót); az "edzés megvolt" és "tünet gyakorlat közben" egymás mellé kerültek; a "tünet napi intenzitása" csúszka átvette az állapotfelmérő dinamikus szín-interpolációját (ezt a logikát egy közös `src/utils/intensityColor.ts` modulba emeltem ki, hogy mindkét hely ugyanabból éljen); a "terhelés optimalizálás" csúszka a gerincterhelés kalkulátor teal→mint gradiensét vette át; a 3 diagram egy közös, elválasztókkal tagolt dobozba került, közös Recharts `syncId`-vel, ami beépítetten szinkronizálja a 3 diagram kurzorát/tooltipjét egymással; az edzésnapok-diagram tooltipje mostantól az aznapi megtartás-időt is kiírja. A legnagyobb változás: egy nap "edzései" mostantól egy `workouts` tömb (a korábbi puszta számláló helyett), mindegyik saját tünet-válasszal — "még egy edzést hozzáadok" egy inline legördülőt nyit, és az oszlopdiagram edzésenként (nem naponta) színezett, halmozott szegmensekkel rajzolja a napot.

**Tesztelve böngészőben:** valódi ÜF-bejelentkezéssel és állapotfelmérő-kitöltéssel az összes új elem (szint-sáv, kattintható megtartás-idő legördülő pontos 1-7 mp tartománnyal, egymás melletti mezők, mindkét új csúszka-stílus) helyesen jelent meg; "következő szint kezdése" + "előző szint" sorrendben tesztelve a korábbi szint adatai és megtartás-ideje sértetlenül visszatértek; az inline tünet-választó hozzáadás után "edzés megvolt (+1 további edzés)" jelent meg helyesen. GYT-oldalon a halmozott oszlopok a várt sorrendben, várt színekkel jelentek meg, a tooltip helyesen mutatta a megtartás-időt és az edzésenkénti tünet-listát, és a 3 diagram kurzora ténylegesen szinkronban mozgott. Világos, sötét és mobil nézetben is rendben, konzol-hiba nem jelentkezett, `npm run build`/`tsc -b` hibamentesek.

Marci két hibát jelzett vissza az előző kör után: a "még egy edzést hozzáadok" gombra kattintva eltűnt a "szerkesztés" gomb, és a 3 diagram kurzora nem egységes (az oszlopdiagram széles szürke sávja vs. a vonaldiagramok vékony vonala), ami azt a benyomást keltette, hogy a popup csak az épp hoverelt diagramnál jelenik meg. Az első a "szerkesztés" gomb és az edzés-hozzáadó widget közös sorának véletlen kitolódása volt — külön sorra kerültek. A második egy kézzel írt, mindhárom diagramon azonos, vékony szaggatott vonalú kurzor-komponenssel lett javítva (a Recharts alapértelmezett, diagramtípusonként eltérő kurzor-alakja helyett).

**Tesztelve böngészőben:** a "szerkesztés" gomb a helyén maradt az edzés-hozzáadás közben, a 3 diagram kurzora pixelre egyforma stílusú lett, és mindhárom tooltip egyszerre jelent meg hoverkor. Világos és sötét módban is rendben. Egy, a fejlesztői szerver újraindításához kötődő, egyszeri konzol-hiba jelentkezett tesztelés közben, de ismételt friss betöltésekkel nem reprodukálódott. `npm run build`/`tsc -b` hibamentesek.

Marci visszajelzése az előző javítás után: az elvárás pont a fordítottja volt annak, amit az imént beépítettünk — nem azt kérte, hogy mindhárom diagram tooltipje egyszerre jelenjen meg, hanem hogy CSAK a ténylegesen hoverelt diagramé. Mivel a Recharts `syncId`-je a tooltip aktív állapotát is szinkronizálja (nem csak a kurzor pozícióját), egy önálló, a diagramok saját `onMouseEnter`/`onMouseLeave` eseményéből számolt állapotot vezettem be, ami eldönti, MELYIK diagram van ténylegesen hoverelve — a másik két diagram tooltip-tartalma ilyenkor `null`-t ad vissza, csak a szinkronizált kurzor-vonaluk marad látható.

**Tesztelve böngészőben:** mindhárom diagramra külön-külön hoverelve kizárólag az adott diagram popupja jelent meg, a másik kettőn csak a kurzor-vonal. Világos és sötét módban is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci: "a kurzor a mostani szaggatott helyett egy világító lime egybe csík legyen." A diagramok közös kurzor-komponense tömör, `--lime` színű vonalra váltott, egy `drop-shadow` SVG-szűrővel adott derengéssel.

**Tesztelve böngészőben:** a szinkronizált kurzor mindhárom diagramon egységesen, élénk lime, világító, tömör vonalként jelent meg, világos és sötét módban is jó kontraszttal. `npm run build`/`tsc -b` hibamentesek.

Marci: "egyeztesd a diagramok nap beosztását, hogy pontosan illeszkedjenek egymáshoz. Most el van csúszva: az 1. diagram kis szünettel kezd, a másik kettő egyből a nulláról." Élő DOM-méréssel derült ki a pontos ok: a Recharts az oszlopdiagramnál alapértelmezetten "band" skálát használ az X-tengelyhez (minden nap egy sávot kap, az oszlop a sáv közepén), a két vonaldiagramnál viszont "point" skálát (minden nap egyetlen pont, a tengely szélénél kezdve) — ez a két eltérő alapértelmezés okozta a kb. fél sáv-szélességnyi elcsúszást. Az oszlopdiagram X-tengelye egy explicit `scale="point"` propot kapott, hogy a másik kettővel azonos skálát használjon.

**Tesztelve böngészőben:** DOM-méréssel megerősítve, hogy a javítás után mindhárom diagram rácsvonalainak x-koordinátái pixelre pontosan egyeznek, és az első oszlop középpontja egybeesik a vonaldiagramok első pontjával. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci: "így bénán néz ki az oszlopdiagram. inkább egy kis szünettel kezdődjön az összes diagram, hogy az oszlop szépen kiférjen." Az előző javítás (pont-skála kényszerítése) az első/utolsó oszlop KÖZÉPPONTJÁT pontosan a rajzterület szélére állította, ezért az oszlop fele csonkán jelent meg. Mindhárom diagram X-tengelye egy közös, 14px-es paddinget kapott mindkét oldalon — ez egyformán befelé tolja az első/utolsó napi pozíciót mindhárom diagramon (az illesztés megmarad), az oszlopdiagram `<Bar>`-jai pedig egy fix 20px-es szélességet.

**Tesztelve böngészőben:** DOM-méréssel megerősítve, hogy a 3 diagram napi pozíciói a padding hozzáadása után is pixelre egyeznek, az oszlopok pedig most már teljes szélességükben, csonkolás nélkül látszanak. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci: "gyt fiókban a gyt is láthassa a teljes időszakot, vagy egy kiválasztott szintet." Az ÜF-oldali checklisten már meglévő "ezen a szinten"/"teljes időszak" váltó átkerült a GYT-oldali nézetbe is (`GytChecklist.tsx`) — "kiválasztott szint" felirattal (mivel a GYT bármelyik szintet megnézheti a legördülőből, nem csak "a" jelenlegit). "Teljes időszak" nézetben a szint-választó eltűnik, a kártya címe "teljes időszak"-ra vált, és a diagramok minden szint adatát együtt, a bejegyzések természetes (nem 14 napra kényszerített) szélességében mutatják.

**Tesztelve böngészőben:** a váltás mindkét irányban helyesen működött — "teljes időszak"-ban a legördülő eltűnt és a 9 napos teljes adatsor jelent meg, "kiválasztott szint"-re visszaváltva a 14 napos idősáv és a szint-választó is helyreállt. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci megkért, hogy UX szempontból vizsgáljuk át a napi checklist beviteli mezőt — ez az, amit az ügyfél fél éven át naponta tölt, tehát a sebesség/egyszerűség kritikus. Építés előtt szöveges átvizsgálást adtam: a mezők köre spec-kötött, de a kitöltés mechanizmusa javítható (túl sok blokk a mezők előtt, 51 lépéses csúszka mobilon nehezen találgatható, elvont "terhelés optimalizálás" mező, "Rögzítés" gomb messze a mezőktől). 3 kérdést tisztáztunk: marad az explicit Rögzítés gomb (de mobilon a képernyő aljához rögzítve); a tünet időtartama/intenzitása mezők NE tűnjenek el semmilyen esetben (ezek a nap egészének tünet-állapotára kérdeznek, nem csak a gyakorlat közbenire); a "tünet napi időtartama" csúszka helyett gyors gombsor (nincs/15 perc/30 perc/1 óra/néhány óra/egész nap/egyéb).

Megépült: `DurationPicker` komponens a gyors gombsorral + "egyéb" esetén a meglévő pontos csúszkával; a "Rögzítés" gomb mobilon (a projekt 767.98px-es töréspontja alatt) a képernyő aljához rögzítve, asztali nézetben változatlanul a normál helyén.

**Tesztelve böngészőben:** a gombsor helyesen működött, "egyéb"-re váltva a pontos csúszka nyílt meg, mentés után a helyes érték tért vissza szerkesztésre nyitva. A rögzített gomb mobil szélességen (612px) a képernyő alján, asztali szélességen (1200px) a normál helyén jelent meg. Világos és sötét módban is rendben, `npm run build`/`tsc -b` hibamentesek.

Nyitva maradt (Marci döntésére vár): a szint-sáv + megtartás-idő blokk kompaktabbá tétele, és a "terhelés optimalizálás" mező érthetőségének javítása.

Marci: "oldjuk meg mindkettőt, de kérdezz, és pontosítsunk." Két kör tisztázó kérdés után (az első kör válaszai kétértelműek voltak, a másodikkal pontosítottuk): a fejléc egy kompakt sorba vonva, a ritkán használt szint-váltó gombok egy "⋯" menü mögé; a "terhelés optimalizálás" csúszka alá egy rövid, szó szerinti magyarázó szöveg ("nem hajolós nap"), a szám-skála változatlanul.

Megépült: a korábbi két külön blokk (szint-sáv + önálló megtartás-idő blokk) egyetlen sorrá vonva, a `HoldSecondsEditor` egy kompakt méretű változattal; egy új `LevelMenu` komponens a szint-váltó gombokhoz (kattintásra nyíló/csukódó, kívülre kattintva záródó panel); a megosztott `Slider` komponens egy opcionális `caption` propot kapott, amit csak a "terhelés optimalizálás" csúszka használ.

**Tesztelve böngészőben:** a fejléc egy sorban jelent meg, a "⋯" menü helyesen nyílt/záródott; mobilon a szint-név 2 sorba törhet, de a menü-gomb mindig a sáv jobb szélén marad (egy külön CSS-javítás kellett hozzá, hogy ne csússzon le önálló sorba). A "terhelés optimalizálás" csúszka alatt megjelent a magyarázó szöveg, a szám-skála változatlan maradt. Világos és sötét módban is rendben, `npm run build`/`tsc -b` hibamentesek.

## 2026.09.24. — a checklist napi beviteli mező teljes újratervezése, nulláról

Marci: "A checklist eredményei kártya az rendben van, a logikák is rendben, de a beviteli mező nem jó. Újrakészítjük nulláról." Egy teljes, szó szerinti diktálást adott az új felületről (sötét fejléc a szint nevével és a lime megtartás-idővel, "edzés rögzítése" kör-ikon gombbal, "volt közben tünet?" kérdés, "Mai tünetek" szakasz sávos időtartam-legördülővel, két csúszka, "Mentés" gomb). 3 tisztázó kérdés után (a többszöri edzés-rögzítés marad, a szint-váltás a "⋯" menüben marad, a "nem hajolós nap" lesz a csúszka látható címe) nekiálltam az újraépítésnek.

A diagramok és a mögöttes logika változatlan maradt — csak a napi űrlap épült újra nulláról. A tünet-legördülő új értékkészletet kapott (nem/húzódás/görcs/fájdalom/nyilallás/izomláz/más), az időtartam a korábbi folytonos csúszka helyett egy sávos legördülő lett (5 perc – 12 óra+). Az "edzés rögzítése" gomb a projektben már meglévő zöld kör-ikon mintát vette át; többszöri megnyomásra minden edzés saját, azonnal módosítható tünet-legördülőt kap. Saját döntésként az űrlap mostantól mindig szerkeszthető (nincs külön "szerkesztés" mód) — a mai bejegyzés, ha van, előre kitöltve jelenik meg.

**Tesztelve böngészőben:** a teljes folyamatot valódi bejelentkezéssel és állapotfelmérő-kitöltéssel kipróbálva — az "edzés rögzítése" gomb, a többszöri edzés-hozzáadás saját legördülőkkel, a sávos időtartam-választás és a mentés utáni előre-kitöltött állapot mind helyesen működtek. A GYT-oldali diagramok az új tünet-értékkészlettel is helyesen jelenítik meg a halmozott oszlopokat és a tooltipeket. Világos, sötét és mobil nézetben is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci két apró javítást kért az előző körre: az "edzés rögzítve" szöveg + külön kör-pipa gomb helyett egy EGYETLEN lime gomb ("edzés rögzítése", kattintásra "N mai edzés rögzítve" + pipa-ikon), és megkérte, keressek rá, volt-e már ilyen formájú gomb más fázisokban. Egy kutató subagent megtalálta: az állapotfelmérő "beküldés" gombja pontosan ezt a mintát használja (lime `.btn-fyb-highlight` + szöveg utáni pipa-ikon) — ezt vettem át. A "Mentés" gomb a korábbi, mobilon rögzített sáv helyett most egyszerűen a kártya saját alján, középre igazítva jelenik meg.

**Tesztelve böngészőben:** a lime gomb helyesen váltott "edzés rögzítése" → "1 mai edzés rögzítve ✓" → "2 mai edzés rögzítve" szövegek közt kattintásonként; a "Mentés" gomb mind asztali, mind mobil nézetben a kártyán belül, középen, nem rögzítve jelent meg. Világos és sötét módban is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci négy további finomítást kért: "edzés rögzítése" → "edzés hozzáadása"; kattintás után az első gomb váljon egy statikus, letiltott "edzés hozzáadva" visszaigazolássá (a sales hívás-részletek "visszaigazolás kiküldve" gombjának mintájára), mellette egy külön, végig aktív "még egy edzés hozzáadása" gombbal; egy halvány, doboz-szélig érő elválasztó csík az időtartam/intenzitás és intenzitás/"nem hajolós nap" mezők között; a "Mentés" gomb kattintásra váltson "mentve"-re.

**Tesztelve böngészőben:** az első gomb kattintás után helyesen letiltva, "edzés hozzáadva" felirattal jelent meg, mellette az aktív "még egy edzés hozzáadása" gombbal; az elválasztó csíkok a kártya teljes szélességében futottak; a "Mentés" gomb kattintásra azonnal "mentve"-re váltott. Világos és sötét módban is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci szólt, hogy a "mentve" gomb és a "✓ mai nap rögzítve" jelvény ugyanazt jelenti — kérte, hogy az utóbbit töröljük, a kinézetét pedig vigyük át az "edzés hozzáadva" gombra. A fejlécben megjelenő badge-fyb jelvény törölve, a stílusa (kis méret, kövér, nagybetűs, lime háttér/navy szöveg) egy új `.checklist-workout-done-badge` osztályba került, amit a letiltott "edzés hozzáadva" gomb kap meg a normál `btn-fyb-highlight` helyett — így az nem a szokásos fakított (`opacity: 0.5`) letiltott-gomb kinézetet kapja, hanem a badge-fyb élénk, teljes lime kinézetét, mivel egy MÁR megtörtént állapotot jelez. Útközben egy hibát is javítottam: első nekifutásra elfelejtettem átvinni a háttér-/szövegszínt az új osztályba, így a gomb szürkére fakult — a `background-color: var(--lime)`/`color: var(--navy)` pótlásával javítva.

**Tesztelve böngészőben:** valódi bejelentkezéssel és állapotfelmérő-kitöltéssel megerősítve, hogy a "✓ mai nap rögzítve" jelvény eltűnt, és az "edzés hozzáadva" gomb a badge-fyb stílusában (lime háttér, navy szöveg, nagybetűs felirat, arányosan kisebb pipa-ikon) jelenik meg, a "még egy edzés hozzáadása" gomb változatlanul a normál lime stílust viseli. A szín sötét módban is fixen lime/navy maradt. Mobil nézetben (375px) nem jelentkezett túlcsordulás. `npm run build`/`tsc -b` hibamentesek.

## 2026.09.25. — a checklist beviteli doboz görgetés nélküli mobil-elrendezése + 2 grafikon-javítás

Marci: "találj ki egy olyan elrendezést, amivel a checklist beviteli doboza elfér görgetés nélkül telefonon. Bármit megváltoztathatsz, csak a funkciók maradjanak." Élő méréssel indultam: a doboz mobilon (375×812) 697,9px magas volt, a fölötte lévő topsáv+cím miatt ez ~37px-cel túlnyúlt a képernyőn. A funkciók köre változatlan maradt, csak az elrendezés tömörödött: a fejléc két sora egybe vonva (a megtartás-idő számának betűmérete kicsit csökkent, de továbbra is nagyobb marad a környező szövegnél); a "Mai tünetek" önálló alcím törölve, a szerepét egy keskenyebb margójú elválasztó csík vette át; az "időtartam" mező a "címke fölötte / legördülő alatta" helyett egy sorba tömörült; a csúszkák (`CenteredSlider`) címe és nagy száma egy sorba került (a korábbi, középre igazított önálló sor helyett), a min-max felirat-sor pedig törölve. A kártya paddingja és a gombsorok/mezők közti margók is szűkebbek lettek.

Marci külön jelezte: "az eredmények grafikonján valamelyik oszlopnak le van kerekítve a sarka, valamelyiknek nincs. Egységesítsd, mind lekerekített sarokkal legyen." A hiba oka: az "edzésnapok" oszlopdiagramon a lekerekítés csak a LEGFELSŐ lehetséges edzés-sávnak volt beállítva, de kevesebb edzéses napokon ez a sáv meg sem jelenik, így azok szögletesek maradtak. Megoldás: egy saját `shape`-komponens naponta eldönti, melyik szegmens a ténylegesen látható legfelső, és csak azt rajzolja lekerekítve. Útközben belefutottam egy recharts-hibába (egyedi `shape` + animáció kombinálva a magasság mindig 0 maradt) — `isAnimationActive={false}` oldotta meg.

Harmadik kérés: "telefonos nézetben is egyszerre mozogjon a kurzor a 3 grafikonon." A recharts forráskódját átnézve a szinkron logika maga érintőn is működik, de a diagram-terület alapértelmezett `touch-action` beállítása miatt egy vízszintes húzás-gesztus könnyen natív oldal-görgetéssé alakulhat, mielőtt a recharts touchmove-figyelője megkapná — `touch-action: pan-y` a diagram-wrapperen ezt megelőzi (a függőleges görgetés marad, a vízszintes húzást a böngésző nem viszi el). Ezt a konkrét javítást valódi érintő-gesztussal nem lehetett tesztelni ebben a böngésző-eszközkészletben, a döntés forráskód-elemzésen és a `touch-action` szabványos viselkedésén alapul.

**Tesztelve böngészőben:** élő pixel-méréssel megerősítve, hogy a beviteli doboz mobilon (üres állapotban és 1 edzéssel is) teljesen látszik görgetés nélkül; minden gomb/mező/csúszka működése változatlan (Mentés→mentve, edzés hozzáadása→EDZÉS HOZZÁADVA, "⋯" menü, megtartás-idő szerkesztő). Az oszlop-lekerekítés DOM-vizsgálattal megerősítve minden nap típusnál helyes. Világos és sötét módban is rendben, asztali nézetben a fejléc egy sorban fut ki. `npm run build`/`tsc -b` hibamentesek.

## 2026.09.25. — checklist teljes újratervezés + a mobil kurzor-szinkron végleges javítása

Marci jelezte, hogy az előző kör `touch-action: pan-y` javítása a telefonján mégsem oldotta meg a kurzor-szinkron problémát. Mivel a jelenlegi böngésző-eszközökkel valódi érintő-gesztus nem tesztelhető (a mobil-emuláció is egér-eseményeket küld), a recharts saját kereszt-diagram szinkronjára többé nem lehet megbízhatóan építeni — a kurzort ezért teljesen kivettem a recharts kezéből. A 3 diagram most egy közös, saját `cursorX` állapotot tart, amit bármelyik diagram saját `onMouseMove`/`onTouchMove` eseménye frissít (a recharts ezekben pontosan kiszámolt pixel-x-et ad, egérre és érintésre egyaránt) — egy új `CursorOverlay` komponens rajzolja a vonalat mindhárom diagram fölé, függetlenül attól, hogy melyiket érintik/hoverelik. Ez a mechanizmus már nem függ a recharts saját, bizonytalanul viselkedő szinkron-logikájától.

Ezután Marci egy teljes újratervezést diktált a napi beviteli dobozhoz: a "checklist" cím eltűnik mobilon; a fejléc két sorra tagolva (szint+gyakorlat neve — kód nélkül —, majd "mai megtartás: X mp" + jobbra igazított "⋯" menü); egy új "Milyen napod volt?" alcím; a "Tünet időtartama" mező mostantól kattintásra nyíló legördülő (nem mindig-látható select), új, óránkénti bontású opciólistával (2 órától 24 óráig) — az alapértelmezett érték első kitöltéskor az állapotfelmérő válaszából, később a legutóbbi bejegyzésből jön; az intenzitás-csúszka változatlan; a "nem hajolós nap" átnevezve "nem hajolás"-ra, elválasztó csíkkal leválasztva; az edzés-rögzítés gombpárja átalakult ("+ mai edzés" → "mai edzés hozzáadva"/"mai N edzés hozzáadva", mellette egyszerű "+" gomb a további edzésekhez), és minden edzéshez egy "közben '...'" kattintható, mondatként megfogalmazott tünet-válasz tartozik. Ehhez egy új, általános `ClickToSelect` komponenst építettem (a `HoldSecondsEditor` bevált mintáját követve), amit mind a tünet-időtartam, mind az edzésenkénti tünet-válasz mezők használnak.

**Tesztelve böngészőben:** valódi ÜF-bejelentkezéssel megerősítve, hogy a fejléc egy sorban mutatja a gyakorlat nevét (kód nélkül), a "Tünet időtartama" mező helyesen nyílik/zárul kattintásra, az edzés-gombok felirata és a "közben '...'" mondatok helyesen frissülnek. Mobilnézetben (375×812) a "checklist" cím eltűnt, a teljes doboz (2 edzéssel is) bőven görgetés nélkül fért el. A kurzor-szinkron egeres méréssel megerősítve (mindhárom diagram overlay-je azonos pixelen jelenik meg) — valódi érintő-gesztussal a jelenlegi eszközökkel nem tesztelhető. A GYT-oldali nézet változatlanul mutatja az S01 kódot. Világos és sötét módban is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci szólt, hogy a "közben '...'" sorban a tünet-szöveg ("nem volt tünet") kék színű volt (a Bootstrap `.btn-link` alapértelmezett színe), és kérte, hogy legyen ugyanolyan színű, mint a "közben" szó, idézőjelek nélkül. A `ClickToSelect` trigger-stílusában a szín explicit a "közben" felirattal megegyező halvány `--color-text-muted`-ra állítva, az idézőjeleket hozzáfűző kód pedig törölve.

**Tesztelve böngészőben:** élő számított-stílus-lekérdezéssel megerősítve, hogy a "közben nem volt tünet" sor mindkét fele pontosan ugyanazt a színt viseli, idézőjelek nélkül, csak az aláhúzás jelzi a kattinthatóságot. Világos és sötét módban is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci kérte, hogy a "még egy edzés hozzáadása" sima szöveges gomb helyett egy lime kör legyen, benne a "+" jellel. A projekt már meglévő `.circle-icon-btn` kör-gomb mintáját (SALES hívás-sorok) használtam fel egy új lime-módosítóval, egyedi CSS írása helyett.

**Tesztelve böngészőben:** a "+" gomb lime kör alakban jelenik meg, és kattintásra változatlanul helyesen ad hozzá egy újabb edzést. Világos és sötét módban is rendben, `npm run build`/`tsc -b` hibamentesek.

## 2026.09.28. — formázás-egységesítés, lefele-jobbra nyíl, és a Mentés gomb feltételes megjelenése/állapotai

Marci több finomítást kért egy körben a checklist adatbeviteli dobozon: a "Tünet időtartama" felirat (korábban 2 részre bontva — kövér "Tünet" + halvány "időtartama") egységesen kövérré vált; a csúszka felirata "intenzitás"-ról "Tüneted intenzitása"-ra változott; az edzés-gomb alatt egy "↳" nyíl köti össze vizuálisan a gombot a "közben ..." sorral, aminek formázása is a "Tünet időtartama" mintáját követi (egységes betűméret/vastagság, csak a változó rész lime, aláhúzás nélkül); a Mentés gomb asztali nézetben jobbra igazítva, "mentve" állapotban halványabb (0,75 opacitás), új edzés hozzáadásakor visszavált "Mentés"-re, és csak akkor jelenik meg ELŐSZÖR, ha a "nem hajolás" csúszkát megérintették ÉS legalább egy edzés hozzá lett adva.

A "grafikonra csak mentéskor kerüljön" kérés már eddig is teljesült — a napi űrlap adatai a `DailyForm` helyi állapotában élnek, a grafikonok által olvasott állapot csak a Mentés gombra frissül, nem kellett hozzá kódmódosítás.

**Tesztelve böngészőben:** valódi ÜF-bejelentkezéssel megerősítve minden formázás-változást élő számított-stílus-lekérdezéssel; a Mentés gomb helyesen rejtve maradt üres/félig kitöltött állapotban, megjelent a csúszka megérintése + edzés hozzáadása után, asztali nézetben jobbra igazítva (mobilon középen maradt), "mentve"-re kattintva halványabb lett, új edzés hozzáadására pedig azonnal visszaváltott "Mentés"-re, teljes telítettséggel. Világos és sötét módban is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci négy további finomítást kért: a "Milyen napod volt?" alcím törölve; "Tünet időtartama" → "Tüneted mai időtartama"; "Tüneted intenzitása" → "Tüneted mai intenzitása"; a "közben ..." tünet-mondat "más" választásra mostantól "valami más tünet volt"-ot ad (a korábbi, minta-alapú "más volt" helyett).

**Tesztelve böngészőben:** az alcím eltűnt, mindkét felirat helyesen cserélődött, a "más" tünet kiválasztására a sor "↳ közben valami más tünet volt"-ra váltott. Mobilnézetben a doboz a törölt alcím miatt még kevesebb hellyel is elfér görgetés nélkül. Világos és sötét módban is rendben, `npm run build`/`tsc -b` hibamentesek.

Marci kérte a checklist beviteli doboz teljes átvizsgálását, hogy ne maradjanak benne rögzítetlen/fölösleges/értelmetlen részletek, majd a fázis lezárását. Funkcionális hibát nem találtam, de a sok, gyors egymást követő kör miatt 2 kód-jegyzet lemaradt a tényleges implementációtól: a fejléc "⋯" menüjének jobbra igazítását tévesen `margin-left: auto`-nak írta le egy komment (valójában `justify-content-between`), a `.checklist-field-divider--tight` CSS-jegyzet pedig egy már megszűnt, harmadik csík-helyet (a törölt "Mai tünetek" alcím helyén) írt le. Mindkettő javítva.

Ezzel a checklist beviteli doboz fejlesztési fázisa (179–191. pont) lezárul.

## 2026.09.29. — Állapotfelmérő: szabad szöveges mezők helyett legördülők, legördülő-javítások

*(Ezt és a következő szakaszokat 2026.12.02-án pótoltuk utólag, a commitok alapján. Az akkori munkamenetekben a napló nem frissült.)*

Marci kérte, hogy az állapotfelmérő szabad szöveges mezői helyett válaszlehetőségek legyenek. A 3. lap „Tünet: mit érzel MOST?” mezője, valamint az 5. lap „mi esik jól”, „mikor érzed leginkább” és „szerinted mi lehet az oka” mezője többválasztós legördülővé alakult. Mindegyik alján van egy „inkább leírom” opció, ez szabad szöveges mezőt nyit. A 3. lap „Előzmények” mezője megszűnt, a helyére az 5. lapon egy új „hogyan kezdődött?” legördülő került. Az Eredménylap ennek megfelelően frissült.

Korrekciós körök ugyanaznap:
- A legördülő panel a trigger gomb alatt, vele egybefüggő dobozban nyílik, faltól falig érő vékony elválasztókkal. Javítva lett az is, hogy egy elavult CSS-osztály miatt nem jelent meg a kijelölés pipája.
- Táblagépen és asztalin a Tünet (3.) és a Történet (5.) lapon a középre igazított tartalom egy nagy panel nyitásakor a görgethető terület fölé csúszott, és nem lehetett felgörgetni hozzá. A két lapon a tartalom mostantól felülről indul, ugyanúgy, mint korábban a kalkulátor lapján.
- A 3. lap „időtartam” legördülője a checklisttel közös `DURATION_OPTIONS` listát használja. Erre épül a checklist alapértelmezett időtartama és az Eredménylap Időtartam-mutatója is.
- A „hogyan kezdődött?” egyválaszos legördülő lett. A többi többválasztós legördülő kívülre kattintva bezárul, a checklist `LevelMenu`-jének mousedown-mintáját követve.
- Ha az ÜF-nek már van beküldött állapotfelmérése, az üdvözlő lap gombja „kezdjük” helyett „újabb állapotfelmérő kitöltése” feliratot mutat.

## 2026.10.14. — Időpontfoglalás feloldása, vélemény-carouselek, „mini-kurzus” → „gyorsítósáv”

Marci kérésére az időpontfoglalás feltétel nélkül elérhetővé vált. Kikerült a mini-kurzushoz kötött elhomályosítás és zárolt üzenet (a már nem használt `.locked-page-*`/`.locked-overlay*` CSS-sel együtt), a fejléc lakat-ikonja, valamint a Mini-kurzus oldal „a 4 videó után nyílik meg” utalása.

További változások:
- **Főoldal:** új címek és szövegek a „hogyan segítünk” kártyákon. A „nem csak mi mondjuk” blokk neve „akik már végigcsinálták” lett, a Google-értékelések görgethető carouselbe kerültek, a közös `src/data/reviews.ts` adatfájlból. Bekerült 4 új, valódi Google-vélemény, szó szerint az adatlapról.
- **Elnevezés:** a „mini-kurzus” mindenhol „gyorsítósáv” lett (fejléc, lábléc, popup, oldalcímke, útvonal: `/gyorsitosav`).
- **Carousel:** a következő kártya kissé belóg (mobilon kb. 1,15, asztalon kb. 2,4 kártya látszik). A nyilak a sáv két oldalán, függőlegesen középen állnak, a kezdő és záró pozícióban a fölösleges nyíl rejtve marad. A videós carouselbe bekerült 11 YouTube-értékelés.
- **Időpontfoglalás új elrendezése:** felül a leírás (45 perces ingyenes telefonhívás), alatta a „bemutatkozás, avagy kivel fogsz beszélni?” blokk a főoldali hero fotójával és aláírásával. Ezt követi a videós értékelések carousel (a „visszajelzések” kisfelirattal), majd a Google-értékelések carousel, legalul pedig a Calendly-helyőrző.

## 2026.10.15. — Lábléc: szlogen, kapcsolati és jogi linkek

A lábléc új szlogent és kapcsolati linkeket kapott (e-mail, Instagram, Facebook, edukációs csoport). Az alsó sáv jobb oldalára került az ÁSZF, az Adatvédelmi tájékoztató és a cookie link. A végleges szövegekig mindhárom egy „hamarosan elérhető” helyőrző oldalra mutatott (`/aszf`, `/adatvedelem`, `/cookie`).

## 2026.10.15. — Gyorsítósáv: regisztrációs videós folyam, admin szerkesztő, gratuláló oldal

Marci kérésére a gyorsítósáv működő folyamat lett:
- **Látogatói folyam (`/gyorsitosav`):** e-mailes regisztráció után a videók sorban nyílnak. Mindig csak az aktuális videó látszik, a többinek még a címe sem. A tudáscheck és a kommentszekció a videó végignézése után jelenik meg a videó alatt. A válaszok kommentként látszanak, a többi résztvevőé rövidített névvel. A tudáscheck gombja „válasz küldése”. Komment után a „tovább a következő videóra” gomb az oldal tetejére ugrik.
- **Visszaszámláló és ajándék:** a határidő a regisztrációtól indul (alapból 3 nap, az admin állítja). Aki határidőn belül végez, ajándékot kap. Kikapcsolt ajándéknál az erről szóló mondat elmarad.
- **Videótárolás:** YouTube-linkek helyett az admin videónként fájlt tölt fel (cserélhető, törölhető, előnézettel). A tárolás a `src/lib/videoStore.ts`-ben van: a prototípusban böngészős IndexedDB, élesben például Mux. A saját lejátszóban nem lehet előretekerni, a „végignézte” a videó végén számít.
- **Admin (`/admin/gyorsitosav`):** videók (cím, fájl, sorrend, tudáscheck-kérdések), határidő, ajándék neve, leírása és letöltési linkje, kommentmoderáció és teszt-visszaállítás. Az állapot localStorage-ban van.
- **Befejezés:** az automatikus átirányítás helyett előbb egy „tovább az időpontfoglalóra” gomb került be, végül önálló gratuláló oldal lett (`/gyorsitosav/kesz`). Ez konfettis, sötét hátterű oldal statisztikákkal (videók, válaszok, eltelt idő), az ajándék letöltési linkjével és az időpontfoglaló gombjával. Befejezés nélkül az oldal visszairányít.
- **Nyitóoldal:** új hero kiemelt címmel, lead szöveggel és lime ajándék-pirulával, sötét regisztrációs panel, alatta „lépésről lépésre” útvonal-grafika és 3 jellemzőkártya. Az elnevezés mindenhol „N lépéses gyorsítósáv”. A nyitóoldal nem sorolja fel a videók címeit. Marci kérésére a lépéssáv és a kártyák már nem utalnak a konzultációra vagy az időpontfoglalásra.
- **Mobilon:** a regisztrációs gomb már nem lóg ki, és az időzítő balra igazodik.

## 2026.10.15. — Kérdések (ÜF ↔ GYT) és heti csoportos utánkövetés

**Kérdések:**
- **ÜF „kérdéseim”:** szabad szöveges kérdés, az eddigi kérdések listája és a GYT válaszai „új” jelzéssel. Egyszerre legfeljebb 2 megválaszolatlan kérdés lehet: ezen felül a mező és a gomb tiltott, magyarázó szöveggel. A korlátot a context is kikényszeríti.
- **GYT „kérdések”:** a saját ügyfelek kérdései közös beérkezőben vannak, a megválaszolatlanok elöl. Megnyitás után hozzászólásban lehet válaszolni.
- Mindkét menüponton pötty jelzi az újdonságot. A GYT menüben a „kérdések” az „ügyfeleim” alá került, hogy kisebb képernyőn is látszódjon.

**Utánkövetés (14 hetes, heti csoportos Google Meet míting):**
- **GYT oldal:** míting kiírása (időpont, férőhelyszám, alapból 6), új heti míting, a jelentkezők kezelése (törölhetők) és az utánkövetésben lévő ügyfelek kezelése. Az ügyfél a 10 hét lezárása után kerül utánkövetésbe.
- **ÜF oldal:** csak az utánkövetésben lévőknek nyílik meg. Mutatja az időpontot, a linket és a 6 fős keretet. A jelentkezéshez legfeljebb 2 mondatos leírás kell. A jelentkezéseket mindenki látja, betelt létszámnál nem lehet jelentkezni.
- **Automatikus Meet-link:** a linket a rendszer hozza létre (a naptár meglévő linkgenerálásával), ezért a link mező kikerült az űrlapról.
- **Naptár:** a míting sötétkék „utankovetes” bejegyzésként bekerül a GYT naptárába. Időpont-módosításkor a régi hely felszabadul. Ütköző, illetve 6 és 21 óra közötti sávon kívüli időpontot nem enged. A ma esedékes míting a „mai konzultációk” közé is bekerül, csoportos jelöléssel.
- Az állapot localStorage-ban van, a fülek között szinkronban.

## 2026.10.15. — Menüsorok átrendezése, ÜF kezdő útvonal, GYT oktatóanyag

- **GYT menüsor**, Marci által diktált sorrendben: ügyfeleim, dokumentáció, videókiosztás, munkafüzet, checklist, kérdések, naptár, utánkövetés, dokumentáció beállításai, utána a többi. Egy közbenső változatban volt elválasztó vonal is, ez kikerült, mert Marci nem kérte.
- **ÜF menüsor:** checklist, oktatóanyag, munkafüzet, konzultációk, gyakorlatok, állapotfelmérő, kérdéseim, utánkövetés, a végén pedig eredményeim. Aki már kitöltötte az állapotfelmérőt, belépéskor a checklistre érkezik, aki nem, az állapotfelmérőre. A beküldések a böngészőben maradnak, új regisztrációnál törlődnek. Ha megnyílt az utánkövetés, a kérdéseim oldalon már nem lehet új kérdést feltenni, de a korábbiak olvashatók.
- **ÜF kezdő útvonal:** az állapotfelmérő után az oktatóanyag menüpont sárga kiemelést és pulzáló pöttyöt kap, az eredménylap tetején pedig sárga sáv gombbal vezet oda. Az oktatóanyag tudáscheckjei után a jelölés a munkafüzetre lép, a munkafüzet mentése után eltűnik.
- **GYT oktatóanyag:** új, csak olvasható oldal két füllel. Az egyik az oktatóanyag leckéi és fejezetei, a másik az összes szint videója (S01–S13, A01–A07), külön listában az egyedi videókkal. A korábbi zárolt helyőrző menüpont megszűnt.
- **Új dokumentum:** `Fiókok és hozzáférések.md` (fiókok, menüpontok, hozzáférések, kapcsolatok, kizárások).

## 2026.10.15–16. — Végső QA és telefonos tesztkör

**Végső QA (345ce68):**
- Szín-tokenek: a halványabb szövegek, valamint a link-, csillag- és lime-kontraszt AA szintre javítva világos és sötét témában. Az intenzitás-számok és a munkafüzet-fejlécek is olvasható színt kaptak.
- `aria-label` és label-társítás került az állapotfelmérő, a checklist, a GYT és az admin űrlapmezőire.
- A hosszú címek és szavak tördelődnek (mélyedukációs cikkek), az oldalcímek nem csonkulnak. Az admin munkatársak, a sales hozzárendelés, a checklist fejléc és az időpont-modal 320 px-en is kifér.
- Szerepkör-védett útvonalak: `RoleGate`, `MunkafuzetGate`, `UtankovetesGate`.
- Hírlevél-űrlap visszajelzéssel, jelzés az elfelejtett jelszóhoz, GDPR-link az adatvédelmi oldalra.

**Telefonos teszt javításai (cb1aa89, 8fb6d58):**
- A hosszú nevek és címek tördelődnek (admin blog). A címsorok kiemelt kulcsszava nem választódik el, inkább új sorba kerül.
- A sales hozzárendelésben múltbeli időpontra nem lehet ügyfelet foglalni.
- Az új `src/utils/revealMenu.ts` gondoskodik arról, hogy a nyíló menük (gyakorlatok, videókiosztás, sales) látótérbe gördüljenek. Az állapotfelmérő többválasztós listáinál nyitáskor a trigger a képernyő tetejére gördül, a fix fejléc alá nem csúszik be.
- Az állapotfelmérőben a születési év és a hónap választója keskeny kijelzőn tördelődik. Javítva lett a placeholder színe is.
- Egyedi `aria-label`-ek kerültek a törlés- és befizetve-gombokra, ügyfél- vagy elemnévvel (sales, admin gyorsítósáv).

## 2026.11.25. — ÁSZF és Adatkezelési tájékoztató, sütisáv, hozzájárulási mezők

Marci kérésére elkészült az új ÁSZF és Adatkezelési tájékoztató (FixYourBack Kft., hatályos 2026.11.25.) az `ÁSZF/` mappában, .md és .docx formátumban. A nyitott jogi és szolgáltatói teendők az `ÁSZF/Teendok_es_nyitott_kerdesek.md` fájlban vannak.

A honlapon:
- **Jogi oldalak:** a `/aszf`, `/adatvedelem` és `/cookie` oldal közvetlenül a .md fájlokat jeleníti meg (`src/lib/legal.ts`, `LegalMarkdown`). Szövegváltozáskor csak a .md-t kell átírni, új változatnál a `LEGAL_VERSION`-t is.
- **Sütisáv** (`CookieConsentBanner`) három gombbal: „csak a szükségesek”, „elfogadom mindet”, „beállítások”. A láblécben „sütibeállítások” link van. A YouTube- és a Calendly-beágyazás csak hozzájárulás után töltődik be.
- **Hozzájárulások:**
  - regisztráció: kötelező ÁSZF-elfogadás, az időpont és a változat mentésével;
  - hírlevél: kötelező jelölőnégyzet;
  - gyorsítósáv: önkéntes hírlevél-jelölőnégyzet, és figyelmeztetés, hogy a komment mások számára is látható;
  - utánkövetés: kötelező hozzájárulás és figyelmeztetés a láthatóságra;
  - időpontfoglalás: adatkezelési tájékoztatás a foglaló felett.
- **Lábléc:** „FixYourBack Kft. · impresszum”.

A még hátralévő teendők (Calendly-jelölőnégyzet, ListaMester double opt-in, ranglista opt-in, éles backend, Mux-mérés) a teendőlista D pontjában vannak.

**Tesztelve:** ezeket a szakaszokat 2026.12.02-án utólag, a commitokból rögzítettük. Az akkori böngészős ellenőrzések részleteit a napló nem őrizte meg. A jelenlegi állapotra az `npm run build` (tsc -b + vite build) 2026.12.02-án hibamentesen lefut.

## 2026.12.02. — 768px-es nézet: dobozok és gombok sarkainak átvizsgálása, alkalom-fülsor koncentrikus sarka

Marci kérte a 768px-es nézet újraellenőrzését, különös tekintettel arra, hogy a dobozok és a bennük lévő gombok sarkai vizuálisan illeszkedjenek egymáshoz. A sötét témát rendben lévőnek jelezte.

**Átvizsgálás:** 768×1024-es nézetben, minden szerepkörrel (látogató, ÜF, GYT kiválasztott ügyféllel, SALES, admin) végignéztem az összes oldalt. Ehhez egy mérőszkriptet használtam, amely a beágyazott dobozok, illetve a dobozban és egy sorban álló vezérlők sarkait hasonlítja össze, és a fontosabb oldalakról képernyőképeket is készítettem. Két eltérés volt:
1. **GYT dokumentáció, tördelt alkalom-fülsor:** a 16px-es dobozban 4px-re ült a szintén 16px-es aktív gomb, ezért a gomb sarka kerekebb volt a dobozénál. **Javítva:** a `.auth-tabs--wrapped .auth-tab` sarka `calc(var(--radius-card) - 0.25rem)`, azaz 12px. A doboz 16px maradt, így a két ív párhuzamosan fut.
2. **Űrlapmezők:** a mezők sarka a Bootstrap alapértéke, 6px (`-sm` méretnél 4px), a gombok pirula alakúak, a dobozok sarka 16px. Sok helyen egy mező és egy pirulagomb áll közvetlenül egymás mellett (sales hozzárendelés, GYT utánkövetés, admin anyagok, dokumentáció beállításai), a hírlevél és a gyorsítósáv mezői viszont már pirula alakúak. Marci három változatról (8px, pirula, maradjon így) példaképet kért, és a **8px**-es változatot választotta (lásd lent).

A többi doboz–gomb párosítás rendben van: pirulagombok 16px-es dobozokban bőséges belső margóval, a sávok tetején koncentrikus fejlécek, a grafikonok 8px-es belső dobozai.

**Tesztelve böngészőben:** a dokumentáció alkalom-fülsorában élő méréssel 16px-es dobozt és 12px-es gombot kaptam. 768px-en és mobilon (375×812) is tördelt állapotban jelenik meg, világos és sötét módban is rendben. `npm run build` hibamentes.

**Mezősarkok egységesítése (Marci döntése: 8px):** a `components.css`-ben új szabály került be: `.form-control`, `.form-select` és a `-sm`/`-lg` méretek egységesen `var(--radius-sm)`, azaz 8px sarkot kapnak, a Bootstrap 6px-es (kis méretnél 4px-es) alapértéke helyett. Ezt a sima `<select>`-ek is megkapják, mert mindegyikük `.form-select` vagy `.form-control` osztályú. A változás kiterjed az állapotfelmérő `.form-select` kinézetű többválasztós triggerére is, amelynek nyitott paneljét eddig is 8px-es alsó sarok zárta, így a trigger és a panel sarka is összhangba került. A gombok pirula alakúak, a dobozok 16px-esek maradtak. A hírlevél és a gyorsítósáv regisztrációs mezője szándékosan pirula alakú maradt (a `.newsletter-fyb .form-control` specifikusabb szabálya).

**Tesztelve böngészőben:** élő méréssel 16 oldalon (látogató, admin, SALES, GYT) minden mező 8px-es lett, a hírlevél és a gyorsítósáv mezője 999px (pirula) maradt. A nyitott multiselect-trigger felső sarka 8px, az alsó 0. Képernyőképen megnéztem a sales hozzárendelés oldalt 768px-en világos módban, a GYT utánkövetés oldalt 768px-en sötét módban és az admin blog oldalt mobilon (375×812). Konzolhiba nincs, `npm run build` hibamentes.

## 2026.12.04. — Párhuzamos kapacitás (GYT és SALES)

Marci új funkciót kért: a gyógytornászok ügyfeleit egy idővonalon, sávokkal ábrázoló „párhuzamos kapacitás” nézetet a GYT és a SALES fiókba. A korábbi, ügyfélkezelő programban készült változatot csak ötletként használtuk, a design a honlap meglévő rendszerét követi.

**Tisztázó kérdések és Marci válaszai:**
- **Mihez viszonyul a kapacitás?** Csak az aktív (10 hetes) ügyfelekhez, az utánkövetés nem foglal helyet.
- **Sávhossz:** a sávok már az 1. konzultációtól „készen vannak”: 10 hét aktív, majd 14 hét utánkövetés. A sáv csak akkor hosszabbodik, ha egy lefoglalt alkalom az előzőhöz képest a szokásos 2 hétnél később van; a korábbra hozott alkalom nem rövidít. Az utolsó módosítás a 6. (záró) alkalom.
- **Megjelenés:** kétszakaszos sáv (aktív és utánkövetés), a lezárt ügyfelek szürkén.
- **Fizetetlen, de már hozzárendelt ügyfelek:** sehol nem jelennek meg.

**Elkészült:**
- **`src/lib/capacity.ts`:**
  - A sávok számítása: 1. alkalom = a kezdő időpont; a csúszás a 2 hetesnél hosszabb szünetek többletnapjainak összege. Az aktív szakasz vége az 1. alkalom + 70 nap + a csúszás, az utánkövetés vége ehhez képest + 98 nap.
  - Az állapot (aktív / utánkövetés / lezárt) a dátumokból jön, de a `programPhase` (`utankovetes`, `archivalt`) felülírja.
  - Itt tárolódik a SALES által beállított kapacitás is (localStorage `fyb-gyt-kapacitas`, fülek között szinkronban, alapérték 8, a demóban Nagy Rékánál 6).
- **`src/hooks/useCapacityRows.ts`:** az alkalmak dátumai a naptár tényleges konzultációiból (`getClientConsultations`) és a demó-előzményekből (`Client.demoConsultationDates`) jönnek. Az idővonalon csak a befizetett, az adott GYT-hez rendelt ügyfelek jelennek meg.
- **`src/components/CapacityTimeline.tsx`:**
  - Sorrend: aktív, utánkövetés, lezárt; a csoportok között vastagabb elválasztó van.
  - Az alkalmak karikái: teli = megtörtént vagy lefoglalt, halvány = a 2 hetes ritmusból vetített.
  - Piros vonal és „ma” címke jelzi a mai napot, a név alatt a szakasz vége, csúszásnál „+N nap” jelölés.
  - A doboz magassága pontosan az aktív sorokhoz igazodik. Az utánkövetettek és a lezártak a dobozon belül lefelé görgetve érhetők el, ezt az alsó, félig látszó sor jelzi.
  - Az idővonal vízszintesen görgethető, a név-oszlop és a fejléc tapad, nyitáskor a mai nap a látható sáv első harmadára kerül.
- **GYT „ügyfeleim”:** felül „ügyfeleim / párhuzamos kapacitás” váltókapcsoló. A kapacitás-nézetben az aktív, utánkövetésben lévő és lezárt ügyfelek száma, alatta az idővonal; a GYT csak a saját ügyfeleit látja.
- **SALES „hozzárendelések”:** új, harmadik fül: „párhuzamos kapacitás”. Benne GYT-nként külön doboz egymás alatt: a GYT színpöttye és neve, a kapacitás beállítása (0–30), az aktív ügyfelek és a szabad helyek száma („betelt” / „N fővel túllépve” jelzéssel), az utánkövetésben lévők száma és a következő felszabaduló hely dátuma, alatta az idővonal.
- **Demóadatok (`initialClients.ts`):**
  - 23 új, befizetett demóügyfél a mai naphoz relatív dátumokkal:
    - Kollé Gábor: 6 aktív (egy jövőben induló is);
    - Nagy Réka: 6 aktív, a kapacitása betelt;
    - Tóth Bence: 3 aktív;
    - mindenkinél utánkövetésben lévő és lezárt ügyfelek is, néhány alkalom csúszással.
  - Péter és Kovács Gábor is kapott korábbi alkalomdátumokat; Kovács Gábornál a 3. alkalom 3 hét után volt, így +7 nap csúszással.
  - Az új ügyfelek a tömb elején állnak, így a SALES (fordított sorrendű) ügyféllistájában a korábbi demóügyfelek maradnak felül.
- **Dokumentáció:** a `Fiókok és hozzáférések.md` GYT- és SALES-menüpontjai kiegészültek.

**Tesztelve böngészőben:**
- GYT és SALES nézet 768×1024-en, 1280×800-on és mobilon (375×812), világos és sötét módban.
- A doboz pontosan a 6 aktív sort mutatja, alatta félig látszik a következő. Lefelé görgetve megjelennek az utánkövetettek (Péter, Kovács Gábor +7 nap, Balázs Ildikó) és a lezártak (Lakatos Márk, Takács Éva).
- A számított dátumok egyeznek a kézi számítással: Molnár Kata aktív szakasza +7 nap csúszással a 35. napon ér véget.
- A SALES-nél a kapacitás átírása (8 → 5) azonnal frissítette a szabad helyeket („betelt, 1 fővel túllépve”), localStorage-ba mentődött, és az idővonal vízszintes görgetése nem ugrott vissza.
- Mobilon nincs vízszintes oldalgörgetés.
- Egy új demóügyféllel (Szabó Ádám) kiválasztva végigkattintottam a GYT ügyfélhez kötött oldalait: konzolhiba nincs.
- `npm run build` hibamentes.

**2. kör (ugyanaznap), Marci kérésére:** „demóügyfél nem kell. Lime legyen az aktív együttműködés színe, a másik pedig az utánkövetésé. Túl sok adat látszódik, ezeket vedd ki vagy rejtsd el. Közelebb legyenek a sorok egymáshoz. Felül legyenek a legfrissebb ügyfelek (legkésőbbi kezdési dátum).”
- **Demóügyfelek:** a 23 kapacitás-demóügyfél és a Nagy Rékánál beállított demó-kapacitás (6) kikerült, minden GYT alapértéke 8. Az idővonalon most csak a meglévő befizetett ügyfelek látszanak (Kollé Gábornál Péter és Kovács Gábor). Kettejük korábbi alkalomdátumai (`demoConsultationDates`) megmaradtak, mert ezek nem új demóügyfelek, csak a meglévők előzményei.
- **Színek:** az aktív együttműködés lime, az utánkövetés türkiz (`--cap-active` / `--cap-follow` változók), a lezárt szürke maradt.
- **Kevesebb adat:**
  - Eltűnt a név alatti dátumsor, a „+N nap” csúszás-jelölés, az alkalmak száma és a vetített (még le nem foglalt) alkalmak jele, valamint a fejléc „ügyfél” felirata. Egy sorban csak a név és a sáv látszik, a megtörtént vagy lefoglalt alkalmakat kis navy pötty jelzi.
  - A részletek (1. alkalom, a szakaszok vége, csúszás) a névre vagy a sávra mutatva buboréksúgóban jelennek meg.
  - A GYT-nézetből kikerült a darabszám-sor.
  - A SALES-dobozban csak „aktív”, „szabad hely” és a kapacitás-mező maradt. A következő felszabaduló hely dátuma csak betelt állapotban jelenik meg („betelt · ….-tól szabadul hely”).
  - A jelmagyarázat és a bevezető szöveg rövidebb lett.
- **Szorosabb sorok:** 44 helyett 28 px-es sorok, 12 px-es sávok, keskenyebb név-oszlop.
- **Sorrend:** felül a legfrissebb, azaz a legkésőbb kezdett ügyfél. A doboz az utolsó aktív sorig mindent görgetés nélkül mutat, legalább 2 sort, alatta fél sor jelzi, hogy van még.

**Tesztelve böngészőben:**
- A SALES-űrlapon felvettem egy befizetett tesztügyfelet (csak a böngésző memóriájában, frissítéskor eltűnt) a jövő hétfői időponttal.
- A kapacitás-fülön ő került felülre lime aktív sávval, alatta Kovács Gábor és Péter türkiz utánkövetéssel. Kollé Gábornál „aktív: 1, szabad hely: 7” jelent meg, Nagy Rékánál és Tóth Bencénél „még nincs befizetett ügyfele.”
- 768px-en világos és sötét módban, valamint mobilon (375×812) is rendben; a „ma” címke már nem fedi a hónap feliratát.
- Konzolhiba nincs, `npm run build` hibamentes.

**3. kör (ugyanaznap), Marci kérésére:** „kellenek a demó ügyfelek. Hetente nem kell függőleges sáv, elég havonta. A "Ma" felirat legyen kicsit feljebb, ne lógjon bele a hónapba”
- **Demóügyfelek vissza:** a 23 kapacitás-demóügyfél visszakerült (`initialClients.ts`, `capacityDemoClients`), a mai naphoz viszonyított dátumokkal.
  - Kollé Gábor: 6 aktív, 1 utánkövetés, 2 lezárt.
  - Nagy Réka: 6 aktív, 1 utánkövetés, 1 lezárt.
  - Tóth Bence: 3 aktív, 2 utánkövetés, 1 lezárt.
  - Nagy Réka demó-kapacitása újra 6, így nála látszik a betelt állapot. A többi GYT alapértéke továbbra is 8.
- **Rácsvonalak:** a heti függőleges vonalak helyett csak a hónapok elején fut végig egy vékony vonal (`.cap-month-line`).
- **„ma” címke:** a fejléc 42 px magas lett, a címke a fejléc tetejére került, így a hónapfelirat fölött marad, nem lóg bele.

**Tesztelve böngészőben:**
- GYT ügyfeleim → párhuzamos kapacitás, 768px, világos mód: felül a 6 aktív ügyfél, alattuk az utánkövetés és a lezártak. A rácsvonalak havonta futnak, a „ma” címke alja 9 px-re van a hónapfelirattól.
- SALES → párhuzamos kapacitás, 768px, sötét mód:
  - Kollé Gábor: „aktív: 6, szabad hely: 2”.
  - Nagy Réka: „betelt · 2026.12.08.-tól szabadul hely”.
  - Tóth Bence: „aktív: 3, szabad hely: 5”.
- Mobilon (375×812) a „ma” címke és a hónapfelirat nem fedi egymást, és nincs vízszintes túlcsordulás.
- `npm run build` hibamentes.

**4. kör (ugyanaznap), Marci kérésére:** „A gyt fiókban is nagyobb legyen a doboz, ne kelljen jobbra-balra görgetni. A névre kattinva két adat jöjjön fel popupban: együttműködés vége, utánkövetés vége”
- **Szélesebb doboz:**
  - A GYT „ügyfeleim” oldalán a párhuzamos kapacitás nézet a teljes szélességet kapja, mint a SALES kapacitás-fülén. A listanézet maradt 900 px.
  - Az idővonal a doboz szélességéhez igazodik: a napok szélessége a rendelkezésre álló helyből számolódik (eddig fix 4 px/nap volt).
  - Az idősáv már csak az ügyfelek sávjait fogja át (és a mai napot), a korábbi kötelező −10 hét / +26 hét ráhagyás nélkül.
  - Asztali nézetben és 768 px-en így nincs vízszintes görgetés. Csak akkor marad görgethető, ha 1,15 px/napnál jobban össze kellene nyomni (mobilon). Ilyenkor nyitáskor a mai nap a látható rész első harmadánál áll.
  - Keskeny hónapoknál a hónapcímkék kisebbek, a januári címke csak az évszámot mutatja („2027”). A pálya végén túllógó utolsó címke le van vágva, így nem okoz görgetést.
- **Popup a névre kattintva:**
  - A név gombbá vált. Kattintásra kis popup jelenik meg alatta (ha ott nincs hely, fölötte) két adattal: **együttműködés vége** és **utánkövetés vége**.
  - Máshová kattintva, Esc-re vagy újra a névre kattintva bezárul. Görgetéskor a névvel együtt mozog.
  - Ugyanez működik a SALES kapacitás-fülén is, mert közös a komponens.

**Tesztelve böngészőben:**
- GYT ügyfeleim → párhuzamos kapacitás: 768, 1024 (oldalsávval) és 1280 px széles nézetben nincs vízszintes görgetés, a hónapcímkék nem érnek egymásba, a „ma” címke 10 px-re van a hónapfelirattól.
- Mobilon (375×812) az idővonal görgethető, a mai nap a látható rész 30%-ánál áll. Sötét módban a popup Molnár Katánál a helyes dátumokat mutatta (2027.01.08. / 2027.04.16.).
- SALES → párhuzamos kapacitás, 1024 px: mindhárom GYT doboza görgetés nélkül elfér. A popup Lukács Gergőnél és Oláh Krisztinánál a lap görgetése után is a név alatt maradt, és Esc-re, illetve máshová kattintva bezárult.
- `npm run build` hibamentes.

**5. kör (ugyanaznap), Marci kérésére:** „A "ma" minden esetben a mező közepén legyen, ehhez alkalmazkodnak a sávok és a hónapok. sales fióknál a gyt neve mellett: "Szabad hely: x " ez legyen az első, a másik ké adat maradhat jobbra rendezve. Az "alkalom" pöttyök ne vékonyabbak legyenek a sávnál, hanem olyanok, mint a budapesti metrómegálló jelölések.”
- **„ma” középen:**
  - Az idővonal tartománya a mai naptól mindkét irányba ugyanannyi: a távolabbi sávvég + 1 hét ráhagyás, legalább 4 hét. Így a mai nap mindig a mező közepén áll, a sávok és a hónapok ehhez igazodnak.
  - Mobilon, ahol az idővonal görgethető, nyitáskor a látható rész közepére áll a mai nap (eddig az első harmadára).
- **SALES-doboz fejléce:** a GYT neve mellett elsőként a „szabad hely: x” látszik (betelt állapotban a „betelt · ….-tól szabadul hely”). Az „aktív” és a „kapacitás” jobbra rendezve maradt.
  - A felirat a projekt kisbetűs UI-szabálya szerint kisbetűs.
- **Alkalom-jelölők:**
  - A budapesti metrótérkép megállóihoz hasonló fehér kör vastag (3 px) sötét kerettel, 14 px átmérővel, így nagyobb a 12 px-es sávnál, és a sáv „átfut” rajta. Lezárt ügyfélnél a keret szürkészöld.
  - A jelmagyarázat jelölője is ilyen lett.
  - 16 px-es változatot is kipróbáltam, de 1024 px-en (oldalsávval) a kéthetente követő megállók egymásba értek.

**Tesztelve böngészőben:**
- SALES → párhuzamos kapacitás, 1024 px, világos mód: mindhárom dobozban a „ma” a mező 49,9%-ánál áll, nincs vízszintes görgetés, és a hónapcímkék nem érnek egymásba.
  - A név mellett Kollé Gábornál „szabad hely: 2”, Nagy Rékánál a piros „betelt · 2026.12.08.-tól szabadul hely” látszik. Jobbra az „aktív: 6” és a kapacitás-mező.
- GYT ügyfeleim → párhuzamos kapacitás, 1440 px, sötét mód: a „ma” középen, a fehér megálló-jelölők navy kerete jól elválik a lime és a menta sávtól.
- Mobilon (375×812) az idővonal görgethető, nyitáskor a „ma” a látható rész közepén (50%) áll.
- `npm run build` hibamentes.

**6. kör (ugyanaznap), Marci kérésére:** „a jelölők legyenek kisebbek telefonon, ne érjenek össze, és sötét módban türkiz színű legyen”
- **Telefonon kisebb jelölők:** 575 px alatt az alkalom-jelölők 10 px-esek, 2 px-es kerettel (asztali nézetben maradt a 14 px és a 3 px). A görgethető mobil-idővonalon a kéthetente követő alkalmak között így legalább 6 px hely marad. A jelmagyarázat jelölője is ugyanekkora.
- **Sötét mód:** a jelölők kerete türkiz (`--teal`, #008080), mert a navy keret beleolvadt a sötét háttérbe. Lezárt ügyfélnél a keret marad szürkészöld. Világos módban a keret navy maradt.

**Tesztelve böngészőben:**
- Mobilon (375×812), sötét módban, a GYT ügyfeleim → párhuzamos kapacitás nézetben:
  - a jelölők 10 px-esek, türkiz keretesek;
  - a legkisebb távolság két szomszédos jelölő között 6,1 px, egyik sem ér össze.
- 1280 px-en a jelölők 14 px-esek, sötét módban türkiz, világos módban navy kerettel; a legkisebb távolság itt 10,7 px.
- `npm run build` hibamentes.

**7. kör (ugyanaznap), Marci kérésére:** „amikor egy sorra ráviszem az egeret, akkor az egész sor halványan legyen kijelölve, hogy könnyebb legyen egybeolvasni a nevet a sávval.”
- **Sor-kiemelés:**
  - Egérrel egy sorra mutatva a név-cella és a sáv területe is halvány elsődleges színű (teal, sötét módban menta) tintát kap, 8% átlátszósággal. Így a név és a sáv egyben olvasható.
  - Ugyanez a kiemelés látszik akkor is, amíg az adott név popupja nyitva van.
  - A ragadós név-cellánál a tint a felület színére van rétegezve, így vízszintes görgetéskor (mobilon) a cella átlátszatlan marad.
  - A közös komponens miatt a SALES kapacitás-fülén is így működik.

**Tesztelve böngészőben:**
- GYT ügyfeleim → párhuzamos kapacitás, asztali nézet, világos mód:
  - a Németh Zsófia sávjára mutatva csak az ő sora kapott halvány teal kiemelést, a név-cellán és a sávon egyformán;
  - a többi sor háttere átlátszó maradt.
- Sötét módban a Molnár Kata sorára mutatva a menta tint halványan, de jól láthatóan kiemeli a sort.
- `npm run build` hibamentes.

**8. kör (ugyanaznap), Marci kérésére:** „legyen az a szabály, hogy legalább 10 sort mindig mutasson a kapacitás, és ha ennél több az aktív, akkor annyit, hogy csak az aktívak legyenek benne”
- **A doboz magassága:** legalább 10 sort mutat görgetés nélkül (ha van ennyi ügyfél; ha kevesebb, mindet). Ha 10-nél több az aktív ügyfél, a doboz pontosan az utolsó aktív sorig ér, így csak az aktívak férnek bele.
  - Eddig a szabály „az utolsó aktív sorig, legalább 2 sor” volt.
- **A fél sor:** a 10 soros esetben, ha van még sor, alul továbbra is egy fél sor jelzi, hogy lefelé görgethető. Ha 10-nél több az aktív ügyfél, ez a fél sor elmarad, hogy ne lógjon be nem aktív ügyfél.
- Új állandó: `MIN_VISIBLE_ROWS = 10` (`CapacityTimeline.tsx`).

**Tesztelve böngészőben:**
- SALES → párhuzamos kapacitás, asztali nézet:
  - Kollé Gábornál 11 sor van: 10 látszik, alatta fél sor, a doboz görgethető.
  - Nagy Rékánál (8 sor) és Tóth Bencénél (6 sor) minden sor görgetés nélkül látszik.
- A „10-nél több aktív” esetet a demóadatokban egyik GYT sem éri el (legfeljebb 6 aktív ügyfél van), ezt az ágat a kód alapján ellenőriztem.
- `npm run build` hibamentes.

## 2026.12.04. — Saját időpontfoglaló a Calendly helyett

**Marci kérése:** „Most kimegyünk a főoldalra, és tervezünk egy új időpontfoglaló UI designt, a mostani Calendly helyett. Nézd meg az éles felületen: fixyourback.hu/idopontfoglalo Itt van beágyazva a Calendly modulja. Ugyanilyen kinézetet szeretnék, csak saját színekkel. A logika is ugyanez legyen: először időpont kiválasztása, utána adatok (email, telszám kötelező, plusz 10 előszűrő kérdés megválaszolása, majd küldés). Belülről ez egy sales-hez kötött funkció: a sales be tudja állítani a kérdéseket (szabad beviteli mező, vagy több opcióból választós), be tudja állítani, hogy milyen idősávokban legyen szabad időpont, hogy folyamatosan nyíljanak meg újak, hogy hány nappal "lát előre" a naptár és mi az a legrövidebb idő, ami még foglalható (pl máról holnapra igen, de mostantól két órányira nem).”

**Egyeztetés (Marci döntései):**
- A beállítások új SALES-menüpontba kerülnek („időpontfoglaló”).
- A szabad idősávok heti ismétlődő sávok, a sávból óránként nyílik időpont.
- A név, az e-mail és a telefonszám is kötelező.
- Kérdéstípusok: szabad szöveg vagy több opcióból egyet választós; legfeljebb 10 kérdés. Induláskor az éles Calendly 9 kérdése töltődik be.

**Az éles Calendly felépítése (megnézve, foglalás nélkül):**
- Bal oldalt a konzultáció adatai, középen a havi naptár, a foglalható napok halvány körrel.
- Napra kattintva jobbra megjelennek az időpontok; egy időpontra kattintva mellette a „Next” gomb.
- Ezután az űrlap: név, e-mail, telefon (+36) és 9 kérdés (7 szöveges, 2 választós).

**Mi változott:**
- **Nyilvános foglaló (`BookingWidget.tsx`, az /idopontfoglalas oldalon a Calendly-helyőrző helyett):**
  - Ugyanaz a felépítés saját színekkel. A foglalható nap halvány teal kör, a kiválasztott nap teli teal kör, a mai nap alatt kis pötty.
  - Az időpontok pirula alakú gombok; a kiválasztott időpont kettéválik: szürke időpont + teal „tovább”.
  - 2. lépés:
    - a bal oszlop tetején vissza-gomb jelenik meg, alatta a kiválasztott időpont (pl. „14:20–15:05, 2026. december 8., kedd”);
    - az űrlap mezői: vezetéknév, keresztnév, e-mail, telefonszám (mind kötelező), a SALES által beállított kérdések, valamint egy kötelező hozzájárulás az egészségügyi válaszok kezeléséhez (az Adatkezelési tájékoztató 4.8. pontjára mutat).
  - Ellenőrzés küldéskor:
    - hiányzó vagy hibás mezőnél piros jelzés és szöveg, a fókusz az első hibás mezőre ugrik;
    - a foglaló újra ellenőrzi, hogy az időpont még szabad-e; ha közben betelt, visszavisz a naptárhoz, a kitöltött adatok megmaradnak.
  - 3. lépés: lime pipás visszaigazolás az időponttal.
  - Telefonon az oszlopok egymás alá kerülnek. Nap kiválasztásakor a foglaló odagörget az időpontokhoz, ha azok nem látszanak.
- **A foglalás útja:** a beküldött foglalás a SALES „hívásaim” listájába kerül „új” jelzéssel, a válaszokkal együtt (ugyanott, ahol eddig a Calendly-válaszok látszottak).
- **Kínálatból kieső időpontok:** a már meglévő hívással átfedő (45 percen belül kezdődő) időpont nem foglalható.
- **SALES → időpontfoglaló (új menüpont, `SalesIdopontfoglalo.tsx`):**
  - **idősávok** fül:
    - előrelátás napban (alapból 14) és legrövidebb foglalható idő órában (alapból 12);
    - összesítő: „most N szabad időpont foglalható…”;
    - heti sávok naponként: kis címkék „14:20–17:20 · 3 időpont”, ×-szel törölhetők, „+ sáv” gombbal adhatók hozzá. 45 percnél rövidebb sáv nem vehető fel.
    - kivételnapok dátumválasztóval.
  - Alapértelmezett sávok: hétfő–szerda 14:20–17:20 (az éles Calendly 14:20 / 15:20 / 16:20-as időpontjai), csütörtök 09:00–12:00.
  - **kérdések** fül:
    - kérdésenként szöveg, típus (szabad szöveg / választós), kötelező-e, sorrend (↑ ↓), törlés megerősítéssel;
    - választósnál a lehetőségek listája, „+ lehetőség” gombbal bővíthető;
    - figyelmeztetés üres kérdésnél, illetve ha kettőnél kevesebb a kitöltött lehetőség. Ezek nem jelennek meg a foglalóban.
    - Az „+ új kérdés” gomb 10 kérdésnél letiltódik.
  - Minden módosítás azonnal érvényes (localStorage, `BookingContext.tsx`), a nyilvános foglaló azonnal követi.
- **Logika:** `src/lib/booking.ts`. A hívás 45 perces, egy sávon belül óránként nyílik időpont, amíg a hívás belefér.
- **Calendly-hivatkozások a felületen:**
  - a sütisáv és a beállításai már nem említik a Calendlyt (első féltől származó foglalóhoz nem kell hozzájárulás);
  - a „hívásaim” leírása és a hívás-popup „foglaláskori válaszok” címe Calendly nélkül szerepel.
- **Nem változott:** az Adatkezelési tájékoztató és a Cookie-tájékoztató szövege. Élesítés előtt ezekből ki kell venni a Calendlyt mint adatfeldolgozót.

**Tesztelve böngészőben:**
- Nyilvános foglaló, 1280 px, világos mód:
  - december 7–10. és 14–17. foglalható;
  - kedd (8.) → 14:20 / 15:20 / 16:20, a 14:20 kettéválik „tovább” gombbal;
  - üres beküldésnél 13 hibás mező, a fókusz a vezetéknévre ugrott;
  - kitalált tesztadatokkal (helyi prototípusban) a beküldés után visszaigazolás jelent meg.
- SALES → hívásaim → naptár: a tesztfoglalás kedd 14:20-nál megjelent, az „új” számláló 3-ra nőtt. A foglalóban ez az időpont és a hétfői, egy meglévő 14:00-s hívással átfedő 14:20 is eltűnt.
- SALES → időpontfoglaló:
  - péntekre 09:00–09:30 sáv: „a sáv legalább 45 perces legyen”; 09:00–11:00 → „2 időpont”, az összesítő 22-ről 26-ra nőtt;
  - december 9. kivételnapként → 23; a 10. kérdés felvétele után a gomb letiltódott (10/10);
  - a 10. kérdést választósra állítva a nyilvános űrlapon is megjelent.
- 100 órás legrövidebb foglalható idővel (péntek 13:46-kor) a hétfő és a kedd kiesett, visszaállítva újra megjelentek.
- Telefonon (375×812), sötét módban: az oszlopok egymás alatt, a „tovább” gomb és az űrlap rendben, nincs vízszintes túlcsordulás; a SALES-oldal is rendben.
- `npm run build` hibamentes. A tesztbeállításokat a böngészőből töröltem.

**Javítás (ugyanaznap), Marci jelzésére:** „nem láttam, hogy a beküldött foglalásom bekerült volna a sales új időpontjai közé. Ha nem fontos nem erőltetjük”
- **Ok:**
  - A beküldött foglalás csak a memóriában élt, így újratöltés vagy másik fülön történő SALES-belépés után elveszett.
  - A „hívásaim” a „mai hívások” nézettel nyílik, ez pedig csak a mai napra szóló hívásokat listázza. A jövőbeli foglalás csak a naptárnézet adott hetén és az „új” számlálóban látszik.
- **Javítás:**
  - A foglalón érkezett hívások (`call-foglalo-…` azonosító) localStorage-be is mentődnek (`fyb-foglalo-hivasok`), így újratöltés után is megmaradnak.
  - A SALES-oldali módosítás (pl. pozitív elbírálás) és törlés is mentődik.
  - Ha a foglalás egy másik fülön érkezik, a már nyitott SALES-fülön is azonnal megjelenik.

**Tesztelve böngészőben:**
- Kitalált tesztadatokkal foglalás december 15-re, majd teljes újratöltés és SALES-belépés.
- A „hívásaim” „új” számlálója 3 lett (2 demó + az új), a naptárnézetben a 15-i héten megjelent Próba Pál.
- A tesztadatokat a böngészőből töröltem; `npm run build` hibamentes.

**Kontraszt-ellenőrzés sötét módban (ugyanaznap), Marci kérésére:** „ellenőrizd sötét módban is, hogy a feliratok mindenhol kontrasztosak maradjanak”

Minden oldalon mértem a szöveg és a mögötte ténylegesen látszó háttér kontrasztját (WCAG AA: 4,5:1, nagy szövegnél 3:1). A letiltott gombok ez alól kivételek.

Az érintett oldalak:
- a nyilvános oldalak;
- az ÜF-, GYT-, SALES- és admin-fiók minden menüpontja;
- a GYT ügyfélhez kötött oldalai, a párhuzamos kapacitás és a név-popupja;
- a hívás-popup és az új időpontfoglaló mindhárom lépése, a hibás űrlapállapottal együtt.

**Javítva:**
- **Hibaszövegek sötét módban:** a piros (#C15B4A) a navy felületen ~2,4:1 volt. Sötét módban világosabb lazacszínt kap (#F2907E), a Bootstrap „kötelező mező” felirata és kerete is ezt használja. A piros hátterű elemeken (törlés-gomb hover, „módosítva” jelvény, a kapacitás „ma” címkéje) a szöveg sötét módban navy lett.
- **Űrlap-segédszövegek (`.form-text`):** a Bootstrap alapszürkéje helyett a téma halvány szövegszínét kapják (sötét módban 1,24:1 volt).
- **Időpontfoglaló naptár:** a nem foglalható napok 60%-os áttetszősége miatt a napszámok sötét módban beleolvadtak a háttérbe. Az áttetszőség megszűnt, a különbséget a foglalható napok színezett háttere adja.
- **SALES → hívásaim → naptár:** a sávfeliratok sötét módban 1,7–2,0:1-esek voltak.
  - A „nem jelent meg” sárga sávon navy szöveg jelenik meg.
  - A múltbeli és a jövőbeli sávon világos módban fehér, sötét módban navy a szöveg.
- **Belépés → „elfelejtett jelszó”:** a Bootstrap alapkékje maradt rajta (sötét módban 2,6:1). Mindkét témában a márka linkszíne lett (`--bs-link-color`).
- **Világos módban is:** a „visszajelzések” videódobozainak YouTube-hozzájárulás feliratát a fekete videókereten szinte nem lehetett olvasni (az „engedélyezem és betöltöm” gomb 1,4:1 volt). A dobozban most világos a szöveg, menta a link, és a gombnak látható kerete van.

**Nem javítva (tudatosan):**
- Világos módban a SALES-naptár múltbeli sávjában a fehér szöveg 4,3:1-es (a határ 4,5:1). Ez a GYT-színpaletta színe, amelyet több helyen is használunk, ezért a módosítása külön design-döntés.
- Az Eredménylap „túlsúly” címkéjét a mérés gyengének jelezte, de a valóságban rendben van: a mérő nem számol a `brightness(1.25)` szűrővel, amellyel a tényleges arány ~4,7:1.

**Tesztelve böngészőben:**
- Sötét módban, asztali nézetben a javítások után minden oldal hibátlan lett:
  - a nyilvános oldalak;
  - az ÜF-oldalak (9);
  - a GYT-oldalak (11, a kapacitással és a popuppal együtt);
  - a SALES-oldalak (4, minden füllel és a hívás-popuppal);
  - az admin-oldalak (4).
- A foglaló hibás űrlapállapotában a „kötelező mező” feliratok jól olvashatóak.
- Telefonon (375×812), sötét módban a foglaló, a SALES-oldalak és a belépés is rendben van.
- Világos módban visszaellenőriztem a módosított oldalakat: nincs romlás, a videódobozok olvashatók.
- `npm run build` hibamentes. A tesztadatokat a böngészőből töröltem.

## 2026.12.04. — Játék: jutalmazási logika (tervezés, még nincs UI)

**Marci kérése:** „A fejezet munkaneve: játék. Cél: ügyfelek jutalmazása minden elért mérföldkő után. Először még ne építs semmit, hanem gondolkozzunk a logikáján. Szeretném, ha olyan lenne, mint a Strava, ami bármilyen kis előrelépésre is ad valami jutalmat, jelvényt.”

**Egyeztetett döntések** (a teljes szabálykönyv: `Játék – logika.md`):
- **Két pálya:**
  - a tünetek javulása csak jelvényt ér, pontot nem, és nincs benne verseny;
  - a teljesítmény (torna, nem hajolás, kitöltés) pontot és jelvényt ér.
- **Edzés:** tünet nélkül minél több, annál jobb. A tünetes edzés mínuszpont, és az izomláz is tünet.
- **Nincs pihenőnap.** A sorozatba minden edzésnap beszámít, a tünetes is.
- **Tünetmentes nap:** intenzitás 0 és időtartam „nincs”.
- **Kiindulópont:** az első checklistben rögzített nap.
- **Nem hajolás:** 50% alatt kifejezetten rossz, 70% közepes, 80% jó, 90% nagyon jó, 90% fölött „king”.
- **Mínusz:** a napi és a heti pontszám is lehet negatív („nem stagnálunk, hanem romlunk”).
- **Verseny:**
  - önkéntes, álnévvel;
  - heti pontszám, amelyből az első 3 látszik;
  - örök ranglista rekordonként külön listákkal;
  - a pont csak dicsőség, nem váltható be.
- **Megjelenés:**
  - az eredményeim oldal része;
  - az új jelvény a képernyő közepén jelenik meg, és 1 mp után „berepül” az eredményeim menüpontba.
- **GYT:** nem kap értesítést, de rálát az ügyfele mérföldköveire.

Kód nem változott, csak tervezési dokumentum készült.

**Kiegészítés (ugyanaznap), Marci döntése:** „30 nap után, de előtte is ünnepeljük meg a pl. 1. Tünetmentes napod!”
- A „tünetem elmúlt” jelvény 30 egymást követő tünetmentes nap után jár.
- Az odáig vezető lépcsőket is ünnepeljük: az első tünetmentes napot, majd a 3, 7 és 14 napos tünetmentes sorozatot.
- A jelvények kinézete, a pontszámok finomhangolása és a GYT-nézet helye a UI-tervezésnél dől el.

## 2026.12.04. — Játék: jelvények, pontok és verseny (UI)

**Marci döntései a UI-tervezésnél:**
- „címerpajzs alakú jelvényt akarok”: a négy bemutatott formából az 1-es, klasszikus pajzs lett az alap, a csúcsjelvények koronás pajzsot kapnak.
- Az ikonokat én rajzolom, ideiglenesen.
- Az eredményeim oldal fülekre bomlik.
- A GYT „checklist alatt” látja a jelvényeket.

**Mi változott:**
- **Logika (`src/lib/jatek.ts`):**
  - A pontok és jelvények a checklist-bejegyzésekből számolódnak, külön tárolt pont nincs.
  - Két pálya: a teljesítmény pontot és jelvényt ér, a tünet csak jelvényt.
  - A pontértékek a `Játék – logika.md` 4. pontja szerint, a sorozat-bónusz a napok kétszerese, a szintlépés +50.
- **Pajzs (`JelvenyPajzs.tsx`):**
  - lime a teljesítmény, türkiz/menta a tünet, szaggatott körvonal a még meg nem szerzett jelvény;
  - a csúcsjelvények (365 nap, „tünetem elmúlt”) koronásak.
- **Eredményeim (`EredmenyeimOldal.tsx`):** fülek (állapotfelmérő / jelvényeim / verseny), a fül az URL-ben (`?ful=`).
  - **jelvényeim:**
    - heti pont, összes pont és sorozat;
    - jelvénytár haladásjelzővel, lépcsős sorozatokból alapból csak a következő zárolt jelvénnyel;
    - leírás kattintásra;
    - a heti pontok naponta, tételesen, és a rekordok.
  - **verseny:**
    - csatlakozás álnévvel, ellenőrzéssel (3–20 karakter, foglalt álnév nem választható);
    - heti dobogó és saját helyezés;
    - örök ranglista a rekordokra;
    - a többi versenyző demóadat.
- **Ünneplés (`JelvenyUnneples.tsx`):**
  - Az új jelvény a checklist mentése vagy szintlépés után középen felugrik, 1 mp-ig áll, majd összezsugorodva az eredményeim menüpontba repül.
  - Telefonon a menü-gombba repül.
  - Több jelvény egymás után jön, és kattintásra azonnal továbbrepül.
  - A menüponton lime számláló, a menü-gombon pötty jelzi a meg nem nézett jelvényeket. A menüpont ilyenkor egyenesen a jelvényeim fülre visz, ahol az új jelvények „új!” jelölést kapnak.
- **GYT → checklist:** a diagramok alatt az ügyfél pontjai és jelvényei, csak olvashatóan, verseny és értesítés nélkül. Ha az ügyfél még nem töltött ki checklistet, ezt egy rövid szöveg jelzi.
- **Saját döntések (Marci jóváhagyására):**
  - A rekordokért nem jár külön jelvény (különben minden új csúcsnál felugrana egy). A rekordok listában és az örök ranglistán látszanak.
  - Az örök ranglistán mindenki szerepel.
- Dokumentáció: `Játék – logika.md` (7. pont: UI) és `Fiókok és hozzáférések.md` (eredményeim, GYT checklist, adattárolás).

**Tesztelve böngészőben:**
- **Péter demóadataival:**
  - 2 teljesítmény- és 7 tünetjelvény (pl. első javulás, intenzitás −50%, 1. tünetmentes nap);
  - heti 20, összes 7 pont;
  - 6 napos sorozat.
- **Mai kitöltés** (1 tünet nélküli edzés, 95% nem hajolás) mentése után:
  - Felugrott a „7 napos sorozat”, majd az „első king nap”, mindkettő középről a menüpontba repült (mért útvonal: 512,327 → 151,554).
  - A menüponton „2” pötty jelent meg, a pontok 56/43-ra nőttek (+2 kitöltés, +10 edzés, +10 king, +14 sorozat-bónusz).
  - A szintlépés „2. szint” jelvényt adott.
- **Javított hibák a tesztelés közben:**
  - A második jelvény az első repülés végpontjáról „visszarepült”. Most minden jelvény friss elemként jelenik meg.
  - Az „új!” jelölés fejlesztői módban azonnal eltűnt. Most a fül megnyitásakor készült pillanatkép adja.
- **Verseny:** a foglalt álnév („gerincbajnok”) hibát adott, a „Derekas Péter” csatlakozott, a saját helyezés 8. lett 11 versenyzőből.
- **Kontraszt:**
  - Világos módban a mínuszpont-szín (4,3:1) és a saját sor helyezésszáma (4,48:1) sötétebb lett.
  - Utána a jelvényeim és a verseny fül világos és sötét módban is hibátlan.
- **Telefonon (375×812):**
  - a fülek kiférnek, nincs vízszintes túlcsordulás;
  - a „6 nap” sorozat-érték egy sorban marad;
  - a jelvény a menü-gombba repül (188,349 → 315,67), és azon megjelenik a pötty.
- **GYT → checklist:** Péternél a jelvények és pontok harmadik személyű részletekkel látszanak, Tóth Eszternél az üres állapot jelenik meg.
- **Összesítés:** a konzolban nincs hiba, `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.04. — Játék: king nap edzéshez kötve, új hero nap

Marci kérése: „a king nap: kell hozzá, hogy aznap 1 edzés is legyen legalább. hero nap: legalább 3 edzés/nap, és 95% fölötti nem hajolás”. A pontosító kérdésekre adott válaszai: csak a tünet nélküli edzés számít; 90% fölött edzés nélkül +6 jár (mint 90%-nál); a hero nap plusz pontot, jelvényeket és örök ranglista-rekordot kap; a hero nap +20 pontot ér.

- **King nap:** 90% fölötti nem hajolás és aznap legalább 1 tünet nélküli edzés, +10 pont.
- **Hero nap:** 95% fölötti nem hajolás és aznap legalább 3 tünet nélküli edzés, +20 pont. A hero nap egyben king nap is, de a pont nem adódik össze.
- **90% fölött, tünet nélküli edzés nélkül:** „nagyon jó”, +6 pont.
- **Új jelvények:** „első hero nap” és „7 hero nap egymás után”, csillag ikonnal. A king-jelvények leírása is említi az edzést.
- **Új rekord:** „leghosszabb hero-sorozat” a jelvényeim fülön és az örök ranglistán (a demó-versenyzőknek is kitalált értékkel).
- A heti pontok tételes listájában a nem hajolás mellett zárójelben látszik, ha king vagy hero nap volt.
- Dokumentáció: `Játék – logika.md` (4.2 táblázat, 5.1 jelvények, 6.2 rekordok).

**Tesztelve böngészőben:**
- **Számítás (közvetlenül a logikán):**
  - 95% edzés nélkül +6;
  - 92% 1 tünet nélküli edzéssel king (+10);
  - 97% 2 tünet nélküli és 1 izomlázas edzéssel csak king (+10);
  - pontosan 95% 3 tünet nélküli edzéssel csak king (+10);
  - 96% 3 tünet nélküli edzéssel hero (+20);
  - 99% csak tünetes edzéssel +6.
- **Péterként a checklistben** (3 tünet nélküli edzés, 97% nem hajolás) mentés után sorban felugrott: 2× egy nap, 3× egy nap, 7 napos sorozat, első king nap, első hero nap.
- **Jelvényeim fül:**
  - a heti pontoknál „nem hajolás +20 (hero)”;
  - a rekordok között a hero-sorozat 1 nap;
  - a hero pajzs világos és sötét módban is jól olvasható.
- **Verseny telefonon (375×812):** a „leghosszabb hero-sorozat” lista megjelenik, a saját sor kiemelve, nincs vízszintes túlcsordulás.
- **Összesítés:** a konzolban nincs hiba, `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.04. — Játék: új álnév-placeholder a versenyben

Marci kérése: „versenynél az álnév placeholder legyen: SziaUram!”

- A verseny fül álnév-mezőjének helyőrzője „pl. Gerincőr” helyett „SziaUram!”. Ugyanez látszik az álnév módosításakor is, ha a mezőt kiürítik.

**Tesztelve böngészőben:** Péterként az eredményeim → verseny fülön az üres álnév-mezőben „SziaUram!” látszik. `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.04. — Játék: egyszerre szerzett jelvények együtt jelennek meg

Marci kérése: „ha egy nap több jelvényt is szerez, akkor egyszerre jelenjenek meg a képernyőn egymás mellett, középen és kicsit nagyobb méretben az értékesebb.” A pontosító kérdésekre adott válaszai: a teljesítmény-jelvény értékesebb, mint a tünet-jelvény; több jelvénynél csak a címek látszanak.

- Az egy mentéssel szerzett jelvények egy csoportban jönnek, és egyszerre jelennek meg egymás mellett. Fent „gratulálunk! N új jelvény”, minden pajzs alatt a jelvény címe.
- A legértékesebb középen áll, kb. másfélszer akkora, mint a többi. A többi értékesség szerint csökkenő sorrendben, felváltva jobbra-balra.
  - Értékesség: koronás > teljesítmény > tünet, egy csoporton belül a nehezebben elérhető előbb.
- 1 mp után mind együtt repülnek az eredményeim menüpontba (telefonon a menü-gombba), és kattintásra is azonnal indulnak.
- Egyetlen jelvénynél a korábbi nézet marad, leírással.
- Keskeny képernyőn sok jelvénynél a pajzsok és a címek kisebbek, és sűrűbben állnak, így egy sorban elférnek.
- Dokumentáció: `Játék – logika.md` (7.1, új jelvény).

**Tesztelve böngészőben:**
- **Asztali nézet, világos mód:**
  - Péterként 3 tünet nélküli edzéssel és 97% nem hajolással mentve az 5 új jelvény egyszerre jelent meg.
  - Sorrend: 2× egy nap · 7 napos sorozat · **első hero nap** (középen, 150 px) · első king nap · 3× egy nap (102 px).
  - Repülés végén mind az öt pajzs az eredményeim menüpont közepén állt meg (130, 575). A rejtett böngészőpanel miatt az átmenetet a végére léptetve mértem.
- **Telefonon (375×812), sötét mód:**
  - Első változatban a szűk címkében a „sorozat” szó kettétört. Javítva: keskeny elrendezés, szón belüli törés nélkül.
  - Utána a középső pajzs 89 px, a többi 57 px helyen áll, egyik cím sem lóg ki, a sor 341 px széles.
  - Mind az öt pajzs a menü-gombba repült (328, 39).
- **Egyetlen jelvény** (szintlépés, „2. szint”): a korábbi nézet jelent meg, leírással.
- **Összesítés:** a konzolban nincs hiba, `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.04. — Verseny: kategória-dobozok az örök ranglistán

Marci kérése: „a verseny kategóriáit rendezd át másképp, mindegyik dobozban legyen, a dobozon legyen az adott kategória jelvénye, és mindegyik egyszerre az első 5 nevet mutassa + még egy sorba az adott ügyfél értékét, és azt, hogy ő hányadik a sorban. (a többi nevet nem mutatjuk, nincs görgetés)”. A pontosító kérdésekre adott válaszai: a heti dobogó marad; a saját sor csak akkor jelenik meg külön, ha az ügyfél nincs az első 5-ben.

- Az örök ranglista 6 kategóriája külön dobozokban áll: telefonon egymás alatt, tableten 2, széles képernyőn 3 oszlopban.
- A doboz fején a kategória jelvénye (pajzs, felirat nélkül, középre tett ikonnal) és a kategória neve.
  - Ikonok: edzés-sorozat → láng, legjobb hét → naptár, tünet nélküli edzés egy napon → súlyzó, king-sorozat → korona, hero-sorozat → csillag, összes pont → új serleg ikon.
- Mindegyik doboz az első 5 nevet mutatja. Ha az ügyfél nincs köztük, „⋯” után egy kiemelt sorban a saját helyezése és értéke. Ha köztük van, csak a listában van kiemelve.
- A többi név nem látszik, nincs görgetés. A heti dobogó változatlan.
- Dokumentáció: `Játék – logika.md` (7.1, verseny).

**Tesztelve böngészőben:**
- **Asztali nézet, világos mód:**
  - Péterként („SziaUram!” álnévvel) mind a 6 doboz megjelent jelvénnyel, 2 oszlopban.
  - Mindegyikben 5 név, alattuk a saját sor (pl. edzés-sorozat: 10. hely, 6 nap; legjobb heti pontszám: 11. hely, 20 pont).
- **Telefonon (375×812), sötét mód:** a dobozok egymás alatt, teljes szélességben, a pajzsok és a kiemelt saját sor jól olvasható, nincs vízszintes túlcsordulás.
- **Összesítés:** `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.04. — Játék: a jelvény kattintásig marad, sötétebb háttér

Marci kérése: „amikor megkapja a jelvényt, akkor maradjon a képernyőn addig, míg rá/ mellé nem kattint. Nagyobb legyen a kontraszt a háttér és a jelvények háttere között (háttér jobban elsötétüljön)”

- Megszűnt az 1 mp-es automatikus továbblépés. Az új jelvény (vagy jelvénycsoport) addig marad középen, amíg az ügyfél rá vagy mellé nem kattint, illetve koppint. Utána repül a menübe, mint eddig.
- Billentyűzettel is tovább lehet lépni (Enter, szóköz, Esc). Megjelenéskor a fókusz az ünneplő rétegre kerül.
- Alul halvány tipp: „kattints bárhová a folytatáshoz”, érintőképernyőn „koppints bárhová a folytatáshoz”.
- A háttér sokkal sötétebb (86%-os, majdnem fekete takarás, enyhe elmosással), így a lime pajzsok és a címkék erősen kiválnak.
- Dokumentáció: `Játék – logika.md` (7.1, új jelvény).

**Tesztelve böngészőben:**
- **Asztali nézet, világos mód:**
  - Péterként 5 jelvényt szerezve a réteg 4 mp után is fent volt, a fókusz rajta, a tipp „kattints…”.
  - A jelvények melletti üres területre kattintva a menübe repültek, a réteg eltűnt.
- **Telefonon (375×812), sötét mód:**
  - Szintlépésnél a „2. szint” 3 mp után is fent volt, a tipp „koppints…”.
  - Esc-re eltűnt, a menü-gombon megjelent a pötty.
- **Összesítés:** a konzolban nincs hiba, `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Játék: a 12 szintes program íve (hero → king → legend, szintlépési üzenetek, idővonal)

Marci kérése: „a játék logikát dolgozzuk kicsit át. Az a cél, hogy végig a 12 szinten keresztül, vagyis a 10 hét együttműködés és a 14 hét utánkövetés alatt végig motiváltan tartsuk. 2 hetente van szintlépés. Ezekhez külön lehetne gratuláló üzenet. Még egy jelvénynév eszembe jutott: Legend. Sorba rakva érték szerint növekvő: hero, king, legend. Találjunk ki hozzá logikát.” A javaslatomra adott válaszai: a hero és a king megcserélve; legend = teljes szint (A változat); szint-érem nincs; a gratuláló üzeneteket én írom meg tervezetként; a sorozat-lépcsők a programhoz igazítva, és a szintlépés-pont emelkedik; „és legyen egy idővonal, ahol követni is tudja”.

- **Hero és king csere:**
  - **hero nap:** 90% fölötti nem hajolás + legalább 1 tünet nélküli edzés, +10;
  - **king nap:** 95% fölötti nem hajolás + legalább 3 tünet nélküli edzés, +20.
  - A jelvények, a rekordok és a demó-versenyzők értékei is megcserélve.
- **Legend szint (új):**
  - Akkor jár, ha egy szint első 14 napjának mindegyike legalább hero nap. +100 pont.
  - Szintenként egyszer szerezhető: első legend szint, 2 … legend szint, az utolsó („minden szint legend”) koronás. Ha a szint 14 nap előtt véget ér, az a szint nem lehet legend.
- **Sorozat-lépcsők:** 3 / 7 / 14 / 21 / 30 / 60 / 90 / 120 / 168 nap. A 168 napos („a teljes program minden napján”) koronás, a 180 és 365 napos megszűnt.
- **Szintlépés-pont:** 40 + 10 × szint (2. szint 60 … 12. szint 160), a korábbi fix 50 helyett.
- **Szintlépési üzenetek** (új `src/data/szintUzenetek.ts`, tervezet Marci javítására):
  - minden szintre saját üzenet, kiemelt a 6. (önálló folytatás), az utolsó előtti és az utolsó szint;
  - plusz záróüzenet a program végén.
- **Szintlépés ünneplése:** a szint jelvénye alatt a gratuláló üzenet és „a(z) N. szinted számokban” (edzésnap, tünet nélküli edzés, átlagos nem hajolás, pont).
- **Program teljesítve (új, koronás):** az utolsó szint 14. napjának kitöltésekor jár, záróüzenettel és a program összesítésével.
- **Idővonal (új fül az eredményeim oldalon):**
  - fent: szint, hét és legend-szám, valamint a program haladássávja, rajta jelölve az együttműködés vége;
  - alatta az együttműködés és az utánkövetés szakasza, a szintek sorban, a végén a cél;
  - lezárt szintnél számok és legend-jelölés;
  - aktuális szintnél a napok, a pontok és a legend-esély;
  - jövőbeli szintnél a várható dátum;
  - az elért szinteknél a szintlépési üzenet visszaolvasható.
- Telefonon az eredményeim 4 füle szűkebb pirulákkal egy sorban elfér.
- A szintek száma ügyfélfüggő (12 vagy 13, a tornaszint-sorrend szerint). Az idővonal és az üzenetek ehhez igazodnak, Péternél 13. Ez nyitott kérdésként bekerült a `Játék – logika.md`-be.
- A visszalépés („előző szint”) utáni magasabb szintek nem számítanak megszerzett szintlépésnek.
- Dokumentáció: `Játék – logika.md` (új 0. pont: a program íve; 4.2, 4.4, 5.1, 6.2, 7.0, 7.1, 8.) és `Fiókok és hozzáférések.md` (eredményeim).

**Tesztelve böngészőben:**
- **Számítás (közvetlenül a logikán):**
  - 92% + 1 tünet nélküli edzés: hero (+10); 97% + 3: king (+20).
  - Szintlépés-pont 60 / 70 / 160.
  - 14 hero nappal az 1. szint legend lett a 14. napon (+100, a 14 napos sorozat bónuszával együtt 128).
  - A 2. szint egyetlen nem-hero nap miatt nem lett legend.
  - A 3. szint esélye 3/14.
  - A „program teljesítve” csak az utolsó szint 14. napjának kitöltésekor jár.
  - Visszalépés után a magasabb szint nem számít.
- **Péterként, asztali nézet, világos mód:**
  - **Idővonal:** 1/13 szint, 2/26 hét, az 1. szint „most itt tartasz”, 10. nap a 14-ből, és „ezen a szinten már nem lesz legend” (a demóban nem minden nap hero nap).
  - **Szintlépés:** a „2. szint” jelvény alatt a gratuláló üzenet és az 1. szint számai (edzésnap 8/9, 3 tünet nélküli edzés, 55%, 7 pont). Az összegző doboz a teszt után szélesebb lett, hogy a címkék ne törjenek.
  - **Az idővonalon utána:** az 1. szint lezárva, pipával és számokkal; a 2. szint aktuális, kinyitható szintlépési üzenettel.
- **Telefonon (375×812), sötét mód:**
  - Első körben a 4 fül nem fért el, javítva.
  - Utána a fülek, az idővonal és a szintlépés ünneplése is jól olvasható, nincs vízszintes túlcsordulás.
- **Jelvényeim fül:** megjelenik az „első hero nap”, az „első king nap”, az „első legend szint” (0/14) és a „program teljesítve”.
- **Összesítés:** a konzolban nincs hiba, `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Játék: a program mindenkinél fixen 12 szint

Marci döntése arra a kérdésre, hogy az idővonal a tényleges tornaszint-sorrendet (12 vagy 13) kövesse-e, vagy legyen mindenkinél 12: „fix 12”.

- A játékban és az idővonalon a program mindenkinél 12 szint (24 hét: 1–5. együttműködés, 6–12. utánkövetés), új `PROGRAM_SZINTEK = 12` állandóval. Az ÜF- és a GYT-oldali számítás is ezt használja.
- A szintlépési üzenetek ehhez igazodnak: a 11. az utolsó előtti, a 12. az utolsó szint.
- **Változatlan:** a checklist tornaszint-sorrendje továbbra is ügyfélfüggő (12 vagy 13 szint, térdfájdalomnál kevesebb). Ennek az összehangolása szakmai döntés, nyitott kérdésként bekerült a `Játék – logika.md` 8. pontjába.

**Tesztelve böngészőben:** Péterként (13 szintes sorrend) az idővonalon 1/12 szint és 2/24 hét látszik. A szakaszok: „1–5. szint · 10 hét” és „6–12. szint · 14 hét”, a 12. szint után a cél (várható: 2027.05.14.). A konzolban nincs hiba, `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Játék: a 13. szint extra

Marci pontosítása: „mindenkinél 12 szint az együttműködés. a 13. az csak extra.”

- A program továbbra is mindenkinél 12 szint. Ha az ügyfél tornaszint-sorrendje 13 szintes, a 13. szint extra.
  - **Idővonal:** a cél után külön „extra” szakaszban jelenik meg („a program után, ráadásként”). Amíg az ügyfél ezen a szinten van, a fejlécben a szint helyén „extra” áll.
  - **Szintlépés a 13. szintre:** a jelvény „13. szint (extra)”, saját üzenettel: „Ez már ráadás! A program 12 szintje mögötted van, ez az extra szint a plusz kihívás.” (A korábbi általános szöveg itt „0 szint van hátra”-t írt volna.)
  - A „program teljesítve” a 12. szinthez kötött. A legend-lépcsők is a 12 programszintet számolják; az extra szint legend-jelölése az idővonalon látszik.
- A térdfájdalom miatt rövidebb (10–11 szintes) sorrend kérdése nyitva maradt a `Játék – logika.md` 8. pontjában.

**Tesztelve böngészőben:**
- **Számítás:**
  - 13. szinten a 11–12. szint lezárt (utánkövetés), a 13. aktuális (extra);
  - a jelvény neve „13. szint (extra)”;
  - a „program teljesítve” a 12. szint 14. napján jár;
  - az üzenetek: 10. „Már csak 3 szint van hátra…”, 11. utolsó előtti, 12. utolsó, 13. extra.
- **Péterként (13 szintes sorrend):** az idővonalon 1/12 szint, 2/24 hét, és a cél után az „extra” szakasz a 13. szint várható dátumával.
- **Összesítés:** a konzolban nincs hiba, `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Játék: a rövidebb sorrend kérdése lezárva

Marci válasza a térdfájdalom miatt rövidebb (10–11 szintes) tornaszint-sorrend kérdésére: „a pótlás már megoldott, a játék logikához elég annyi, hogy mindenki 12 szinten megy végig.”

- Kódváltozás nincs: a játék és az idővonal eddig is mindenkinél 12 szinttel számolt.
- A nyitott kérdést töröltem a `Játék – logika.md` 8. pontjából, a 0. pontba pedig bekerült, hogy mindenki 12 szinten megy végig.

**Tesztelve böngészőben:** nem kellett, mert csak a dokumentáció változott.

## 2026.12.07. — Idővonal: kevesebb információ

Marci kérése: „az idővonal részt kicsit takarítsuk, túl sok az infó (ne írjuk ki utólag se az üzenetet, se azt, hogy nem lett meg a legend szint)”

- Az idővonalon megszűnt a „szintlépéskor kapott üzenet” lenyitható rész. A gratuláló üzenetek csak a szintlépéskor, illetve a program végén jelennek meg. A cél sorában teljesítés után sincs záróüzenet.
- A legend-esély csak addig látszik, amíg még elérhető, rövidebben: „legend esély: 5/14 hero nap”. Ha az adott szinten már nem lehet meg, semmi nem jelenik meg róla.
- Dokumentáció: `Játék – logika.md` (7.1) és `Fiókok és hozzáférések.md` (eredményeim).

**Tesztelve böngészőben:**
- Péterként az 1. szinten (ahol a demóadatok miatt már nem lehet legend) az aktuális szint csak a napokat, az edzésnapot és a pontot mutatja, legend-sor nélkül.
- Szintlépés után a 2. szintnél „legend esély: 0/14 hero nap” látszik. Üzenet sehol nincs az idővonalon.
- A konzolban nincs hiba, `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Idővonal: 12 szint, az utánkövetés a 7. szinttől, külön fejléc

Marci kérése: „az idővonalon sem kell a 13. szint. Az utánkövetés a 7. szinttől indul, hiszen a 6. alkalmon még személyesen betanítja a gyt a 6. szintet. az idővonal fölötti feliratok összezavaróak, olyan, mintha a skála felirata lenne, ezt vizuálisan különítsd el.”

- **13. szint:** az idővonalon nem jelenik meg; megszűnt az „extra” szakasz, és a fejlécben sem áll „extra”. A játékban (jelvény, szintlépési üzenet) a 13. szint továbbra is extra.
- **Szakaszok:** együttműködés az 1–6. szint, utánkövetés a 7–12. szint (`EGYUTTMUKODES_SZINTEK = 6`). A szakaszok leírása: „1–6. szint · konzultációkkal”, „7–12. szint · önállóan”. A hetek számát kivettem belőle, mert a 6. szinttel együtt már nem a 10 hetes együttműködésről szól. A haladássáv jelölője a 6. szint végére került.
- **Fejléc:** a szint, a hét és a legend szint külön, színezett csempékbe került. Alattuk, vonallal elválasztva, „a program haladása” felirat százalékkal, a sáv, és a sáv alatt a két szakasz neve a saját része alatt. A jobb felső „együttműködés” felirat megszűnt, mert a sáv alatt már látszik.
- **Szintlépési üzenet-tervezetek** az új felosztáshoz igazítva (`src/data/szintUzenetek.ts`):
  - 5.: „Még két szint, és önállóan folytatod…”;
  - 6.: az együttműködés utolsó, személyesen betanított szintje;
  - 7.: „Mostantól önállóan folytatod…”;
  - 8.: „Megvan az első önálló szinted!”;
  - 9.: „Négy hónapja tartod a ritmust…”;
  - 10.: „Túl vagy a program háromnegyedén…”.
- Dokumentáció: `Játék – logika.md` (0. és 7.1).

**Tesztelve böngészőben:** Péterként (13 szintes sorrend) az idővonalon az együttműködés az 1–6., az utánkövetés a 7–12. szintet mutatja, utána a cél; 13. szint nincs. A fejlécben a három szám külön csempében van, alattuk „a program haladása 6%”, a sáv, és alatta „együttműködés” / „utánkövetés” a megfelelő rész alatt. Világos módban asztalon, sötét módban mobilon (375×812) is rendben: mobilon a két sorba törő „legend szint” felirat mellett a számok egy vonalban maradnak. Az aktuális betöltésben nincs konzolhiba, `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Szintlépés ikon és a heti verseny felirata

Marci kérése: „a szintlépés ikonját pontosítsd, elcsúszott a nyíl, nem jól látszik. A verseny: heti pontszám helyett írd ezt: Heti verseny   hétfőnként újraindul.”

- **Szintlépés ikon** (`lepcso`, `JelvenyPajzs.tsx`): a korábbi nyílhegy rácsúszott a lépcső legfelső fokára. Az új ikonon háromfokú lépcső van, fölötte külön, a lépcsővel párhuzamos, felfelé mutató nyíl.
- **Verseny:** a dobogós kártya címe „heti verseny” (kisbetűvel, a felületi feliratok szabálya szerint), mellette „hétfőnként újraindul” (a korábbi „heti pontszám” és „hétfőnként nullázódik” helyett). A „legjobb heti pontszám” rekord neve nem változott.
- Dokumentáció: `Játék – logika.md` (az 1. pont táblázata és a verseny fül leírása).

**Tesztelve böngészőben:** a „2. szint” jelvény zárolt és megszerzett pajzson, 150 px-es (ünneplés) és 56 px-es (jelvénytár) méretben is: a nyíl és a lépcső jól elkülönül. A verseny fülön csatlakozás után a dobogó fölött „heti verseny” és „hétfőnként újraindul” látszik, asztalon világos, mobilon (375×812) sötét módban is. Az aktuális betöltésben nincs konzolhiba, `npm run build` hibamentes, a tesztadatokat (álnév is) töröltem a böngészőből.

## 2026.12.07. — Heti verseny: serleg a dobogón

Marci kérése: „a heti versenyen legyen serleg ikon, arany az 1. ezüst a 2. és bronz a 3.-nak”

- A heti verseny dobogóján minden hely fölött, a név fölött egy serleg áll: arany az 1. helyen (40 px), ezüst a 2. és bronz a 3. helyen (32 px).
- A kehely és a talp ki van töltve a fém színével. A körvonal világos módban a fém sötétebb, sötét módban világosabb árnyalata, így mindkét háttéren kivehető.
- Dokumentáció: `Játék – logika.md` (a verseny fül leírása).

**Tesztelve böngészőben:** csatlakozás után a dobogón a három serleg a helyes színekkel látszik, asztalon világos és sötét módban, valamint mobilon (375×812) sötét módban is. A konzolban nincs hiba, `npm run build` hibamentes, a tesztadatokat (álnév is) töröltem a böngészőből.

## 2026.12.07. — Jelvényeim: kategóriasorok

Marci kérése: „A jelvényeim-et kéne vizuálisan jobban redszerezni. Most csak ott van egy kupacban minden, jó lenne kategóriánként sorokba rakni. (vagy máshogy rendezni, rád bízom)”

- A két kártyán (teljesítmény, tünetek) belül a jelvények tematikus sorokba kerültek, a sorokat vékony vonal választja el:
  - **teljesítmény:** edzés · sorozatok (a tökéletes héttel) · hero és king · legend szint · szintek és a cél;
  - **tünetek:** intenzitás (az első javulással) · időtartam · tünetmentes napok.
- Soronként balra a sor neve és a megszerzettek száma (pl. „1/10”), jobbra a jelvények fix szélességű oszlopokban, így a sorok egymás alatt igazodnak. Telefonon a sor neve és száma a jelvények fölött, egy sorban van.
- A lépcsős sorozatok rejtett tagjait a kártya alján lévő „további jelvények mutatása” link helyett a sor végén egy szaggatott keretes „+N további” csempe nyitja ki, és „kevesebb”-re zárja vissza.
- A kiválasztott jelvény leírása a saját sora alatt jelenik meg, egy halvány dobozban (korábban a kártya legalján volt).
- A gyógytornász checklist-oldalán ugyanez a nézet látszik.
- Dokumentáció: `Játék – logika.md` (1. pont, jelvényeim).

**Tesztelve böngészőben:** Péterként asztalon világos módban a sorok rendben, az oszlopok egymás alatt vannak. A „+13 további” (akkor még közös hero/king/legend sor) kinyitotta a sort, ezért ezt utána két sorra bontottam: hero és king (4), illetve legend szint (12). A 7 napos sorozatra kattintva a leírás a sorozatok sora alatt jelent meg. Mobilon (375×812) sötét módban a sor neve és száma a jelvények fölött van; a tünetek kártyán intenzitás 3/4, időtartam 3/3, tünetmentes napok 1/7. A konzolban nincs hiba, `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Jelvényeim: alacsonyabb, oldalra görgethető sorok

Marci kérése: „a sorok legyenek kevésbé magasak, a feliratokat/ jelvénycímeket egyszerűsítsük, alattuk a dátum nem kell, csak, ha rákattint, telefon módban is marad az egy fajta= 1sor elv, és oldalra seperve lehet hozzáférni a többihez”

- **Alacsonyabb sorok:**
  - kisebb pajzs (56 helyett 48 px) és kisebb térközök;
  - a jelvény alatt csak egy rövid felirat van, a lépcső következő tagjánál egy vékony haladássáv;
  - eltűnt a dátum, a „6/7” és a „még nincs meg” felirat.
- **Rövid feliratok** a sorokban; a sor neve már elmondja a többit:
  - edzés: „első edzés”, „napi 2×”, „napi 3×”;
  - sorozatok: „3 nap” … „168 nap”, „tökéletes hét”;
  - hero és king: „első hero”, „7× hero”, „első king”, „7× king”;
  - legend: „1 szint” … „minden szint”;
  - szintek: „2. szint”, „a cél”;
  - tünetek: „első javulás”, „−25%”, „első nap”, „3 nap”, „tünetem elmúlt”.
  - A teljes cím a leírásban, az ünneplésnél és a versenyben marad.
- **Kattintásra** a sor alatt megjelenik a teljes cím, a leírás, valamint „megszerezve: dátum” vagy „jelenleg 6/7”, illetve „még nincs meg”. Új jelvénynél a cím mellett „új!” áll; a csempén a lime keret jelzi.
- **Egy kategória = egy sor, telefonon is:**
  - a sor nem törik, oldalra görgethető (telefonon húzással);
  - egérrel a széleken kerek nyilak lapoznak;
  - a széleken halványítás jelzi, hogy arra van még jelvény;
  - telefonon az utolsó látható csempe félig kilóg.
  - A „+N további” csempe megszűnt, minden jelvény a sorában van. Induláskor a sor úgy áll, hogy a következő megszerezhető jelvény látsszon.
- Dokumentáció: `Játék – logika.md` (1. pont, jelvényeim).

**Tesztelve böngészőben:**
- **Asztal, világos mód:**
  - a sorok alacsonyabbak, a feliratok egy sorosak;
  - a sorozatok és a legend sor jobb szélén nyíl van, amely a sor végéig görget;
  - a „3 nap”-ra kattintva a sor alatt „3 napos sorozat … — megszerezve: 2026.12.03.” jelent meg.
- **Mobil (375×812), sötét mód:**
  - minden kategória egy sor, nyilak nélkül, a kilógó csempe jelzi a folytatást;
  - a „napi 2×” már nem törik két sorba (az első változat „2× egy nap” volt).
- **Összesítés:** a konzolban nincs hiba, `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Új tünet-jelvény: keljfeljancsi

Marci kérése: „Tegyünk még bele olyan jutalmat, hogy Kejlfeljancsi. Ez a tünetek közé kerül be, amikor egy következetes tünetromlást (időtartam és/vagy tünet erősség nőtt 3 napon keresztül, vagy legalább ennyi ideig maradt a rossz állapotban, majd utána visszajavult a romlás előtti szintre). Annyi keljfeljancsit osztunk, ahányszor ez megismétlődik. Előre nincs benne a listában, mint ahogy a köv. szintekre lépés sem, csak, ha sikerült elérni, akkor kerül be.”

Marci döntései a pontosító kérdésekre:
- A romlás előtti szint a romlás előtti 3 kitöltött nap átlaga.
- Visszajavult, ha mindkettő (intenzitás és időtartam) visszaállt.
- A kitöltetlen napokat átugorjuk.
- Minden alkalom külön jelvény.

Változások:
- **Logika:** `keljfeljancsiNapok()` a `src/lib/jatek.ts`-ben.
  - Viszonyítási alap: a romlás előtti 3 kitöltött nap átlaga, külön az intenzitásra és az időtartamra.
  - Romlott nap: az intenzitás vagy az időtartam e fölött van. Legalább 3 ilyen kitöltött nap kell egymás után.
  - A jelvény a visszajavulás napján jár: ez az első nap, amikor mindkettő legfeljebb a romlás előtti szinten van.
  - Utána a keresés újraindul.
- **Jelvény:**
  - azonosító `keljfel-N`, cím „N. keljfeljancsi”, a pajzson „N.”;
  - új ikon (kerek test, fej hegyes sapkával, felemelt karok);
  - pont nem jár érte (tünet-jelvény);
  - csak megszerzés után kerül a listába, és mint minden új jelvény, felugrik ünneplésre.
- **Jelvényeim:**
  - a tünetek kártyán új „keljfeljancsi” sor jelenik meg, de csak ha már van ilyen jelvény;
  - a sorban a feliratok „1. alkalom”, „2. alkalom”…;
  - a számláló „2×” (nem „2/2”, mert csak a megszerzettek látszanak).
- Dokumentáció: `Játék – logika.md` (5.2 és 7.1).

**Tesztelve böngészőben:**
- **Számítás (tesztadatokkal), minden eset helyes:**
  - 3 rosszabb nap és visszajavulás: 1 jelvény a visszajavulás napján;
  - csak 2 rosszabb nap: nincs jelvény;
  - csak az intenzitás állt vissza: még nincs, a jelvény akkor jár, amikor az időtartam is visszaáll;
  - kimaradt nap a romlás közben: átugorja, megvan;
  - két külön romlás: 2 jelvény;
  - a romlás még tart: nincs jelvény.
- **Jelvényeim panel (ugyanezekkel az adatokkal kirajzolva):**
  - a tünetek kártyán a „keljfeljancsi” sorban „2×” és a két jelvény látszik;
  - a 2.-ra kattintva: „2. keljfeljancsi új!”, a leírás és „megszerezve: 2026.11.14.”;
  - asztalon világos, mobilon (375×812) sötét módban is rendben.
- Péter demóadataiban nincs romlás, ezért nála nem jelenik meg.
- **Összesítés:** `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Demó-ügyfél a keljfeljancsihoz: Rácz Gergely

Marci kérése: „csinálj olyan ügyfelet, akinél van már 2 szintnyi lassú javulás, majd a 3. szint elején romlás, utána javulás, hogy lássam a keljfeljancsit”. A kérdésemre a gyógytornász-nézetet választotta, mert ügyfélként a demóban mindig Péter adatai látszanak.

- **Új ügyfél:** Rácz Gergely (`gergely`, `src/data/initialClients.ts`).
  - Kollé Gábor ügyfele, befizetett, 5 hete kezdte; konzultációk 3 hete és 1 hete.
  - Az 1–2. szint lezárt, most a 3. szinten van.
  - A kapacitása így 7/8; Gergely a párhuzamos kapacitás idővonalán is megjelenik.
- **Checklist** (`DEMO_SEED_GERGELY`, `src/context/ChecklistContext.tsx`). 35 napnyi kitöltés, a mai nap üres, a dátumok a mai naphoz képest relatívak.
  - **1. szint:** intenzitás 7 → 5, időtartam 4 → 2 óra, a nem hajolás 40 → 55%. Egy egynapos visszaesés van benne.
  - **2. szint:** intenzitás 5 → 3, időtartam 2 → 1 óra. Egy kétnapos visszaesés van benne (6/3 óra). Ezekért szándékosan nem jár keljfeljancsi, mert 3 napnál rövidebbek.
  - **3. szint:** az első 4 napon romlás (5–6-os intenzitás, 2–3 óra), 3 napja visszajavul (3 / 1 óra), utána tovább javul (2 / fél óra). Az 1. keljfeljancsi 3 napja jár.
- Dokumentáció: `Fiókok és hozzáférések.md` (hol található a demó-ügyfél).

**Tesztelve böngészőben:**
- **Lista és kapacitás:** Kollé Gáborként az ügyfeleim listáján („összes ügyfél” szűrővel) Rácz Gergely megjelenik. A párhuzamos kapacitás fülön is ott van, hiba nélkül.
- **Checklist-oldal:**
  - a „teljes időszak” diagramon látszik a két szintnyi lassú javulás, a két kis visszaesés és a 3. szint eleji romlás;
  - a jelvények között a „keljfeljancsi” sorban „1×” áll, kattintásra „megszerezve: 2026.12.04.”;
  - pontosan 1 keljfeljancsi jött ki, a rövid visszaesésekért nem járt.
- **Összesítés:** a konzolban nincs hiba, `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Keljfeljancsi: dőlő ikon és magyarázat

Marci kérése: „az ikonon módosíts a keljfeljancsi dőljön 30 fokban jobbra és egy balra nyíl mutassa az ívet, amerre fel fog állni. Magyarázat is legyen, ha lekattintom: Keljfeljancsi-díj: sikerült kimászni egy gödörből tünetromlás után. Ez is a játék része!”

- **Ikon** (`keljfel`, `JelvenyPajzs.tsx`):
  - A figura a test közepe körül 30 fokban jobbra dől, így a talppontja a helyén marad. Alatta rövid vízszintes talajvonal van.
  - A fej közvetlenül a testen ül, rajta hegyes sapka; ebből látszik a dőlés iránya.
  - Fölötte jobbról balra futó ív, a végén balra mutató nyílheggyel: erre áll fel.
  - Az első dőlő változat túlságosan a ♂ jelre hasonlított, ezért került bele a talajvonal, és ezért ül a fej közvetlenül a testen. A felemelt karok kis méretben füleknek látszottak, ezért kimaradtak.
  - Sapka nélkül a dőlés alig látszott, ezért a sapka maradt.
- **Leírás:** „Keljfeljancsi-díj: sikerült kimászni egy gödörből tünetromlás után. Ez is a játék része!”
  - Kattintásra a jelvény alatt jelenik meg, a megszerzés dátumával.
  - A GYT-nézetben is látszik (új `semleges` jelölés a jelvényen), mert nem tegező szöveg. A többi jelvénynél a GYT továbbra is csak a dátumot látja.
- Dokumentáció: `Játék – logika.md` (5.2).

**Tesztelve böngészőben:**
- Az ikont nagyban (300 px), a pajzson ünneplési (150 px) és jelvénytári méretben is megnéztem.
- Ügyfél-nézetben (tesztadatokkal) és GYT-ként Rácz Gergelynél is: kattintásra „1. keljfeljancsi — Keljfeljancsi-díj: … Ez is a játék része! — megszerezve: 2026.12.04.” jelenik meg.
- GYT-ként a 3 napos sorozat jelvényénél továbbra is csak a dátum látszik.
- Mobilon (375×812) sötét módban is rendben. `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Jelvények: csiszolt piramis-pajzs, bevésett ikon és felirat

Marci kérése (a jelvények térbeliségéről kért 3×5 design-ötlet után): „megyünk tovább a piramissal. Az ikonok és feliratok olyanok legyenek, mintha bevésés leenne a pajzson”

- **Pajzs** (`JelvenyPajzs.tsx`): a megszerzett jelvény lapokra csiszolt.
  - A peremen keskeny ferde keret: felül és bal oldalt világos, jobb oldalt sötét lap.
  - A belső mező három lapból álló alacsony piramis, a csúcsa a pajzs közepén. A lapok a pajzs körvonalára vannak vágva, így a koronás (bástyás) pajzsnál is pontosan illeszkednek.
- **Bevésés:** az ikon és a felirat kétszer rajzolódik ki. Alul egy világos élfény jobbra lefelé eltolva, fölötte a sötét vájat. Ettől olyan, mintha belevésték volna a pajzsba.
- **Színek** (`components.css`, pajzsonként CSS-változók): lime, teal (világos mód) és menta (sötét mód) árnyalatok lapszínekkel, vájat- és élfényszínnel. A teal lapokat az első próba után világosabbra vettem, mert a sötét vájat a sötét tealen alig látszott.
- A még meg nem szerzett jelvény nem változott (szaggatott körvonal, halvány ikon).
- Dokumentáció: `Játék – logika.md` (7.0).

**Tesztelve böngészőben:**
- Nagy méretben (150 és 250 px) lime, koronás, teal és felirat nélküli (verseny) pajzson, valamint zárolt pajzson is. A lapok és a bevésés jól látszanak, a koronás pajzs bástyái tiszták.
- Ügyfélként (tesztadatokkal) a jelvényeim fülön a sorokban (48 px) és a kattintásra nyíló részletben is olvasható. Mobilon (375×812) sötét módban is rendben.
- GYT-ként Rácz Gergelynél a tünet-pajzsok (intenzitás, időtartam, keljfeljancsi) világos módban asztali nézetben, sötét módban mobilon is jól olvashatók.
- `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Jelvények: fehér felirat a teal pajzson, vastagabb bevésés

Marci kérése: „világos módban fehér volt a felirat a zöld pajzson. Most is legyen fehér. Legyen mindenhol vastagabb a fény-árnyék hatás az ikonok körül”

- **Teal pajzs (világos mód):** az ikon és a felirat újra fehér. A pajzs lapjai visszakapták az eredeti, sötétebb teal árnyalatokat, hogy a fehér jól olvasható legyen.
- **Vastagabb fény-árnyék** (minden pajzson):
  - Az ikon és a felirat mostantól három rétegből áll. Felül van a vájat, alatta a bal felső falon egy sötét árnyék, a jobb alsón egy világos élfény (a fény balról felülről jön).
  - Az árnyék és az élfény nagyobb eltolással és vastagabb vonallal rajzolódik, mint korábban az élfény egyedül.
  - Új CSS-változó: `--jp-arnyek` (lime, teal és menta pajzsonként).
- Dokumentáció: `Játék – logika.md` (7.0).

**Tesztelve böngészőben:**
- Nagy (170 px) és kis (48 px) méretben a lime, a koronás és a teal pajzsot világos és sötét módban is megnéztem.
- GYT-ként Rácz Gergelynél telefonon (375×812), világos módban a teljesítmény- és a tünet-jelvények sorában is olvasható. A teal pajzson fehér a felirat.
- `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Jelvények: bevésés szűrővel, egyetlen rajzolatként

Marci kérése: „a feliratok térbelisége még nem jó. Most úgy néz ki, mintha ugyanaz le lenne írva 3x kis fedéssel 3 különböző színnel egymásra.”

- **Új bevésés:** a három eltolt másolat helyett az ikon és a felirat egyetlen rajzolat. A mélységet egy SVG-szűrő adja (`JelvenyPajzs.tsx`):
  - **árnyék:** a vájat bal felső belső peremén, csak a rajzolaton belül, enyhén elmosva;
  - **élfény:** a jobb alsó külső peremén, csak a rajzolaton kívül.
  - Így nincs több kontúr egymáson, a betű és az ikon mélyedésnek látszik.
- **Színek** (`--jp-vajat` / `--jp-arnyek` / `--jp-el` a szűrőhöz igazítva):
  - lime: közepes olív vájat, sötét belső árnyék;
  - teal: fehér vájat, szürkés-teal belső árnyék;
  - menta: sötétzöld vájat, még sötétebb árnyék.
  - A szűrő színeit a CSS adja (`flood-color`), témánként.
- Dokumentáció: `Játék – logika.md` (7.0).

**Tesztelve böngészőben:**
- Nagyon nagy (360 px), nagy (170 px) és kis (48 px) méretben a lime, a koronás és a teal pajzsot világos és sötét módban is megnéztem.
- Egy rajzolatnak látszik, mélyedésként. A kis méretben is olvasható.
- `npm run build` hibamentes.

## 2026.12.07. — Jelvényeim: világosodás ráhúzáskor, a kiválasztott jelvény megnő és a dobozhoz kapcsolódik

Marci kérése: „amikor a jelvényeimben ráhúzom az egeret, akkor legyen a jelvény is világosabb. Amikor rákattintok, akkor ne 2x legyen látható a jelvény egymás alatt, hanem az eredeti nőjön meg 20%-ot, és kapcsolódjon hozzá a szövegdoboz.”

- **Ráhúzás:** a pajzs kicsit világosabb lesz (`brightness`), sötét módban egy árnyalattal erősebben. Csak egérrel, érintőképernyőn nem ragad be.
- **Kiválasztás** (`JelvenyekPanel.tsx`, `components.css`):
  - A kiválasztott csempe pajzsa 20%-kal megnő (48 → 57,6 px), rövid átmenettel.
  - A leírás-dobozból kikerült a második (kis) pajzs; a dobozban csak a cím, a leírás és a dátum / haladás van.
  - A csempe és a doboz egy színű; a csempe alja szögletes, és egy „híd” köti a doboz tetejéhez, így fülként kapcsolódnak.
  - A híd helyét a csempe tényleges helyéből számoljuk, görgetéskor és átméretezéskor is követi. Ha a csempe kigörgetődik a sorból, a híd eltűnik.
- Dokumentáció: `Játék – logika.md` (7.1).

**Tesztelve böngészőben:**
- Ügyfélként (tesztadatokkal) asztali nézetben, világos módban:
  - a ráhúzott jelvény világosabb (ellenőrizve a számított stílusban is);
  - a sor elején és közepén lévő jelvényt kiválasztva a pajzs megnő, a csempe fülként kapcsolódik a dobozhoz.
- Mobilon (375×812), sötét módban ugyanez rendben.
  - Az első próbánál a felirat-igazítás miatt a jelvények lecsúsztak a sorokban, ezt visszaállítottam.
- `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.07. — Szintlépési üzenetek: a lezárt szinthez tartoznak

Marci kérése: „az adott szint gratuláló üzenete mindig a szint végén jelenik meg: 5. alkalommal szólunk neki, hogy a következő szintet még a gyt tanítja be személyesen, kérdezzen. a 6. szint után jegyezzük meg, hogy túl van az első önálló szintjén, ha segítség kell, az "utánkövetés" menüben tegye fel a kérdést és csoportos konzultáción megválaszoljuk. 12. üzenet már gratuláció, hiszen végigért a 12 szinten”

- **Új logika** (`szintUzenetek.ts`): az üzenetek a lezárt szint számához tartoznak (`szintVegeUzenet(lezartSzint)`). Az ünneplés a szintlépés jelvényénél az előző szint üzenetét mutatja.
- **Szövegek** (az N. szint végén):
  - 1–3: változatlan („Túl vagy az első két héten!…”, „Egy hónapja csinálod…”, „Félúton jársz az együttműködésben…”).
  - 4: „Még két személyes alkalom van hátra. Használd ki őket…” (a korábbi „Még két szint, és önállóan folytatod” már nem lett volna pontos).
  - 5 (Marci): „A következő szintet még a gyógytornászod tanítja be személyesen. Ha van kérdésed, most tedd fel!”
  - 6 (Marci): „Túl vagy az első önálló szinteden! Ha segítségre van szükséged, az „utánkövetés” menüben tedd fel a kérdésed, és a csoportos konzultáción megválaszoljuk.”
  - 7: új tervezet: „Már a második önálló szinted is megvan. A napi rutin a tiéd, egyedül is tartod.”
  - 8–9: változatlan („Négy hónapja…”, „…háromnegyedén…”).
  - 10–11: a szint végére igazítva („Jön az utolsó előtti szint…”, „Már csak egy szint van hátra!…”).
  - 12 = program vége (Marci): „Végigértél mind a(z) 12 szinten! Hónapokon át, nap mint nap kitartottál…”
  - A korábbi „Mostantól önállóan folytatod” és „Megvan az első önálló szinted” kimaradt; a 6. szint végi üzenet váltja ki őket.
- Dokumentáció: `Játék – logika.md` (szintlépés).

**Tesztelve böngészőben:**
- A dev-szerveren a modult betöltve minden szintlépéshez (2.–13.) és a program végéhez lekértem az üzenetet. Mindegyik a lezárt szint szövegét adja, a 12. után az extra szinté a „ráadás”.
- `npm run build` hibamentes.

## 2026.12.07. — Pontozás finomhangolása: laposabb bónuszok, a bónusz nem számít a heti pontba, king +15

Marci kérése: „pontozás finomhangolása.” A számolt példák után: „az 1. 2. pont rendben. a 3. 4 pontot finomítsuk. Mit javasolsz?” A javaslatomra: „ok”.

- **A bónusz csak az összes pontba számít** (`jatek.ts`), a heti pontba és a legjobb hét rekordjába nem. Ide tartozik a sorozat-mérföldkő, a szintlépés és a legend szint. Így a heti verseny tisztán a napi teljesítményről szól.
  - A „pontjaid a héten” listán (`JelvenyekPanel.tsx`) a nap végösszege bónusz nélküli, a bónusz külön látszik: „bónusz +20 (az összes pontba)”.
- **Laposabb bónusz-skála:**
  - sorozat-mérföldkő: 3 / 7 / 14 / 21 / 30 / 60 / 90 / 120 / 168 nap → 10 / 20 / 30 / 40 / 50 / 60 / 70 / 80 / 100 (korábban a napok kétszerese, 6 … 336);
  - szintlépés: 25 + 5 × szint, azaz 35 … 85 (korábban 40 + 10 × szint, 60 … 160);
  - legend szint: +100, nem változott, így mindig többet ér egy szintlépésnél.
- **King nap:** +20 → **+15** a nem hajolásra. Egy king nap (3 edzés, 97%) 44 helyett 39 pont, egy végig king hét 308 helyett 273.
- Nem változott: a tünetes edzés −6 és a 90% / 91% közti ugrás (Marci: „az 1. 2. pont rendben”).
- Dokumentáció: `Játék – logika.md` (4.2, 4.4, 8).

**Tesztelve böngészőben:**
- A dev-szerveren a pontszámítást egy 7 napos, végig king hettel futtattam:
  - napi 39 pont;
  - a 3 és 7 napos sorozat bónusza 10 + 20;
  - heti pont 273, a bónusz nélkül; ugyanennyi a legjobb hét rekordja;
  - összes pont 303.
- Szintlépés: 2. szint 35, 12. szint 85.
- `npm run build` hibamentes.
- A „pontjaid a héten” listát nem tudtam valódi adattal megnézni, mert ma hétfő, és a demó-ügyfeleknek még nincs ezen a héten rögzített napja.

## 2026.12.07. — Díjak elnevezése: Marci javításai

Marci kérése: „a díjak elnevezését kell finomhangolni. tedd ki listába ikonnal, névvel, mondom mit korrigáljunk.” Kitettem a díjak listáját sorszámozva (pajzs, felirat, teljes név, leírás). Erre írta a javításokat:

- **2/24 és 3/24** (2–3. sor):
  - felirat: „2/24”, „3/24”;
  - teljes név: „2 edzés/nap”, „3 edzés/nap”;
  - leírás: „Egy nap 2-szer tornáztál, végig korrekt kivitelezéssel.” A 3-asnál „3-szor”.
- **Első hero** (8.): a felirat „hero”, a teljes név „első hero napod”.
- **Legend:**
  - első legend szint (12.): „legend”;
  - a további legend szintek (13.): „2. legend”, „3. legend” … „11. legend”, ahányadik legend szint;
  - minden szint legend (14.): „legend × 12”.
- **Első tünetmentes nap** (20.): „1. tünetmentes”.
- **Keljfeljancsi** (24.): a felirat minden alkalomnál „keljfeljancsi”. A sorszám a pajzson látszik.
- **Első king** (10.): a felirat „king”. Marci a 11. sorra írta, de rákérdezésre a 10.-re gondolt („a 10.re”), a hero mintájára. A 7× king felirata maradt. A teljes név is „első king napod” lett (Marci: „legyen”).
- Érintett fájlok: `jatek.ts` (teljes nevek, leírás), `JelvenyekPanel.tsx` (feliratok), `Játék – logika.md` (5.1, 7.1).

**Tesztelve böngészőben:**
- GYT-ként Rácz Gergelynél a jelvénysorok minden felirata és teljes neve a javítás szerint jelenik meg.
- Mobilon (375×812) egyik felirat sem lóg ki; az „1. tünetmentes” két sorba törik.
- `npm run build` hibamentes, a tesztadatokat töröltem a böngészőből.

## 2026.12.08. — ÁSZF és adatkezelési tájékoztató: saját időpontfoglaló (Calendly ki), motivációs játék és verseny

Marci kérése: „alakítsuk át az ászf/ adatvédelmi tájékoztatónak azokat a részeit, amik a naptárra vonatkoznak (Calendly kikerül). A másik a játék rész: itt hangsúlyozzuk, hogy a motivációs játék 2 egymástól független területtel foglalkozik. Az egyik a tünetek alakulása: csak az ügyfél, és a saját gyógytornásza látja ezeket. A másik terület: a program végzése- ez nem tartalmaz egészségügyi információkat, csak teljesítményt pontoz (életmód optimalizálás, rendszeres mozgásprogram végzése). Utóbbiból épül fel a verseny: heti szinten pontok gyűjtésével heti sorrend. A verseny feltétele, hogy valaki szeretné, és egy maga kitalálta fantázianévvel nevez rá.”

**Marci döntései:**
- A foglalóhoz továbbra is adatfeldolgozó a Vercel és Neon, a Google (naptár), a ListaMester és a Cloudflare.
- Az örök ranglistát is említsük.
- A verseny jogalapja csak a GDPR 6. cikk (1) a) (a 9. cikkes hivatkozás kikerül).
- A korábbi változatot előbb PDF-be archiváljuk, utána jön az új hatálydátum.

**Archiválás:** a 2026.11.25-i változat (ÁSZF, adatkezelési tájékoztató, cookie-tájékoztató) PDF-ben: `ÁSZF/archív 2026.11.25/`. A repóba nem kerül, mint a többi PDF.

**Változások** (hatályos 2026. 12. 08-tól, `LEGAL_VERSION = '2026-12-08'`):
- **ÁSZF 7.2:** a Calendly-foglaló helyett „a Szolgáltató saját időpontfoglalójával”; a foglaló a meghirdetett szabad időpontokat mutatja.
- **ÁSZF 8.2 g):** „Motivációs játék (eredmények, jelvények, verseny)”.
  - A két független terület: a tünetek alakulása (csak a Résztvevő és a Gyógytornásza látja) és a program végzése (teljesítmény, egészségügyi információ nélkül).
  - A verseny csak a program végzéséből épül fel: heti sorrend és a teljesítmény-rekordok örök ranglistája.
  - Önkéntes, saját fantázianévvel lehet nevezni, és bármikor ki lehet lépni.
- **Adatkezelési tájékoztató:**
  - **3. áttekintés:** a 4.7 sor „Motivációs játék és verseny” lett, a 4.8 sorból kikerült a „(Calendly)”.
  - **4.7:** új cím. Benne a két terület leírása, a saját eredmények (jogalap változatlan) és a verseny: heti sorrend, örök ranglista, fantázianév. A ranglistán valódi név és tünetadat nem jelenik meg. Jogalap: GDPR 6. cikk (1) a), a nevezéssel; a nevezés visszavonható.
  - **4.8:** a címből kikerült a „(Calendly)”. Új sor: saját foglaló, harmadik féltől beágyazott foglaló nélkül. Adatfeldolgozók: Vercel és Neon, Google (naptár), Cloudflare (botvédelem a foglalási felületen), ListaMester.
  - **5. sütik:** kikerült a Calendly-sor.
  - **Adatfeldolgozók táblázata:** kikerült a Calendly, LLC. A Cloudflare feladata: „a belépési felület (Clerk) és az időpontfoglaló biztonsági és visszaélésvédelmi funkciói”.
  - **Hozzáférések, Résztvevő:** „a versenyre nevezettek fantázianevét, pontszámát és teljesítmény-rekordjait látja”.
- **Weboldal:** a 4.8 pontra mutató linkek (`Idopontfoglalas.tsx`, `BookingWidget.tsx`) az új horgonyra mutatnak.
- **Új PDF-ek:** `ÁSZF/ÁSZF 2026.12.08/`. A .docx-ek nem frissültek.

**Tesztelve böngészőben:**
- **/adatvedelem:**
  - fejléc: „Hatályos: 2026. 12. 08-tól”;
  - a 4.7 és 4.8 pont az új szöveggel jelenik meg, a foglaló linkje a 4.8 pontra ugrik;
  - az oldalon nincs „Calendly”.
- **/aszf:** a 7.2 és a g) pont az új szöveggel jelenik meg, nincs „Calendly”.
- **/cookie:** a táblázatban már nincs Calendly-sor.
- `npm run build` hibamentes.

## 2026.12.09. — Bugfix-kör: a 2–6. alkalom dokumentációja is személyre szabható

**Marci kérése:** „gyt. fiók dokumentáció beállításai: legyen egy új funkció, vagyis lehessen a további (2-6. alkalmakat) is személyre szabni egységesen. Tehát egy személyre szabás marad az 1. alkalomhoz, egy másik személyre szabás pedig a többi alkalomhoz."

**Egyeztetés:**
- A 2–6. alkalom sablonja üresen indul. Amíg a gyt nem vesz fel szakaszt, ezek az alkalmak ugyanúgy néznek ki, mint eddig: szabad szöveg és gyorsgombok.
- A beállítások oldal tetején kapcsoló („1. alkalom” / „2–6. alkalom”) vált a két sablon között.

**Változások:**
- **`DokumentacioContext.tsx`:** új, közös `followupTemplate` (alapból üres) és `replaceFollowupTemplate`. A `templateFor(alkalom)` adja az alkalomhoz tartozó sablont.
- **Nem visszamenőleges, mint az 1. alkalomnál:** a 2–6. alkalom is az első rögzítéskor lefényképezi a sablon szerkezetét (`assessmentSnapshot`), és attól kezdve azt őrzi, szerkesztéskor is.
- **`GytDokumentacioBeallitasok.tsx`:**
  - a szerkesztő külön `TemplateEditor` komponens lett;
  - mindkét fülnek saját piszkozata, mentés/mégse gombja és előnézete van;
  - fülváltáskor a másik fül nem mentett módosítása megmarad.
- **`GytDokumentacio.tsx`:** a 2–6. alkalomnál a sablon szakaszai a szabad szöveges mező fölött jelennek meg, közös „állapotfelmérés folytatása” fejléc nélkül. A nyomtatási (PDF) nézetben is megjelennek.

**Tesztelve böngészőben:**
- **Beállítások, 2–6. alkalom fül:**
  - üresen indul, magyarázó szöveggel;
  - felvettem a „heti tapasztalatok” szakaszt „panaszok a héten” mezővel; mentés után az előnézet mutatja.
- **Dokumentáció:**
  - az 1. alkalom változatlan;
  - a 2. alkalomnál megjelent az új mező, kitöltve rögzíthető (szabad szöveg nélkül is).
- **Nem visszamenőleges:**
  - a sablonhoz hozzáadtam a „következő lépés” mezőt;
  - a már rögzített 2. alkalom megjelenítéskor és szerkesztéskor is csak a régi mezőt mutatja;
  - a 3. alkalom már mindkét mezőt.
- **Megjelenés:** világos módban asztali nézetben, sötét módban mobilon (375×812) rendben.
- `npm run build` hibamentes.

## 2026.12.09. — Bugfix-kör: alap szövegszerkesztés a dokumentációban, gyorsgomb a kurzorhoz

**Marci kérése:** „gyt fiók, dokumentáció: alap szövegszerkesztési tudás: félkövér, felsorolás folytatása. A gyorsgombbal betett szöveget ne új sorba tegye, hanem oda, ahol épp a kurzor van."

**Egyeztetés:**
- Word-szerű szerkesztő legyen, ahol a félkövér azonnal félkövérnek látszik; ne jelölőkarakterek.
- A dokumentáció minden mezőjében legyen: az alkalmak szabad szöveges mezőjében, a sablonmezőkben (1. és 2–6. alkalom) és a „további jegyzetek”-ben.

**Változások:**
- **Új `src/components/RichTextEditor.tsx`:**
  - `contentEditable` mező, fölötte eszközsor: **B**, „• lista”, „1. lista”; Cmd/Ctrl+B is működik;
  - felsorolásban az Enter új pontot kezd, üres ponton kilép a listából;
  - ha egy sor „- ”, „* ” vagy „• ” jellel kezdődik, automatikusan felsorolás lesz belőle, „1. ” jellel számozott lista;
  - beillesztéskor csak a sima szöveg kerül be;
  - az érték HTML, de csak b/strong/ul/ol/li/br/div/p maradhat benne, attribútumok nélkül (`sanitizeRichText`);
  - a régi, sima szöveges értékeket sortörésekkel együtt jól jeleníti meg.
- **Kis mezők:** a sablonmezőknél (`compact`) az eszközsor csak akkor látszik, ha a mezőben van a kurzor, a címke sorának jobb szélén, így nem zsúfolja tele az oldalt.
- **`RichTextView`:** a rögzített, zárolt és nyomtatási nézet formázva jeleníti meg a szöveget.
- **Gyorsgomb:** a szöveget oda szúrja be, ahol a kurzor utoljára állt a szabad szöveges mezőben (ha még nem állt ott, a végére). Ha a kurzor közvetlenül egy szó után áll, egy szóközt tesz elé. A gombra kattintás nem veszi el a fókuszt a mezőtől.
- **Üresség-ellenőrzés:** a „Rögzítés” és a jegyzet „mentés” gomb a formázás nélküli szöveget nézi (`isRichTextEmpty`).

**Tesztelve böngészőben:**
- **Formázás:**
  - Cmd+B-vel és a B gombbal (kijelölt szóra) is félkövér lesz a szöveg;
  - „- ” után automatikusan felsorolás indul; az Enter új pontot kezd, üres ponton kétszeri Enter kilép;
  - a „• lista” gomb is működik.
- **Gyorsgomb:** a kurzort az „Első” szó után tettem, a gyorsgomb oda szúrta be: „Első GYORS sor vége”.
- **Sablonmező:** gépeléskor a címke sorának jobb szélén megjelenik az eszközsor.
- **Rögzítés után:** a félkövér cím és a felsorolás formázva jelenik meg; szerkesztéskor a formázás visszatöltődik.
- **Megjelenés:** világos módban asztali nézetben, sötét módban mobilon (375×812) rendben.
- `npm run build` hibamentes.

## 2026.12.09. — Bugfix-kör: lime „rögzítés” gomb a dokumentációban

**Marci kérése:** „dokumentáció "rögzítés" gomb legyen lime színű"

**Változás:** a gyt dokumentációjában az alkalmak „rögzítés” gombja a meglévő lime gombstílust kapta (`btn-fyb-highlight`, sötétkék felirattal) a teal (`btn-fyb-primary`) helyett.

**Tesztelve böngészőben:** a gomb háttere lime (rgb(215, 232, 52)), a felirata sötétkék, világos és sötét módban is. Kitöltés előtt továbbra is inaktív. `npm run build` hibamentes.

## 2026.12.09. — Bugfix-kör: GYT naptáram – alkalom-sorszám és személyre szabható színek

**Marci kérése:** „gyt fiók naptár/naptáram: az alkalmaknál a név után álljon egy szám is, hogy hányadik alkalom. A naptári időpontok színe (szabad, terv, konzultáció, utánkövetés) legyen személyre szabható, ehhez a standard google naptár színekből lehessen választani."

**Előzmény:** asztali nézetben a szám már ott volt („Kovács Gábor 3”), mobilon viszont a névvel együtt levágódott („Kovác…”).

**Egyeztetés:**
- A felirat „Kovács Gábor 3.” formájú, és a szám mindig látszik; szűk helyen csak a név rövidül.
- A színeket a „naptáram” nézetben lehet beállítani.
- Öt típus van: a konzultáció 1. alkalma külön színt kap.
- Az alapértelmezés a mostani FixYourBack-színkód marad.

**Változások:**
- **`GytWeeklyCalendar.tsx`:**
  - új `alkalomSorszam` prop: a „Név 3” feliratból „Név 3.” lesz, a név és a szám külön elem;
  - a név ellipszissel rövidül, a szám sosem vágódik le;
  - csak a GYT naptáramban kapcsoltam be, a SALES-naptárak változatlanok.
- **Új `src/data/naptarSzinek.ts`:**
  - az öt típus: szabad, terv, konzultáció – 1. alkalom, konzultáció – további alkalmak, utánkövetés;
  - alapértelmezett színek: szürke, halvány menta, lime, menta, sötétkék;
  - a Google Naptár 11 eseményszíne: Paradicsom, Flamingó, Mandarin, Banán, Zsálya, Bazsalikom, Páva, Áfonya, Levendula, Szőlő, Grafit;
  - a felirat színe (fehér vagy sötétkék) a jobban olvashatót követi;
  - a választás a böngészőben megmarad (`fyb-gyt-naptar-szinek`).
- **`GytNaptar.tsx`:**
  - a „naptáram” fülön új „színek” gomb nyitja az „időpontok színe” panelt;
  - típusonként egy sor van: az első korong az alapértelmezett szín, utána jön a 11 Google-szín;
  - a választás azonnal látszik a naptárban.

**Tesztelve böngészőben:**
- **Felirat:**
  - mobilon (375×812) a szűk sávokban „Kov… 3.”, „Varg… 1.”, a sorszám mindig látszik;
  - asztalon a teljes felirat látszik: „Kovács Gábor 3.”.
- **Színek:**
  - a további alkalmakat Áfonyára állítottam (fehér felirat), az 1. alkalmat Banánra (sötétkék felirat), a szabadot Grafitra;
  - a naptár azonnal átszíneződött, és a beállítás a localStorage-ba került;
  - az alapértelmezett korongra kattintva a szabad visszaállt szürkére.
- **Megjelenés:** a panel sötét módban asztalon jól olvasható, a sorok egymás alá igazodnak; mobilon a korongok két sorba tördelődnek.
- `npm run build` hibamentes.

## 2026.12.09. — Bugfix-kör lezárása, fejlesztői jegyzet

**Marci kérése:** „kész, lezárjuk, írj róla a fejlesztőnek egy rövid jegyzetet, mit változtattunk és pusholhatod"

**Változás:**
- Új mappa: `Fejlesztői jegyzetek/`, benne a `2026.12.09. – bugfix-kör.md`. Ez rövid, fejlesztőnek szóló összefoglaló a négy változásról (2–6. alkalom sablonja, szövegszerkesztés és gyorsgomb, lime „rögzítés” gomb, naptáram sorszám és színek), a backendnél figyelendő pontokkal.
- A README dokumentációs listája hivatkozik a mappára.

## 2026.12.14. — SALES hívásaim/naptár: átfoglalás

**Marci kérése:** „sales fiók: a hívásaim/ naptár fülön, amikor a naptárba belekattintva új időpontot hozok létre, akkor a felugró menüben legyen egy olyan lehetőség, hogy "átfoglalás". Ez egy kapcsoló legyen felül. Ha bekapcsolom, akkor a "név" űrlapmező egy legördülő menüvé válik, amiben megjelennek a mai hívásokhoz tartozó emberek. A nevet kiválasztva automatikusan hozzárakja a tel.számot és emailt, és a megjegyzésbe bekerül: újrafoglalt hívás. A naptárba pedig úgy kerül be, hogy a név mellé bekerül egy szám: 2. Ha annál a hívásnál is továbbfoglalunk, akkor ugyanez a menetrend, akkor 3-as szám kerül a név mellé."

**Egyeztetés:**
- A felirat „Kiss Anna 2.” formájú, mint a gyt naptárában. A szám mindig látszik, a „mai hívások” listában is.
- Az eredeti hívás változatlan marad.

**Változások:**
- **`AppointmentEditorModal.tsx`:**
  - új `rebookOptions` prop; ha meg van adva, felül megjelenik az „átfoglalás” kapcsoló (`ToggleSwitch`);
  - bekapcsolva a „név” mező legördülővé válik („09:00 – Hajdú Zsófia”);
  - a választás kitölti az e-mailt és a telefonszámot, a megjegyzés elejére pedig bekerül: „újrafoglalt hívás”;
  - kikapcsolva a mezők kiürülnek, a megjegyzésből kikerül ez a sor;
  - a mentés csak választott névvel lehetséges, az eredményben megjelenik a `rebookOfId`.
- **`SalesHivasaim.tsx`:**
  - **a legördülő tartalma:** a mai hívások, személyenként (e-mail + név) csak a legutóbbi foglalással;
  - **sorszám:** az új hívás `foglalasSorszam`-a az adott személy eddigi legnagyobb sorszáma + 1 (az eredeti 1-nek számít), így ugyanannak a hívásnak a kétszeri átfoglalása sem ad két 2-est;
  - **megjelenítés:** a naptár az `alkalomSorszam` móddal „Név 2.”-t mutat, a szám sosem vágódik le; a „mai hívások” listában, az előnézetben és a hívás részletein (`CallDetailModal`) is a sorszámos név látszik (`hivasNev`).
- **`calendarData.ts`:** a `SalesCall` új mezői: `foglalasSorszam`, `atfoglaltHivasId`. Új segédfüggvény: `hivasNev()`.
- **Hatókör:** a „hozzárendelések” oldal foglaló ablakában (booking mód) nincs kapcsoló.

**Tesztelve böngészőben:**
- **Kapcsoló:** a naptárban egy üres sávra kattintva megjelent az „átfoglalás” kapcsoló; bekapcsolva a legördülőben a mai hívások voltak (Hajdú Zsófia, Molnár Tamás, Farkas Milán).
- **Kitöltés:** Molnár Tamást választva kitöltődött az e-mail, a telefonszám és a „újrafoglalt hívás” megjegyzés.
- **Láncolás:**
  - mára 17:00-ra átfoglalva „Molnár Tamás 2.” lett;
  - a következő átfoglalásnál a legördülő már a „17:00 – Molnár Tamás 2.” sort kínálta, belőle „Molnár Tamás 3.” lett;
  - a „mai hívások” listában és a naptárban is így látszik, az eredeti 15:00-ás hívás változatlan.
- **Megjelenés:** asztali világos és mobil sötét módban rendben.
- `npm run build` hibamentes.

## 2026.12.14. — Főoldal: a Derekas Levelek doboza sötét módban világosszürke

**Marci kérése:** „a honlap főoldal részénél: a derekas levelek box legyen eltérő (világosszürke színű), mint a háttér, mert így most beleolvad."

**Előzmény:** sötét módban az oldal háttere és a doboz is navy (#1A2634) volt, ezért a doboz beleolvadt. Világos módban a navy doboz jól elvált a világos háttértől.

**Egyeztetés:** sötét módban valódi világosszürke legyen a doboz, sötét szöveggel.

**Változás:**
- **Hatókör:** a főoldali doboz új módosító osztályt kapott (`newsletter-fyb--derekas`); a sötét módú szabályok csak erre vonatkoznak. A Gyorsítósáv regisztrációs panelje ugyanezt az alapstílust használja, az nem változott.
- **Sötét mód:**
  - háttér `--pale-gray` (#C7CBCF), a cím és a szöveg navy, a leírás és a hozzájárulás szövege 80%-os navy;
  - a link, az ikon és a „köszi a feliratkozást” üzenet sötét teal (#005C5C, 4,8:1);
  - az ikon körüli kör halvány navy, az e-mail mező fehér.
- **Világos mód:** változatlan, navy doboz.

**Tesztelve böngészőben:** sötét módban mobilon (375×812) és asztalon a doboz világosszürke (rgb(199, 203, 207)), jól elválik a navy háttértől, a szöveg navy és jól olvasható. Világos módban a doboz továbbra is navy. `npm run build` hibamentes.

## 2026.12.14. — GYT ügyfeleim: rendezhető ügyfél-táblázat

**Marci kérése:** „gyt fiók ügyfeleim: a "kivel dolgozunk"kiemelés kerüljön közvetlenül a váltókapcsoló alá. Alatta az ügyfelek listában jelenjenek meg. A lista oszlopcímei: Név, alkalom (ez a következő alkalom száma), státusz (mai, aktív, utánkövetésben, lezárt), kezdés (ez a kezdési dátum). Az oszlopcímek mellett kis háromszög, amivel az adott oszlop szerint lehet rendezni sorba a táblázatot."

**Egyeztetés:**
- Nem marad sem a kereső, sem a „szűrés” legördülő.
- A magyarázó szöveg is kikerül, mert a lista közvetlenül a kiemelés alá kerül.
- Alapból státusz szerint rendezünk, a mai ügyfelekkel kezdve.

**Változások (`GytUgyfelek.tsx`):**
- **Sorrend:** váltókapcsoló → „kivel dolgozunk?” kiemelés (amíg nincs kiválasztott ügyfél) → táblázat.
- **Oszlopok:**
  - **név**, az „új” jelvénnyel;
  - **alkalom:** a következő alkalom száma (`nextAlkalomForClient`), „3.” formában; utánkövetésben és lezárt ügyfélnél „—”;
  - **státusz:** színes címke. Lezárt / utánkövetésben a `programPhase` alapján, egyébként mai vagy aktív;
  - **kezdés:** kezdési dátum, „2026.06.30.”.
- **„Mai” ügyfél:** akinek mára konzultációja vagy tervezett időpontja van a gyt naptárában. Ez ugyanaz a forrás, mint a naptár „mai konzultációk” listája, kiegészítve a ténylegesen rögzített konzultációkkal. Korábban csak az utóbbit nézte, ezért a naptárban mára látszó ügyfelek nem számítottak „mai”-nak.
- **Rendezés:**
  - minden oszlopcím mellett kis háromszög; a cím ismételt kattintása megfordítja az irányt (▲ növekvő, ▼ csökkenő);
  - az aktív oszlop háromszöge teal, a többi halvány; `aria-sort` jelzi az állapotot;
  - hiányzó érték mindig a lista végére kerül, azonos értéknél név szerint rendez.
- **Kiválasztás:** egy sorra kattintva kiválasztódik az ügyfél, ugyanúgy, mint eddig.
- **Dokumentáció:** a `Fiókok és hozzáférések.md` és a `Design jegyzet.md` frissítve.

**Tesztelve böngészőben:**
- **Alaprendezés:** Kovács Gábor, Péter és Varga Dániel „mai” (az alkalom-szám 3., 5., 1.), utánuk jönnek az aktív ügyfelek, a végén a lezárt Lakatos Márk („—”).
- **Rendezés oszloponként:**
  - kezdés ▲: a legkorábbi elöl, ▼: a legújabb elöl;
  - alkalom szerint a „—” a végén;
  - név szerint ábécérendben;
  - az `aria-sort` helyes.
- **Kiválasztás:** sorra kattintva a videókiosztás nyílik, a kiválasztott ügyféllel.
- **Megjelenés:** mobilon (375×812) sötét módban a táblázat vízszintes görgetés nélkül elfér, a hosszú nevek tördelődnek.
- `npm run build` hibamentes.

## 2026.12.14. — Bugfix-kör lezárása

**Marci kérése:** „ok, mentsük a a bugfix-et"

**Változás:** a `Fejlesztői jegyzetek/2026.12.14. – bugfix-kör.md` véglegesítve. Kikerült a „folyamatban” jelölés, a három pont mellé bekerültek a commitok: 8eec91d átfoglalás, 41b7af5 Derekas Levelek doboz, 36c9990 ügyfél-táblázat.
