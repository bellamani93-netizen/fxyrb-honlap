// Szintlépési gratuláló üzenetek (2026.12.07., Marci kérésére: "2 hetente van
// szintlépés. Ezekhez külön lehetne gratuláló üzenet." — "írd meg").
// TERVEZET: a szövegeket Marci javítja / jóváhagyja.
//
// A program 12 szint (Marci, 2026.12.07.: "fix 12"): 1–6. szint az
// együttműködés (a 6. szintet a gyógytornász a 6. alkalmon még személyesen
// tanítja be), a 7. szinttől az utánkövetés. Az utolsó és az utolsó előtti
// szint üzenete a szintszámból adódik (11., 12.). A 13. szint (ha az ügyfél
// tornaszint-sorrendje 13 szintes) csak extra, saját üzenettel.

const SZINTENKENT: Record<number, string> = {
  2: 'Túl vagy az első két héten! Az eleje a legnehezebb: kialakítani a napi rutint. Ez most megvan, innen építkezünk tovább.',
  3: 'Egy hónapja csinálod. A napi torna lassan a napod természetes része lesz, és pont ez a cél.',
  4: 'Félúton jársz az együttműködésben. Amit eddig felépítettél, az a te kitartásod eredménye.',
  5: 'Még két szint, és önállóan folytatod. Használd ki a konzultációkat: kérdezz bátran mindent, amit később egyedül is tudni szeretnél.',
  6: 'Az együttműködés utolsó szintje: ezt még a gyógytornászod tanítja be személyesen. Ha van még kérdésed, most tedd fel.',
  7: 'Mostantól önállóan folytatod, és ez nagy lépés. A gyógytornászod az utánkövetés alatt is látja a checklistedet, kérdést pedig bármikor küldhetsz.',
  8: 'Megvan az első önálló szinted! Bebizonyítottad, hogy egyedül is megy.',
  9: 'Négy hónapja tartod a ritmust. Sokaknál ilyenkor alábbhagy a lendület, nálad nem.',
  10: 'Túl vagy a program háromnegyedén. Minden rögzített nap számít.',
}

/** a szintre lépéskor megjelenő gratuláló üzenet */
export function szintlepesUzenet(szint: number, szintekSzama: number): string {
  if (szint > szintekSzama) return 'Ez már ráadás! A program 12 szintje mögötted van, ez az extra szint a plusz kihívás.'
  if (szint === szintekSzama) return 'Elérted az utolsó szintet! Ez a két hét a befejezésé: hozd ki belőle a legtöbbet.'
  if (szint === szintekSzama - 1 && szint > 6) return 'Az utolsó előtti szintnél jársz. Hajrá, a cél már látszik!'
  if (SZINTENKENT[szint]) return SZINTENKENT[szint]
  const hatra = szintekSzama - szint + 1
  return `Már csak ${hatra} szint van hátra. Amit eddig elértél, azt senki nem veheti el tőled.`
}

/** a program végén (az utolsó szint 14. napja után) megjelenő záróüzenet */
export function programVegeUzenet(szintekSzama: number): string {
  return `Végigcsináltad mind a(z) ${szintekSzama} szintet! Hónapokon át, nap mint nap kitartottál. Ez a te eredményed, büszke lehetsz magadra.`
}
