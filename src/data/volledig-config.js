import data from "./volledig.json";

export const vDomeinen = data.domeinen;
export const alleWerkpunten = vDomeinen.flatMap((d) => d.werkpunten.map((w) => ({ ...w, domein: d.nr })));

// Antwoord "Weet ik niet" telt als 0 punten, maar wordt apart gemarkeerd.
export const WEET_NIET = "?";

// Kopertypes uit de methodiek. De zwaarst wegende domeinen krijgen een startgewicht van 1,5;
// de andere 1. Te kalibreren op de eerste tien dossiers.
export const KOPERTYPES = {
  integratie: {
    naam: "Strategische koper, integratie",
    zoekt: "Klanten, dichtheid en synergie; uw overhead verdwijnt.",
    zwaar: [3, 1, 11],
    past: "Een eigenaar die snel wil vertrekken.",
  },
  behoud: {
    naam: "Strategische koper, behoud",
    zoekt: "Een team en capaciteit om op te bouwen.",
    zwaar: [6, 5, 2],
    past: "Een eigenaar die wil blijven of zijn team wil beschermen.",
  },
  platform: {
    naam: "Buy-and-build-platform",
    zoekt: "Propere cijfers en een snelle integratie.",
    zwaar: [8, 9, 7, 12],
    past: "Een eigenaar die wil blijven en eventueel herinvesteert.",
  },
  ondernemer: {
    naam: "Ondernemer-overnemer (MBI, searchfund of MBO)",
    zoekt: "Continuïteit en financierbaarheid.",
    zwaar: [4, 9, 6],
    past: "Een eigenaar die een overgangsperiode en een vendor loan aanvaardt.",
  },
};
export const ZWAAR_GEWICHT = 1.5;

export function kopertypeUitEigenaar(e) {
  if (e["E.2"] === "Ja, enkele jaren") return e["E.3"] === "Herinvesteren in de koper" ? "platform" : "behoud";
  if (e["E.2"] === "Een korte overgang") return "ondernemer";
  if (e["E.2"] === "Nee") return "integratie";
  return null;
}

export const vProfiel = [
  { id: "P1", vraag: "In welke sector is uw bedrijf actief?", opties: ["Productie", "Handel", "Diensten"] },
  { id: "P2", vraag: "Hoeveel medewerkers telt uw bedrijf?", opties: ["Minder dan 10", "10 tot 24", "25 tot 49", "50 tot 99", "100 of meer"] },
  { id: "P3", vraag: "Wat is uw jaaromzet ongeveer?", opties: ["Minder dan €2 miljoen", "€2 tot 5 miljoen", "€5 tot 10 miljoen", "€10 tot 25 miljoen", "Meer dan €25 miljoen"] },
  { id: "P4", vraag: "Wat is uw rol in het bedrijf?", opties: ["Eigenaar-bestuurder", "Mede-eigenaar", "Andere"] },
];

// Volledige eigenaarscheck E.1 tot E.7. Telt niet mee in de score.
export const vEigenaar = [
  { id: "E.1", vraag: "Wanneer denkt u eraan om uw bedrijf geheel of gedeeltelijk over te dragen?", opties: ["Binnen 2 jaar", "Over 2 tot 5 jaar", "Over meer dan 5 jaar", "Weet ik nog niet"], tekst: "Waarom wilt u (ooit) verkopen of overdragen?" },
  { id: "E.2", vraag: "Wilt u na een verkoop nog actief blijven in het bedrijf?", opties: ["Ja, enkele jaren", "Een korte overgang", "Nee", "Weet ik nog niet"] },
  { id: "E.3", vraag: "Welk scenario ligt het meest voor de hand?", opties: ["Volledige verkoop", "Gedeeltelijke verkoop", "Familiale opvolging", "Overname door het management (MBO)", "Herinvesteren in de koper", "Weet ik nog niet"] },
  { id: "E.4", vraag: "Wat moet een verkoop u netto opleveren, en wat doet u daarna met het vermogen?", opties: null, tekst: "Uw antwoord (optioneel, vertrouwelijk)" },
  { id: "E.5", vraag: "Is er een schriftelijk noodplan als u morgen uitvalt: volmachten, mandaten en afspraken met de aandeelhouders?", opties: ["Ja", "Gedeeltelijk", "Nee"] },
  { id: "E.6", vraag: "Is er iets in uw verleden of omgeving dat een koper moet weten?", opties: null, tekst: "Vertrouwelijke notitie voor uw adviseur (optioneel)" },
  { id: "E.7", vraag: "Bent u klaar om los te laten?", opties: ["Ja", "Ik twijfel", "Nee, nog niet"] },
];

export const FORMULES = [
  { naam: "Basis", prijs: "€1.500", domeinen: 4 },
  { naam: "Plus", prijs: "€2.500", domeinen: 6 },
  { naam: "Intensief", prijs: "€3.750", domeinen: 8 },
];
