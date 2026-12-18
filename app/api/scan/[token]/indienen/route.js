import { haalScan, bewaarScan } from "../../../../../src/lib/opslag";
import { berekenVolledig, voortgang } from "../../../../../src/lib/volledig-scoring";
import { stuurMelding, esc } from "../../../../../src/lib/brevo";

export const dynamic = "force-dynamic";

export async function POST(req, { params }) {
  const { token } = await params;
  const scan = await haalScan(token);
  if (!scan) return Response.json({ fout: "Deze link is niet geldig." }, { status: 404 });
  if (scan.status !== "open") return Response.json({ ok: true });
  const v = voortgang(scan);
  if (v.ingevuld < v.totaal) return Response.json({ fout: `Er zijn nog ${v.totaal - v.ingevuld} werkpunten open.` }, { status: 400 });
  scan.status = "ingediend";
  scan.ingediend = new Date().toISOString();
  await bewaarScan(scan);
  const r = berekenVolledig(scan);
  const origin = new URL(req.url).origin;
  await stuurMelding({
    onderwerp: `Volledige scan ingediend: ${scan.bedrijf} · ${r.totaal}% (${r.totaalNiveau.naam})`,
    antwoordAan: scan.email ? { email: scan.email, name: scan.contactnaam || scan.bedrijf } : undefined,
    html: `<h2>Volledige scan ingediend</h2>
      <p><b>${esc(scan.bedrijf)}</b> · ${esc(scan.contactnaam)} · ${esc(scan.email)}</p>
      <p>Zelfscore: <b>${r.totaal}%</b> (${esc(r.totaalNiveau.naam)}), ${r.som} op ${r.max} punten.<br>
      Knock-outs: ${esc(r.vlaggen.map((k) => k.label).join("; ") || "geen")}<br>
      "Weet ik niet": ${r.weetNiet} werkpunten</p>
      <p><a href="${esc(origin)}/beheer/${esc(token)}">Open de scan om te valideren</a></p>`,
  }).catch(() => {});
  return Response.json({ ok: true });
}
