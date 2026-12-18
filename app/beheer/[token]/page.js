"use client";

import "../../volledig/volledig.css";
import "../beheer.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { STATUS, BeheerKop, Login } from "../onderdelen";
import { vDomeinen, vProfiel, vEigenaar, KOPERTYPES, kopertypeUitEigenaar, WEET_NIET } from "../../../src/data/volledig-config";
import { berekenVolledig, geldt, zichtbareKO, voortgang } from "../../../src/lib/volledig-scoring";

export default function ScanBeheer() {
  const { token } = useParams();
  const [scan, setScan] = useState(null);
  const [login, setLogin] = useState(false);
  const [bewaar, setBewaar] = useState("");
  const [domeinOpen, setDomeinOpen] = useState(1);
  const wachtrij = useRef({});
  const timer = useRef(null);

  const laad = useCallback(async () => {
    const r = await fetch(`/api/beheer/scans/${token}`, { cache: "no-store" });
    if (r.status === 401) return setLogin(true);
    setLogin(false);
    setScan(await r.json());
  }, [token]);
  useEffect(() => { laad(); }, [laad]);

  const stuur = useCallback(async () => {
    const data = wachtrij.current;
    wachtrij.current = {};
    setBewaar("Bezig met bewaren…");
    const r = await fetch(`/api/beheer/scans/${token}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    setBewaar(r.ok ? "Alles bewaard" : "Bewaren mislukt, probeer opnieuw");
  }, [token]);

  function wijzig(veld, sleutel, waarde) {
    setScan((s) => (sleutel ? { ...s, [veld]: { ...s[veld], [sleutel]: waarde } } : { ...s, [veld]: waarde }));
    if (sleutel) wachtrij.current[veld] = { ...(wachtrij.current[veld] || {}), [sleutel]: waarde };
    else wachtrij.current[veld] = waarde;
    setBewaar("Wijzigingen…");
    clearTimeout(timer.current);
    timer.current = setTimeout(stuur, 600);
  }

  const zelf = useMemo(() => (scan ? berekenVolledig(scan, "zelf") : null), [scan]);
  const val = useMemo(() => (scan ? berekenVolledig(scan, "gevalideerd") : null), [scan]);

  if (login) return <><BeheerKop /><main><Login onOk={laad} /></main></>;
  if (!scan) return <><BeheerKop /><main><p className="klein">Laden…</p></main></>;

  const sector = scan.antwoorden?.P1;
  const v = voortgang(scan);
  const autoKoper = kopertypeUitEigenaar(scan.antwoorden || {});
  const klantlink = typeof window !== "undefined" ? `${location.origin}/volledig/${token}` : "";

  async function verwijder() {
    if (!confirm(`De scan van ${scan.bedrijf} definitief verwijderen? Dit kan niet ongedaan worden gemaakt.`)) return;
    await fetch(`/api/beheer/scans/${token}`, { method: "DELETE" });
    location.href = "/beheer";
  }

  return (
    <>
      <BeheerKop><span className="vs-bewaard">{bewaar}</span><a className="vs-link" href="/beheer">← Alle scans</a></BeheerKop>
      <main style={{ maxWidth: 1200 }}>
        <div className="label">Validatie · {STATUS[scan.status]}</div>
        <h1>{scan.bedrijf}</h1>
        <p className="klein">{scan.contactnaam} {scan.email && `· ${scan.email}`} · {v.ingevuld} van {v.totaal} werkpunten ingevuld{scan.ingediend && ` · ingediend op ${new Date(scan.ingediend).toLocaleDateString("nl-BE")}`}</p>

        <div className="bh-raster">
          <div className="kaart">
            <h3>Scores</h3>
            <table className="bh-mini">
              <thead><tr><th></th><th>Zelfscan</th><th>Gevalideerd</th></tr></thead>
              <tbody>
                <tr><td>Totaal</td><td>{zelf.totaal}% ({zelf.som}/{zelf.max})</td><td>{val.totaal}% ({val.som}/{val.max})</td></tr>
                <tr><td>Gewogen{zelf.koper ? "" : " (geen kopertype)"}</td><td>{zelf.gewogen}%</td><td>{val.gewogen}%</td></tr>
                <tr><td>Knock-outs</td><td>{zelf.vlaggen.length}</td><td>{val.vlaggen.length}</td></tr>
                <tr><td>Onder 50%</td><td>{zelf.onder50.length} domeinen</td><td>{val.onder50.length} domeinen</td></tr>
                <tr><td>Formule</td><td>{zelf.voorstel.formule.naam}</td><td>{val.voorstel.formule.naam}</td></tr>
              </tbody>
            </table>
            <p className="klein" style={{ marginTop: 10 }}>{val.gevalideerd} werkpunten gevalideerd. Niet gevalideerde werkpunten tellen met de score van de klant.</p>
          </div>
          <div className="kaart">
            <h3>Instellingen</h3>
            <div className="veld">
              <label>Kopertype</label>
              <select value={scan.kopertype || ""} onChange={(e) => wijzig("kopertype", null, e.target.value || null)}>
                <option value="">Automatisch{autoKoper ? `: ${KOPERTYPES[autoKoper].naam}` : " (geen, op basis van E.2)"}</option>
                {Object.entries(KOPERTYPES).map(([k, t]) => <option key={k} value={k}>{t.naam}</option>)}
              </select>
            </div>
            <div className="veld">
              <label>Status</label>
              <select value={scan.status} onChange={(e) => wijzig("status", null, e.target.value)}>
                <option value="open">Bezig (klant kan wijzigen)</option>
                <option value="ingediend">Ingediend (vergrendeld)</option>
                <option value="gevalideerd">Gevalideerd</option>
              </select>
            </div>
            <label className="vinkje">
              <input type="checkbox" checked={!!scan.rapportVrijgegeven} onChange={(e) => wijzig("rapportVrijgegeven", null, e.target.checked)} />
              <span>Gevalideerd rapport vrijgeven aan de klant</span>
            </label>
            <div className="bh-knoppen">
              <a className="knop licht" href={`/volledig/${token}/rapport?bron=zelf`} target="_blank">Rapport zelfscan</a>
              <a className="knop goud" href={`/volledig/${token}/rapport?bron=gevalideerd`} target="_blank">Gevalideerd rapport</a>
            </div>
            <p className="klein" style={{ marginTop: 12 }}>Klantlink: <button className="vs-link" onClick={() => navigator.clipboard?.writeText(klantlink)}>{klantlink} (kopiëren)</button></p>
            <button className="vs-link" style={{ color: "var(--rood)" }} onClick={verwijder}>Scan verwijderen</button>
          </div>
        </div>

        <h2 style={{ marginTop: 32 }}>Eigenaarscheck en profiel</h2>
        <div className="kaart">
          <table className="bh-mini breed">
            <tbody>
              {[...vProfiel, ...vEigenaar].map((q) => (
                <tr key={q.id}>
                  <td className="klein" style={{ width: 50 }}>{q.id}</td>
                  <td>{q.vraag}</td>
                  <td><b>{q.opties ? scan.antwoorden?.[q.id] || "–" : ""}</b>{(q.opties ? scan.antwoorden?.[`${q.id}:tekst`] : scan.antwoorden?.[q.id]) && <div className="bh-opm">{q.opties ? scan.antwoorden[`${q.id}:tekst`] : scan.antwoorden[q.id]}</div>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 style={{ marginTop: 32 }}>Knock-outs</h2>
        <div className="kaart">
          <table className="bh-mini breed">
            <thead><tr><th>Knock-out</th><th>Klant</th><th>Gevalideerd</th></tr></thead>
            <tbody>
              {zichtbareKO(sector).map((k) => (
                <tr key={k.id}>
                  <td>{k.vraag}<div className="klein">Rode vlag bij "{k.rood}"</div></td>
                  <td className={scan.antwoorden?.[k.id] === k.rood ? "bh-rood" : ""}>{scan.antwoorden?.[k.id] || "–"}</td>
                  <td>
                    <select value={scan.validatie?.[k.id] || ""} onChange={(e) => wijzig("validatie", k.id, e.target.value)}>
                      <option value="">Zoals klant</option><option>Ja</option><option>Nee</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 style={{ marginTop: 32 }}>Werkpunten per domein</h2>
        {vDomeinen.map((d) => {
          const zd = zelf.domeinScores.find((x) => x.nr === d.nr);
          const vd = val.domeinScores.find((x) => x.nr === d.nr);
          const open = domeinOpen === d.nr;
          return (
            <div className="kaart bh-domein" key={d.nr}>
              <button className="bh-domeinkop" onClick={() => setDomeinOpen(open ? null : d.nr)}>
                <span><b>{d.nr}</b> {d.naam}</span>
                <span className="klein">zelf {zd.pct}% · gevalideerd {vd.pct}% · {vd.gevalideerd}/{zd.werkpunten.length} gevalideerd {open ? "▲" : "▼"}</span>
              </button>
              {open && (
                <table className="bh-tabel bh-wp">
                  <thead><tr><th style={{ width: 52 }}>#</th><th>Werkpunt en antwoord van de klant</th><th style={{ width: 120 }}>Gevalideerd</th><th style={{ width: 260 }}>Notitie (intern)</th></tr></thead>
                  <tbody>
                    {d.werkpunten.filter((w) => !sector || geldt(w, sector)).map((w) => {
                      const s = scan.scores?.[w.id];
                      return (
                        <tr key={w.id}>
                          <td><b>{w.id}</b></td>
                          <td>
                            <b>{w.werkpunt}</b>
                            <div className="klein">{w.vraag}</div>
                            <div className={`bh-antwoord p${s}`}>{s === undefined ? "Niet ingevuld" : s === WEET_NIET ? "Weet ik niet (0)" : `${s} · ${w.opties[s]}`}</div>
                            {scan.opmerkingen?.[w.id] && <div className="bh-opm">“{scan.opmerkingen[w.id]}”</div>}
                            <div className="klein">Bewijsstuk: {w.bewijsstuk}</div>
                          </td>
                          <td>
                            <select value={scan.validatie?.[w.id] ?? ""} onChange={(e) => wijzig("validatie", w.id, e.target.value)}>
                              <option value="">Zoals klant</option><option value="0">0</option><option value="1">1</option><option value="2">2</option><option value="nvt">n.v.t.</option>
                            </select>
                          </td>
                          <td><textarea className="vs-tekst" rows={2} value={scan.notities?.[w.id] || ""} onChange={(e) => wijzig("notities", w.id, e.target.value)} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          );
        })}
      </main>
    </>
  );
}
