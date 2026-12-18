import { domeinen, pijlers, knockOuts, niveaus } from "../data/vragen";

export function niveau(pct) {
  return niveaus.find((n) => pct <= n.tot) || niveaus[niveaus.length - 1];
}

export function geldtSector(antwoorden) {
  return antwoorden.P1 === "Productie" || antwoorden.P1 === "Handel";
}

export function zichtbareKnockOuts(antwoorden) {
  return knockOuts.filter((k) => !k.sector || geldtSector(antwoorden));
}

// antwoorden: { "1.2": 0|1|2, "KO1": "Ja"|"Nee", "P1": "...", "E.1": "..." }
export function bereken(antwoorden) {
  const domeinScores = domeinen.map((d) => {
    const punten = d.vragen.reduce((s, v) => s + (antwoorden[v.id] ?? 0), 0);
    const max = d.vragen.length * 2;
    const pct = Math.round((punten / max) * 100);
    const werkpunten = d.vragen
      .filter((v) => (antwoorden[v.id] ?? 0) < 2)
      .map((v) => ({ ...v, score: antwoorden[v.id] ?? 0 }));
    return { ...d, punten, max, pct, niveau: niveau(pct), werkpunten };
  });

  const pijlerScores = pijlers.map((p) => {
    const ds = domeinScores.filter((d) => d.pijler === p);
    const pct = Math.round(ds.reduce((s, d) => s + d.pct, 0) / ds.length);
    return { naam: p, pct, niveau: niveau(pct) };
  });

  const totaalPunten = domeinScores.reduce((s, d) => s + d.punten, 0);
  const totaalMax = domeinScores.reduce((s, d) => s + d.max, 0);
  const totaal = Math.round((totaalPunten / totaalMax) * 100);

  const laagste = Math.min(...domeinScores.map((d) => d.pct));
  const vloer = domeinScores.filter((d) => d.pct === laagste);
  const onder50 = domeinScores.filter((d) => d.pct < 50);

  const vlaggen = zichtbareKnockOuts(antwoorden).filter((k) => antwoorden[k.id] === k.rood);

  const verkoopklaar = onder50.length === 0 && vlaggen.length === 0;

  // Top 3: knock-outs eerst, dan de laagste domeinen.
  const prioriteiten = [
    ...vlaggen.map((k) => ({ soort: "knockout", titel: k.label, tekst: k.uitleg, ref: `Werkpunten ${k.werkpunten}` })),
    ...[...domeinScores]
      .sort((a, b) => a.pct - b.pct || a.nr - b.nr)
      .filter((d) => d.pct < 100)
      .map((d) => ({
        soort: "domein",
        titel: `Domein ${d.nr} · ${d.naam}`,
        tekst: `Een koper vraagt hier: "${d.kopersbezwaar}"`,
        ref: d.werkpunten.map((w) => `${w.id} ${w.werkpunt}`).join(" · "),
      })),
  ].slice(0, 3);

  return { domeinScores, pijlerScores, totaal, totaalNiveau: niveau(totaal), vloer, onder50, vlaggen, verkoopklaar, prioriteiten };
}
