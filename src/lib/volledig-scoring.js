import { vDomeinen, KOPERTYPES, ZWAAR_GEWICHT, kopertypeUitEigenaar, FORMULES, WEET_NIET } from "../data/volledig-config";
import { knockOuts, niveaus } from "../data/vragen";

export function niveau(pct) {
  return niveaus.find((n) => pct <= n.tot) || niveaus[niveaus.length - 1];
}

export function geldt(werkpunt, sector) {
  if (!werkpunt.sector) return true;
  if (werkpunt.geldtVoor === "Productie en handel") return sector === "Productie" || sector === "Handel";
  return sector === "Productie";
}

export function zichtbareKO(sector) {
  return knockOuts.filter((k) => !k.sector || sector === "Productie" || sector === "Handel");
}

// Score van één werkpunt. bron "zelf" of "gevalideerd" (valt terug op zelf waar niet gevalideerd).
function punten(scan, id, bron) {
  if (bron === "gevalideerd" && scan.validatie && scan.validatie[id] !== undefined && scan.validatie[id] !== "") {
    const v = scan.validatie[id];
    return v === "nvt" ? "nvt" : Number(v);
  }
  const z = scan.scores?.[id];
  if (z === undefined || z === WEET_NIET) return 0;
  return Number(z);
}

export function voortgang(scan) {
  const sector = scan.antwoorden?.P1;
  let totaal = 0, ingevuld = 0;
  const perDomein = {};
  for (const d of vDomeinen) {
    let t = 0, i = 0;
    for (const w of d.werkpunten) {
      if (!geldt(w, sector)) continue;
      t++;
      if (scan.scores?.[w.id] !== undefined) i++;
    }
    perDomein[d.nr] = { totaal: t, ingevuld: i };
    totaal += t;
    ingevuld += i;
  }
  return { totaal, ingevuld, pct: totaal ? Math.round((ingevuld / totaal) * 100) : 0, perDomein };
}

export function berekenVolledig(scan, bron = "zelf") {
  const sector = scan.antwoorden?.P1;
  const koperKey = scan.kopertype || kopertypeUitEigenaar(scan.antwoorden || {});
  const koper = koperKey ? { key: koperKey, ...KOPERTYPES[koperKey] } : null;

  const domeinScores = vDomeinen.map((d) => {
    let som = 0, max = 0, weetNiet = 0, gevalideerd = 0;
    const werkpunten = [];
    for (const w of d.werkpunten) {
      if (!geldt(w, sector)) continue;
      const p = punten(scan, w.id, bron);
      if (p === "nvt") continue;
      som += p;
      max += 2;
      if (scan.scores?.[w.id] === WEET_NIET) weetNiet++;
      if (scan.validatie?.[w.id] !== undefined && scan.validatie[w.id] !== "") gevalideerd++;
      werkpunten.push({ ...w, score: p, zelf: scan.scores?.[w.id], validatie: scan.validatie?.[w.id], opmerking: scan.opmerkingen?.[w.id], notitie: scan.notities?.[w.id] });
    }
    const pct = max ? Math.round((som / max) * 100) : 0;
    const gewicht = koper && koper.zwaar.includes(d.nr) ? ZWAAR_GEWICHT : 1;
    return { ...d, werkpunten, som, max, pct, niveau: niveau(pct), gewicht, weetNiet, gevalideerd };
  });

  const som = domeinScores.reduce((s, d) => s + d.som, 0);
  const max = domeinScores.reduce((s, d) => s + d.max, 0);
  const totaal = max ? Math.round((som / max) * 100) : 0;
  const gewogen = Math.round(
    domeinScores.reduce((s, d) => s + d.pct * d.gewicht, 0) / domeinScores.reduce((s, d) => s + d.gewicht, 0)
  );

  const pijlers = ["Aantrekkelijk", "Overdraagbaar", "Voorspelbaar", "Controleerbaar"].map((p) => {
    const ds = domeinScores.filter((d) => d.pijler === p);
    const pct = Math.round(ds.reduce((s, d) => s + d.pct, 0) / ds.length);
    return { naam: p, pct, niveau: niveau(pct) };
  });

  const laagste = Math.min(...domeinScores.map((d) => d.pct));
  const vloer = domeinScores.filter((d) => d.pct === laagste);
  const onder50 = domeinScores.filter((d) => d.pct < 50);

  const koAntwoord = (k) =>
    bron === "gevalideerd" && scan.validatie?.[k.id] ? scan.validatie[k.id] : scan.antwoorden?.[k.id];
  const vlaggen = zichtbareKO(sector).filter((k) => koAntwoord(k) === k.rood);
  const koDomeinen = new Set(vlaggen.flatMap((k) => (k.werkpunten.match(/\d+(?=\.\d)/g) || []).map(Number)));

  // Voorstel van formule en startdomeinen
  const werkDomeinen = domeinScores
    .filter((d) => d.pct < 70 || koDomeinen.has(d.nr))
    .sort((a, b) => (koDomeinen.has(b.nr) - koDomeinen.has(a.nr)) || a.pct / a.gewicht - b.pct / b.gewicht || a.nr - b.nr);
  let fi = werkDomeinen.length <= 4 ? 0 : werkDomeinen.length <= 6 ? 1 : 2;
  const redenen = [];
  if (scan.antwoorden?.["E.1"] === "Binnen 2 jaar" && fi < 2) {
    fi++;
    redenen.push("de overdracht binnen twee jaar gepland is");
  }
  if (vlaggen.length >= 3 && fi < 2) {
    fi++;
    redenen.push(`er ${vlaggen.length} knock-outs openstaan`);
  }
  const formule = FORMULES[fi];
  const startDomeinen = werkDomeinen.slice(0, formule.domeinen);

  return {
    bron, sector, koper, domeinScores, pijlers, som, max, totaal, gewogen, totaalNiveau: niveau(totaal),
    vloer, onder50, vlaggen, koDomeinen, verkoopklaar: onder50.length === 0 && vlaggen.length === 0,
    voorstel: { formule, startDomeinen, werkDomeinen, redenen },
    weetNiet: domeinScores.reduce((s, d) => s + d.weetNiet, 0),
    gevalideerd: domeinScores.reduce((s, d) => s + d.gevalideerd, 0),
  };
}
