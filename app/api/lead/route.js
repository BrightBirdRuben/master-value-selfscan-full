// Ontvangt de contactgegevens en de resultaten van de selfscan.
// Met BREVO_API_KEY: contact aanmaken of bijwerken in Brevo, en een melding mailen naar NOTIFY_EMAIL.
// Zonder sleutel: alleen loggen (handig voor lokaal testen).

const BREVO = "https://api.brevo.com/v3";

function esc(s) {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, fout: "Ongeldige aanvraag" }, { status: 400 });
  }

  const { contact = {}, antwoorden = {}, samenvatting = {}, rapportCode = "" } = body;
  const rapportLink = /^[0-9a-z-]{1,80}$/.test(rapportCode) ? `${new URL(req.url).origin}/rapport#${rapportCode}` : null;
  if (!contact.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact.email) || !contact.akkoord) {
    return Response.json({ ok: false, fout: "E-mailadres en toestemming zijn verplicht" }, { status: 400 });
  }

  const key = process.env.BREVO_API_KEY;
  if (!key) {
    console.log("Selfscan (geen BREVO_API_KEY):", JSON.stringify({ contact, samenvatting, rapportLink }));
    return Response.json({ ok: true, opgeslagen: false });
  }

  const headers = { "api-key": key, "Content-Type": "application/json", accept: "application/json" };
  const lijsten = [process.env.BREVO_LIST_ID, contact.nieuwsbrief ? process.env.BREVO_NEWSLETTER_LIST_ID : null]
    .filter(Boolean)
    .map(Number);

  try {
    // 1. Contact in Brevo
    await fetch(`${BREVO}/contacts`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        email: contact.email,
        updateEnabled: true,
        listIds: lijsten.length ? lijsten : undefined,
        attributes: {
          FIRSTNAME: contact.naam,
          SMS: contact.telefoon || undefined,
          SELFSCAN_SCORE: samenvatting.totaal,
          SELFSCAN_NIVEAU: samenvatting.niveau,
          SELFSCAN_DATUM: new Date().toISOString().slice(0, 10),
        },
      }),
    });

    // 2. Melding naar Master Value
    if (process.env.NOTIFY_EMAIL) {
      const domeinen = (samenvatting.domeinen || [])
        .map((d) => `<tr><td>${esc(d.nr)}</td><td>${esc(d.naam)}</td><td style="text-align:right">${esc(d.pct)}%</td></tr>`)
        .join("");
      const vragen = Object.entries(antwoorden)
        .map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`)
        .join("");
      await fetch(`${BREVO}/smtp/email`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          sender: { email: process.env.SENDER_EMAIL || process.env.NOTIFY_EMAIL, name: "Master Value Selfscan" },
          to: [{ email: process.env.NOTIFY_EMAIL }],
          replyTo: { email: contact.email, name: contact.naam },
          subject: `Nieuwe selfscan: ${contact.naam} · ${samenvatting.totaal}% (${samenvatting.niveau})`,
          htmlContent: `
            <h2>Nieuwe Self Value Scan</h2>
            <p><b>${esc(contact.naam)}</b> · ${esc(contact.email)} · ${esc(contact.telefoon || "geen telefoon")}</p>
            <p>Totaal: <b>${esc(samenvatting.totaal)}%</b> (${esc(samenvatting.niveau)})<br>
            Vloer: ${esc((samenvatting.vloer || []).join(", "))}<br>
            Knock-outs: ${esc((samenvatting.vlaggen || []).join("; ") || "geen")}</p>
            ${rapportLink ? `<p><a href="${esc(rapportLink)}">Open het uitgebreide rapport van deze klant</a></p>` : ""}
            <h3>Domeinen</h3><table cellpadding="4">${domeinen}</table>
            <h3>Alle antwoorden</h3><p>Domeinvragen: 0, 1 of 2 punten.</p><table cellpadding="4">${vragen}</table>`,
        }),
      });
    }
  } catch (e) {
    console.error("Brevo-fout", e);
    return Response.json({ ok: false }, { status: 502 });
  }

  return Response.json({ ok: true, opgeslagen: true });
}
