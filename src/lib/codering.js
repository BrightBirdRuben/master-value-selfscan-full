// Zet de antwoorden om in een korte code voor de link naar het uitgebreide rapport.
// De code bevat alleen antwoorden, geen naam of e-mailadres, en staat achter # zodat ze niet naar de server gaat.
import { domeinen, profielVragen, eigenaarVragen, knockOuts } from "../data/vragen";

const KEUZE = [...profielVragen, ...eigenaarVragen];
const DOMEINVRAGEN = domeinen.flatMap((d) => d.vragen.map((v) => v.id));
const VERSIE = "1";

export function codeer(antwoorden) {
  const k = KEUZE.map((v) => {
    const i = v.opties.indexOf(antwoorden[v.id]);
    return i < 0 ? "x" : String(i);
  }).join("");
  const d = DOMEINVRAGEN.map((id) => (antwoorden[id] === undefined ? "x" : String(antwoorden[id]))).join("");
  const ko = knockOuts.map((x) => (antwoorden[x.id] === "Ja" ? "j" : antwoorden[x.id] === "Nee" ? "n" : "x")).join("");
  return `${VERSIE}-${k}-${d}-${ko}`;
}

export function decodeer(code) {
  const delen = (code || "").split("-");
  if (delen.length !== 4 || delen[0] !== VERSIE) return null;
  const [, k, d, ko] = delen;
  if (k.length !== KEUZE.length || d.length !== DOMEINVRAGEN.length || ko.length !== knockOuts.length) return null;
  const a = {};
  KEUZE.forEach((v, i) => {
    const n = Number(k[i]);
    if (!Number.isNaN(n) && v.opties[n] !== undefined) a[v.id] = v.opties[n];
  });
  DOMEINVRAGEN.forEach((id, i) => {
    const n = Number(d[i]);
    if (n === 0 || n === 1 || n === 2) a[id] = n;
  });
  knockOuts.forEach((x, i) => {
    if (ko[i] === "j") a[x.id] = "Ja";
    if (ko[i] === "n") a[x.id] = "Nee";
  });
  return a;
}
