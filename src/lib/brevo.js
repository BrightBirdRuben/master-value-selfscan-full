// Melding naar Master Value via Brevo (zelfde instellingen als de kleine scan).
export function esc(s) {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

export async function stuurMelding({ onderwerp, html, antwoordAan }) {
  const key = process.env.BREVO_API_KEY;
  if (!key || !process.env.NOTIFY_EMAIL) {
    console.log("Melding (geen Brevo):", onderwerp);
    return false;
  }
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { email: process.env.SENDER_EMAIL || process.env.NOTIFY_EMAIL, name: "Master Value Scan" },
      to: [{ email: process.env.NOTIFY_EMAIL }],
      replyTo: antwoordAan,
      subject: onderwerp,
      htmlContent: html,
    }),
  });
  return r.ok;
}
