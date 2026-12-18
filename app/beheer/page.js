"use client";

import "../volledig/volledig.css";
import "./beheer.css";
import { useEffect, useState } from "react";
import { STATUS, BeheerKop, Login } from "./onderdelen";

export default function Beheer() {
  const [staat, setStaat] = useState({ laden: true });
  const [nieuw, setNieuw] = useState({ bedrijf: "", contactnaam: "", email: "" });
  const [melding, setMelding] = useState("");

  async function laad() {
    const r = await fetch("/api/beheer/scans", { cache: "no-store" });
    if (r.status === 401) return setStaat({ login: true });
    setStaat({ ...(await r.json()) });
  }
  useEffect(() => { laad(); }, []);

  async function maak(e) {
    e.preventDefault();
    const r = await fetch("/api/beheer/scans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nieuw) });
    const j = await r.json();
    if (!r.ok) return setMelding(j.fout);
    const link = `${location.origin}/volledig/${j.token}`;
    await navigator.clipboard?.writeText(link).catch(() => {});
    setMelding(`Scan aangemaakt voor ${nieuw.bedrijf}. De link staat op uw klembord: ${link}`);
    setNieuw({ bedrijf: "", contactnaam: "", email: "" });
    laad();
  }

  async function kopieer(token) {
    const link = `${location.origin}/volledig/${token}`;
    await navigator.clipboard?.writeText(link).catch(() => {});
    setMelding(`Link gekopieerd: ${link}`);
  }

  async function afmelden() {
    await fetch("/api/beheer/login", { method: "DELETE" });
    setStaat({ login: true });
  }

  return (
    <>
      <BeheerKop>{!staat.login && !staat.laden && <button className="vs-link" onClick={afmelden}>Afmelden</button>}</BeheerKop>
      <main style={{ maxWidth: 1200 }}>
        {staat.login && <Login onOk={laad} />}
        {staat.scans && (
          <>
            <div className="label">Volledige scans</div>
            <h1>Klanten en scans</h1>
            {!staat.heeftDatabase && (
              <p className="fout">Er is nog geen database gekoppeld. Scans worden nu tijdelijk bewaard en kunnen verloren gaan. Koppel Upstash Redis in Vercel (zie README).</p>
            )}
            <form className="kaart bh-nieuw" onSubmit={maak}>
              <h3>Nieuwe scan aanmaken</h3>
              <div className="bh-velden">
                <div className="veld"><label>Bedrijf</label><input value={nieuw.bedrijf} onChange={(e) => setNieuw({ ...nieuw, bedrijf: e.target.value })} /></div>
                <div className="veld"><label>Contactpersoon</label><input value={nieuw.contactnaam} onChange={(e) => setNieuw({ ...nieuw, contactnaam: e.target.value })} /></div>
                <div className="veld"><label>E-mail</label><input type="email" value={nieuw.email} onChange={(e) => setNieuw({ ...nieuw, email: e.target.value })} /></div>
              </div>
              <button className="knop goud">Maak persoonlijke link</button>
            </form>
            {melding && <p className="bh-melding">{melding}</p>}
            <table className="bh-tabel">
              <thead><tr><th>Bedrijf</th><th>Status</th><th>Ingevuld</th><th>Zelfscore</th><th>Gevalideerd</th><th>Bijgewerkt</th><th></th></tr></thead>
              <tbody>
                {staat.scans.length === 0 && <tr><td colSpan={7} className="klein">Nog geen scans.</td></tr>}
                {staat.scans.map((s) => (
                  <tr key={s.token}>
                    <td><a href={`/beheer/${s.token}`}><b>{s.bedrijf}</b></a><br /><span className="klein">{s.contactnaam} {s.email && `· ${s.email}`}</span></td>
                    <td><span className={`bh-status ${s.status}`}>{STATUS[s.status]}</span>{s.rapportVrijgegeven && <><br /><span className="klein">rapport vrijgegeven</span></>}</td>
                    <td>{s.voortgang}%</td>
                    <td>{s.score === null ? "–" : `${s.score}%`}</td>
                    <td>{s.gevalideerd ? `${s.gevalideerd} werkpunten` : "–"}</td>
                    <td className="klein">{s.bijgewerkt ? new Date(s.bijgewerkt).toLocaleString("nl-BE", { dateStyle: "short", timeStyle: "short" }) : ""}</td>
                    <td><button className="vs-link" onClick={() => kopieer(s.token)}>Kopieer link</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </main>
    </>
  );
}
