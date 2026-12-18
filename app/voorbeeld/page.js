import "../rapport.css";
import UitgebreidRapport from "../UitgebreidRapport";

export const metadata = { title: "Voorbeeld uitgebreid rapport · Master Value", robots: { index: false } };

// Fictief voorbeeldbedrijf om het uitgebreide rapport te valideren.
const VOORBEELD = {
  P1: "Productie", P2: "25 tot 49", P3: "€5 tot 10 miljoen", P4: "Eigenaar-bestuurder",
  "1.2": 1, "1.3": 1, "2.1": 1, "2.3": 0, "3.2": 0, "3.3": 1, "4.2": 0, "4.7": 0,
  "5.2": 1, "5.4": 1, "6.1": 1, "6.7": 2, "7.2": 1, "7.5": 2, "8.1": 1, "8.2": 0,
  "9.6": 0, "9.9": 1, "10.3": 1, "10.5": 0, "11.2": 1, "11.3": 0, "12.7": 0, "12.8": 0,
  KO1: "Nee", KO2: "Nee", KO3: "Nee", KO4: "Ja", KO5: "Nee", KO6: "Nee", KO7: "Nee", KO8: "Ja",
  "E.1": "Over 2 tot 5 jaar", "E.2": "Een korte overgang", "E.5": "Nee",
};

export default function Voorbeeld() {
  return <main style={{ maxWidth: 900 }}><UitgebreidRapport antwoorden={VOORBEELD} naam="Voorbeeldbedrijf" datum="9 december 2026" voorbeeld /></main>;
}
