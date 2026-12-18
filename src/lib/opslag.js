// Opslag van de volledige scans.
// Op Vercel: Upstash Redis via de REST-API (variabelen KV_REST_API_URL en KV_REST_API_TOKEN,
// of UPSTASH_REDIS_REST_URL en UPSTASH_REDIS_REST_TOKEN). Lokaal zonder die variabelen: een JSON-bestand.
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const LOKAAL = path.join(process.env.LOCAL_STORE_DIR || "/tmp", "master-value-scans.json");

export const heeftDatabase = Boolean(URL_ && TOKEN);

async function redis(...cmd) {
  const r = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Database-fout ${r.status}`);
  return (await r.json()).result;
}

async function leesLokaal() {
  try {
    return JSON.parse(await fs.readFile(LOKAAL, "utf8"));
  } catch {
    return {};
  }
}
async function schrijfLokaal(alles) {
  await fs.writeFile(LOKAAL, JSON.stringify(alles));
}

export function nieuwToken() {
  return crypto.randomBytes(12).toString("base64url");
}

export function geldigToken(t) {
  return typeof t === "string" && /^[A-Za-z0-9_-]{12,40}$/.test(t);
}

export async function haalScan(token) {
  if (!geldigToken(token)) return null;
  if (heeftDatabase) {
    const v = await redis("GET", `scan:${token}`);
    return v ? JSON.parse(v) : null;
  }
  return (await leesLokaal())[token] || null;
}

export async function bewaarScan(scan) {
  scan.bijgewerkt = new Date().toISOString();
  if (heeftDatabase) {
    await redis("SET", `scan:${scan.token}`, JSON.stringify(scan));
    await redis("SADD", "scans", scan.token);
    return scan;
  }
  const alles = await leesLokaal();
  alles[scan.token] = scan;
  await schrijfLokaal(alles);
  return scan;
}

export async function alleScans() {
  if (heeftDatabase) {
    const tokens = (await redis("SMEMBERS", "scans")) || [];
    if (!tokens.length) return [];
    const waarden = await redis("MGET", ...tokens.map((t) => `scan:${t}`));
    return waarden.filter(Boolean).map((v) => JSON.parse(v));
  }
  return Object.values(await leesLokaal());
}

export async function verwijderScan(token) {
  if (!geldigToken(token)) return;
  if (heeftDatabase) {
    await redis("DEL", `scan:${token}`);
    await redis("SREM", "scans", token);
    return;
  }
  const alles = await leesLokaal();
  delete alles[token];
  await schrijfLokaal(alles);
}
