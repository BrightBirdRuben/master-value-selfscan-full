import { haalScan, bewaarScan } from "../../../../src/lib/opslag";
import { schoonAntwoorden, schoonScores, schoonTeksten, voorKlant } from "../../../../src/lib/scan-validatie";

export const dynamic = "force-dynamic";

export async function GET(_req, { params }) {
  const { token } = await params;
  const scan = await haalScan(token);
  if (!scan) return Response.json({ fout: "Deze link is niet geldig." }, { status: 404 });
  return Response.json(voorKlant(scan));
}

export async function PUT(req, { params }) {
  const { token } = await params;
  const scan = await haalScan(token);
  if (!scan) return Response.json({ fout: "Deze link is niet geldig." }, { status: 404 });
  if (scan.status !== "open") return Response.json({ fout: "Deze scan is al ingediend." }, { status: 409 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ fout: "Ongeldige aanvraag" }, { status: 400 }); }
  scan.antwoorden = { ...scan.antwoorden, ...schoonAntwoorden(body.antwoorden) };
  scan.scores = { ...scan.scores, ...schoonScores(body.scores) };
  scan.opmerkingen = { ...scan.opmerkingen, ...schoonTeksten(body.opmerkingen) };
  if (!scan.gestart) scan.gestart = new Date().toISOString();
  await bewaarScan(scan);
  return Response.json({ ok: true, bijgewerkt: scan.bijgewerkt });
}

// sendBeacon bij het verlaten van de pagina stuurt een POST.
export { PUT as POST };
