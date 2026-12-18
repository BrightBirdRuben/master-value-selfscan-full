import { isBeheerder } from "../../../../src/lib/beheer-auth";
import { alleScans, bewaarScan, nieuwToken, heeftDatabase } from "../../../../src/lib/opslag";
import { berekenVolledig, voortgang } from "../../../../src/lib/volledig-scoring";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isBeheerder())) return Response.json({ fout: "Niet aangemeld" }, { status: 401 });
  const scans = (await alleScans())
    .map((s) => {
      const v = voortgang(s);
      const r = berekenVolledig(s);
      return {
        token: s.token, bedrijf: s.bedrijf, contactnaam: s.contactnaam, email: s.email, status: s.status,
        aangemaakt: s.aangemaakt, bijgewerkt: s.bijgewerkt, ingediend: s.ingediend, voortgang: v.pct,
        score: v.ingevuld ? r.totaal : null, gevalideerd: r.gevalideerd, rapportVrijgegeven: !!s.rapportVrijgegeven,
      };
    })
    .sort((a, b) => (b.aangemaakt || "").localeCompare(a.aangemaakt || ""));
  return Response.json({ scans, heeftDatabase });
}

export async function POST(req) {
  if (!(await isBeheerder())) return Response.json({ fout: "Niet aangemeld" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const bedrijf = String(b.bedrijf || "").trim().slice(0, 200);
  if (!bedrijf) return Response.json({ fout: "Geef minstens de naam van het bedrijf." }, { status: 400 });
  const scan = {
    token: nieuwToken(), bedrijf,
    contactnaam: String(b.contactnaam || "").trim().slice(0, 200),
    email: String(b.email || "").trim().slice(0, 200),
    status: "open", aangemaakt: new Date().toISOString(),
    antwoorden: {}, scores: {}, opmerkingen: {}, validatie: {}, notities: {}, kopertype: null, rapportVrijgegeven: false,
  };
  await bewaarScan(scan);
  return Response.json({ ok: true, token: scan.token });
}
