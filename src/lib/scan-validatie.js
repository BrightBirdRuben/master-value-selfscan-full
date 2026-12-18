// Controleert wat de klant of de beheerder doorstuurt, zodat alleen bekende velden met geldige waarden worden bewaard.
import { alleWerkpunten, vProfiel, vEigenaar, WEET_NIET, KOPERTYPES } from "../data/volledig-config";
import { knockOuts } from "../data/vragen";

const WP = new Set(alleWerkpunten.map((w) => w.id));
const KEUZE = Object.fromEntries([...vProfiel, ...vEigenaar].map((v) => [v.id, v]));
const KO = new Set(knockOuts.map((k) => k.id));
const tekst = (v, max = 2000) => (typeof v === "string" ? v.slice(0, max) : undefined);

export function schoonAntwoorden(inp = {}) {
  const uit = {};
  for (const [k, v] of Object.entries(inp || {})) {
    if (KO.has(k) && (v === "Ja" || v === "Nee")) uit[k] = v;
    else if (KEUZE[k]?.opties && KEUZE[k].opties.includes(v)) uit[k] = v;
    else if (k.endsWith(":tekst") && KEUZE[k.slice(0, -6)]) uit[k] = tekst(v);
    else if (KEUZE[k] && !KEUZE[k].opties) uit[k] = tekst(v);
  }
  return uit;
}

export function schoonScores(inp = {}) {
  const uit = {};
  for (const [k, v] of Object.entries(inp || {})) {
    if (WP.has(k) && (v === 0 || v === 1 || v === 2 || v === WEET_NIET)) uit[k] = v;
  }
  return uit;
}

export function schoonTeksten(inp = {}) {
  const uit = {};
  for (const [k, v] of Object.entries(inp || {})) if (WP.has(k) && typeof v === "string") uit[k] = v.slice(0, 2000);
  return uit;
}

export function schoonValidatie(inp = {}) {
  const uit = {};
  for (const [k, v] of Object.entries(inp || {})) {
    if (WP.has(k) && ["0", "1", "2", "nvt", ""].includes(String(v))) uit[k] = String(v);
    if (KO.has(k) && ["Ja", "Nee", ""].includes(v)) uit[k] = v;
  }
  return uit;
}

export function geldigKopertype(k) {
  return k === null || k === "" || Object.prototype.hasOwnProperty.call(KOPERTYPES, k);
}

// Wat de klant te zien krijgt: geen interne notities, en de validatie pas na vrijgave.
export function voorKlant(scan) {
  const { notities, email, ...rest } = scan;
  if (!scan.rapportVrijgegeven) delete rest.validatie;
  return rest;
}
