// Eenvoudige beveiliging van het beheerscherm met één wachtwoord (ADMIN_PASSWORD).
import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE = "mv_beheer";

function handtekening() {
  const pw = process.env.ADMIN_PASSWORD || "";
  return crypto.createHmac("sha256", pw).update("master-value-beheer").digest("hex");
}

export function wachtwoordJuist(pogingen) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  const a = Buffer.from(String(pogingen || ""));
  const b = Buffer.from(pw);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function zetSessie() {
  const c = await cookies();
  c.set(COOKIE, handtekening(), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 12 });
}

export async function wisSessie() {
  const c = await cookies();
  c.delete(COOKIE);
}

export async function isBeheerder() {
  if (!process.env.ADMIN_PASSWORD) return false;
  const c = await cookies();
  const v = c.get(COOKIE)?.value || "";
  const h = handtekening();
  return v.length === h.length && crypto.timingSafeEqual(Buffer.from(v), Buffer.from(h));
}
