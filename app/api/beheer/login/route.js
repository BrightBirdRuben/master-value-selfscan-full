import { wachtwoordJuist, zetSessie, wisSessie } from "../../../../src/lib/beheer-auth";

export async function POST(req) {
  const { wachtwoord } = await req.json().catch(() => ({}));
  if (!process.env.ADMIN_PASSWORD) return Response.json({ fout: "ADMIN_PASSWORD is niet ingesteld in Vercel." }, { status: 500 });
  if (!wachtwoordJuist(wachtwoord)) {
    await new Promise((r) => setTimeout(r, 800));
    return Response.json({ fout: "Wachtwoord klopt niet." }, { status: 401 });
  }
  await zetSessie();
  return Response.json({ ok: true });
}

export async function DELETE() {
  await wisSessie();
  return Response.json({ ok: true });
}
