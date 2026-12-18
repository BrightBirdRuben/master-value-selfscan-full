"use client";

import { useState } from "react";

export const STATUS = { open: "Bezig", ingediend: "Ingediend", gevalideerd: "Gevalideerd" };

export function BeheerKop({ children }) {
  return (
    <header className="kop">
      <div className="kop-binnen" style={{ maxWidth: 1200 }}>
        <a className="merk" href="/beheer" style={{ color: "inherit", textDecoration: "none" }}>Master <span>Value</span> · beheer</a>
        <div className="kop-sub">{children}</div>
      </div>
    </header>
  );
}

export function Login({ onOk }) {
  const [pw, setPw] = useState("");
  const [fout, setFout] = useState("");
  async function meldAan(e) {
    e.preventDefault();
    const r = await fetch("/api/beheer/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ wachtwoord: pw }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) onOk();
    else setFout(j.fout || "Aanmelden lukte niet.");
  }
  return (
    <form onSubmit={meldAan} className="kaart" style={{ maxWidth: 420, margin: "40px auto" }}>
      <h2>Beheer</h2>
      <div className="veld"><label htmlFor="pw">Wachtwoord</label><input id="pw" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
      {fout && <p className="fout">{fout}</p>}
      <button className="knop goud">Aanmelden</button>
    </form>
  );
}

