// Szintlépési gratuláló üzenetek (2026.12.07., Marci kérésére: "2 hetente van
// szintlépés. Ezekhez külön lehetne gratuláló üzenet." — "írd meg").
// TERVEZET: a szövegeket Marci javítja / jóváhagyja.
//
// A program 12 szint (Marci, 2026.12.07.: "fix 12"): 1–6. szint az
// együttműködés (a 6. szintet a gyógytornász a 6. alkalmon még személyesen
// tanítja be, de az ügyfél már önállóan végzi), a 7. szinttől az utánkövetés.
//
// Az üzenetek a LEZÁRT szinthez tartoznak (Marci, 2026.12.07.: "az adott
// szint gratuláló üzenete mindig a szint végén jelenik meg"): az N. üzenet az
// N. szint végén, a következő szintre lépéskor jelenik meg. A 12. szint vége
// egyben a program vége, annak a záróüzenete a gratuláció ("12. üzenet már
// gratuláció, hiszen végigért a 12 szinten").
// Marci kérései: az 5. szint végén szólunk, hogy a következő szintet még a
// gyógytornász tanítja be személyesen, kérdezzen; a 6. szint végén: túl van az
// első önálló szintjén, segítséget az "utánkövetés" menüben kérhet, a
// csoportos konzultáción válaszolunk.

const SZINT_VEGEN: Record<number, string> = {
  1: 'Túl vagy az első két héten! Az eleje a legnehezebb: kialakítani a napi rutint. Ez most megvan, innen építkezünk tovább.',
  2: 'Egy hónapja csinálod. A napi torna lassan a napod természetes része lesz, és pont ez a cél.',
  3: 'Félúton jársz az együttműködésben. Amit eddig felépítettél, az a te kitartásod eredménye.',
  4: 'Még két személyes alkalom van hátra. Használd ki őket: kérdezz bátran mindent, amit később egyedül is tudni szeretnél.',
  5: 'A következő szintet még a gyógytornászod tanítja be személyesen. Ha van kérdésed, most tedd fel!',
  6: 'Túl vagy az első önálló szinteden! Ha segítségre van szükséged, az „utánkövetés” menüben tedd fel a kérdésed, és a csoportos konzultáción megválaszoljuk.',
  7: 'Már a második önálló szinted is megvan. A napi rutin a tiéd, egyedül is tartod.',
  8: 'Négy hónapja tartod a ritmust. Sokaknál ilyenkor alábbhagy a lendület, nálad nem.',
  9: 'Túl vagy a program háromnegyedén. Minden rögzített nap számít.',
  10: 'Jön az utolsó előtti szint. Hajrá, a cél már látszik!',
  11: 'Már csak egy szint van hátra! Ez a két hét a befejezésé: hozd ki belőle a legtöbbet.',
}

/** a lezárt szint végén (a következő szintre lépéskor) megjelenő gratuláló üzenet */
export function szintVegeUzenet(lezartSzint: number, szintekSzama: number): string {
  // a 12. szint után csak annál jár szintlépés, akinek 13 szintes a sorrendje
  if (lezartSzint >= szintekSzama) return 'Ez már ráadás! A program 12 szintje mögötted van, ez az extra szint a plusz kihívás.'
  if (SZINT_VEGEN[lezartSzint]) return SZINT_VEGEN[lezartSzint]
  const hatra = szintekSzama - lezartSzint
  return `Már csak ${hatra} szint van hátra. Amit eddig elértél, azt senki nem veheti el tőled.`
}

/** a program végén (az utolsó szint 14. napja után) megjelenő záróüzenet */
export function programVegeUzenet(szintekSzama: number): string {
  return `Végigértél mind a(z) ${szintekSzama} szinten! Hónapokon át, nap mint nap kitartottál. Ez a te eredményed, büszke lehetsz magadra.`
}
