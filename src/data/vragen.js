import domeinData from "./domeinen.json";

export const domeinen = domeinData.domains;

export const pijlers = ["Aantrekkelijk", "Overdraagbaar", "Voorspelbaar", "Controleerbaar"];

export const profielVragen = [
  {
    id: "P1",
    vraag: "In welke sector is uw bedrijf actief?",
    opties: ["Productie", "Handel", "Diensten"],
  },
  {
    id: "P2",
    vraag: "Hoeveel medewerkers telt uw bedrijf?",
    opties: ["Minder dan 10", "10 tot 24", "25 tot 49", "50 tot 99", "100 of meer"],
  },
  {
    id: "P3",
    vraag: "Wat is uw jaaromzet ongeveer?",
    opties: ["Minder dan €2 miljoen", "€2 tot 5 miljoen", "€5 tot 10 miljoen", "€10 tot 25 miljoen", "Meer dan €25 miljoen"],
  },
  {
    id: "P4",
    vraag: "Wat is uw rol in het bedrijf?",
    opties: ["Eigenaar-bestuurder", "Mede-eigenaar", "Andere"],
  },
];

// rood: het antwoord dat een rode vlag geeft. sector: alleen tonen bij productie en handel.
export const knockOuts = [
  {
    id: "KO1",
    vraag: "Haalt één klant meer dan 30% van uw omzet, zonder schriftelijk contract?",
    rood: "Ja",
    label: "Meer dan 30% van de omzet bij één klant, zonder contract",
    uitleg: "Een koper ziet hier het risico dat een groot deel van de omzet met de eigenaar mee vertrekt. Dit gaat in elk traject eerst.",
    werkpunten: "3.1 en 3.2",
  },
  {
    id: "KO2",
    vraag: "Is er naast u minstens één leidinggevende die zelfstandig echte beslissingen neemt?",
    rood: "Nee",
    label: "Geen leidinggevende naast de eigenaar",
    uitleg: "Zonder tweede leidinggevende koopt een koper een bedrijf dat niemand kan leiden na de closing.",
    werkpunten: "5.3",
  },
  {
    id: "KO3",
    vraag: "Heeft het bedrijf vandaag een achterstand bij de fiscus of de RSZ?",
    rood: "Ja",
    label: "Achterstallige fiscale of sociale schulden",
    uitleg: "Een achterstand bij fiscus of RSZ volgt het bedrijf naar de koper en ondermijnt het vertrouwen in de cijfers.",
    werkpunten: "9.5",
  },
  {
    id: "KO4",
    vraag: "Sluiten de jaarcijfers aan bij de cijfers die u intern opvolgt?",
    rood: "Nee",
    label: "Jaarcijfers sluiten niet aan bij de interne rapportering",
    uitleg: "Als de jaarcijfers en de interne cijfers verschillen, gelooft een koper geen van beide.",
    werkpunten: "8.1 en 8.9",
  },
  {
    id: "KO5",
    vraag: "Ontbreekt er een omgevingsvergunning of erkenning, of is er een vervallen of te beperkt voor wat u vandaag doet?",
    rood: "Ja",
    label: "Ontbrekende of vervallen omgevingsvergunning of erkenning",
    uitleg: "Zonder passende vergunning kan een koper de activiteit niet zonder risico voortzetten.",
    werkpunten: "11.3 en 11.4",
    sector: true,
  },
  {
    id: "KO6",
    vraag: "Is er een recent bodemattest, en indien nodig een saneringsplan, voor uw bedrijfsterrein?",
    rood: "Nee",
    label: "Geen recent bodemattest of saneringsplan",
    uitleg: "Een onbekende bodemsituatie leidt tot een specifieke vrijwaring of een lagere prijs.",
    werkpunten: "11.5",
    sector: true,
  },
  {
    id: "KO7",
    vraag: "Zitten kritische contracten, personeel, merk of software in een andere vennootschap dan de werkvennootschap?",
    rood: "Ja",
    label: "De werkvennootschap kan niet zelfstandig draaien",
    uitleg: "Een koper moet weten dat alles wat het bedrijf nodig heeft, mee overgaat bij de verkoop.",
    werkpunten: "12.1 en 12.2",
  },
  {
    id: "KO8",
    vraag: "Zit er vastgoed of niet-bedrijfsmatig vermogen in de werkvennootschap, of huurt u van uzelf zonder contract, zonder plan voor een verkoop?",
    rood: "Ja",
    label: "Vastgoed of niet-bedrijfsmatig vermogen vervlochten met het bedrijf",
    uitleg: "Vermengd vermogen maakt de structuur van een verkoop onduidelijk en de waardering moeilijk.",
    werkpunten: "9.7, 10.5 en 12.3",
  },
];

export const eigenaarVragen = [
  {
    id: "E.1",
    vraag: "Wanneer denkt u eraan om uw bedrijf geheel of gedeeltelijk over te dragen?",
    opties: ["Binnen 2 jaar", "Over 2 tot 5 jaar", "Over meer dan 5 jaar", "Weet ik nog niet"],
  },
  {
    id: "E.2",
    vraag: "Wilt u na een verkoop nog actief blijven in het bedrijf?",
    opties: ["Ja, enkele jaren", "Een korte overgang", "Nee", "Weet ik nog niet"],
  },
  {
    id: "E.5",
    vraag: "Is er een schriftelijk noodplan als u morgen uitvalt: volmachten, mandaten en afspraken met de aandeelhouders?",
    opties: ["Ja", "Nee"],
  },
];

export const niveaus = [
  { tot: 25, naam: "Kwetsbaar", tekst: "Dealbreaker of zware korting waarschijnlijk." },
  { tot: 50, naam: "Informeel", tekst: "Het werkt, maar steunt op personen en vertrouwen." },
  { tot: 70, naam: "Gestructureerd", tekst: "Afspraken bestaan, maar het bewijs is onvolledig." },
  { tot: 90, naam: "Overdraagbaar", tekst: "Het werkt zonder de eigenaar en is grotendeels gedocumenteerd." },
  { tot: 100, naam: "Koperklaar", tekst: "Voor een koper is dit domein een formaliteit." },
];
