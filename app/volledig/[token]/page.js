"use client";

import "../volledig.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { vDomeinen, vProfiel, vEigenaar, WEET_NIET } from "../../../src/data/volledig-config";
import { geldt, zichtbareKO, voortgang } from "../../../src/lib/volledig-scoring";

const STAPPEN = ["start", "profiel", ...vDomeinen.map((d) => `d${d.nr}`), "knockouts", "eigenaar", "indienen"];

export default function VolledigeScan() {
  const { token } = useParams();
  const [scan, setScan] = useState(null);
  const [fout, setFout] = useState("");
  const [stap, setStap] = useState("start");
  const [bewaarStatus, setBewaarStatus] = useState("");
  const wachtrij = useRef({ antwoorden: {}, scores: {}, opmerkingen: {} });
  const timer = useRef(null);

  useEffect(() => {
    fetch(`/api/scan/${token}`, { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.fout || "Deze link is niet geldig.");
        setScan({ antwoorden: {}, scores: {}, opmerkingen: {}, ...j });
      })
      .catch((e) => setFout(e.message));
  }, [token]);

  const bewaar = useCallback(async () => {
    const data = wachtrij.current;
    wachtrij.current = { antwoorden: {}, scores: {}, opmerkingen: {} };
    setBewaarStatus("Bezig met bewaren…");
    try {
      const r = await fetch(`/api/scan/${token}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error();
      setBewaarStatus("Alles bewaard");
    } catch {
      // Opnieuw in de wachtrij zetten en later nog eens proberen.
      for (const k of ["antwoorden", "scores", "opmerkingen"]) wachtrij.current[k] = { ...data[k], ...wachtrij.current[k] };
      setBewaarStatus("Niet bewaard, we proberen opnieuw…");
      clearTimeout(timer.current);
      timer.current = setTimeout(bewaar, 4000);
    }
  }, [token]);

  useEffect(() => {
    const voorVertrek = () => {
      const d = wachtrij.current;
      if (Object.keys(d.antwoorden).length + Object.keys(d.scores).length + Object.keys(d.opmerkingen).length) {
        navigator.sendBeacon?.(`/api/scan/${token}`, new Blob([JSON.stringify(d)], { type: "application/json" }));
      }
    };
    window.addEventListener("pagehide", voorVertrek);
    return () => window.removeEventListener("pagehide", voorVertrek);
  }, [token]);

  function zet(soort, id, waarde) {
    setScan((s) => ({ ...s, [soort]: { ...s[soort], [id]: waarde } }));
    wachtrij.current[soort][id] = waarde;
    setBewaarStatus("Wijzigingen…");
    clearTimeout(timer.current);
    timer.current = setTimeout(bewaar, 700);
  }

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [stap]);

  const v = useMemo(() => (scan ? voortgang(scan) : null), [scan]);

  if (fout) {
    return (
      <Omhulsel>
        <div className="label">Volledige scan</div>
        <h2>Deze link werkt niet</h2>
        <p>{fout} Neem contact op met uw adviseur van Master Value.</p>
      </Omhulsel>
    );
  }
  if (!scan) return <Omhulsel><p className="klein">Laden…</p></Omhulsel>;

  if (scan.status !== "open") {
    return (
      <Omhulsel bedrijf={scan.bedrijf}>
        <div className="label">Volledige scan</div>
        <h1>Bedankt, uw scan is ingediend</h1>
        <p className="lead">
          Uw adviseur bekijkt nu uw antwoorden en legt ze naast de documenten van uw bedrijf. Daarna bespreken we samen het resultaat en
          het werkboek op maat.
        </p>
        <div className="knoppen" style={{ justifyContent: "flex-start", gap: 12 }}>
          <a className="knop goud" href={`/volledig/${token}/rapport`}>
            {scan.rapportVrijgegeven ? "Bekijk het gevalideerde rapport" : "Bekijk het rapport van uw zelfscan"}
          </a>
        </div>
      </Omhulsel>
    );
  }

  const sector = scan.antwoorden.P1;
  const idx = STAPPEN.indexOf(stap);
  const domein = stap.startsWith("d") ? vDomeinen.find((d) => `d${d.nr}` === stap) : null;

  return (
    <Omhulsel bedrijf={scan.bedrijf} status={bewaarStatus}>
      <div className="vs-mobielnav">
        <div className="voortgang-balk"><div className="voortgang-vul" style={{ width: `${v.pct}%` }} /></div>
        <select value={stap} onChange={(e) => setStap(e.target.value)} aria-label="Ga naar onderdeel">
          <option value="start">Start</option>
          <option value="profiel">Uw bedrijf</option>
          {vDomeinen.map((d) => {
            const p = v.perDomein[d.nr];
            return <option key={d.nr} value={`d${d.nr}`}>{d.nr}. {d.naam}{sector ? ` (${p.ingevuld}/${p.totaal})` : ""}</option>;
          })}
          <option value="knockouts">Knock-outs</option>
          <option value="eigenaar">Eigenaarscheck</option>
          <option value="indienen">Indienen</option>
        </select>
        <span className="klein">{v.ingevuld} van {v.totaal} werkpunten</span>
      </div>
      <div className="vs-indeling">
        <nav className="vs-nav" aria-label="Onderdelen van de scan">
          <div className="vs-totaal">
            <div className="voortgang-balk"><div className="voortgang-vul" style={{ width: `${v.pct}%` }} /></div>
            <span>{v.ingevuld} van {v.totaal} werkpunten</span>
          </div>
          <NavKnop actief={stap === "start"} onClick={() => setStap("start")}>Start</NavKnop>
          <NavKnop actief={stap === "profiel"} klaar={vProfiel.every((q) => scan.antwoorden[q.id])} onClick={() => setStap("profiel")}>Uw bedrijf</NavKnop>
          {vDomeinen.map((d) => {
            const p = v.perDomein[d.nr];
            return (
              <NavKnop key={d.nr} actief={stap === `d${d.nr}`} klaar={sector && p.ingevuld === p.totaal} onClick={() => setStap(`d${d.nr}`)}
                extra={sector ? `${p.ingevuld}/${p.totaal}` : ""}>
                <b>{d.nr}</b> {d.naam}
              </NavKnop>
            );
          })}
          <NavKnop actief={stap === "knockouts"} klaar={sector && zichtbareKO(sector).every((k) => scan.antwoorden[k.id])} onClick={() => setStap("knockouts")}>Knock-outs</NavKnop>
          <NavKnop actief={stap === "eigenaar"} klaar={["E.1", "E.2", "E.3", "E.5", "E.7"].every((id) => scan.antwoorden[id])} onClick={() => setStap("eigenaar")}>Eigenaarscheck</NavKnop>
          <NavKnop actief={stap === "indienen"} onClick={() => setStap("indienen")}>Indienen</NavKnop>
        </nav>

        <section className="vs-inhoud">
          {stap === "start" && (
            <>
              <div className="label">Volledige scan · {scan.bedrijf}</div>
              <h1>De volledige scan van uw bedrijf</h1>
              <p className="lead">
                {scan.contactnaam ? `Welkom ${scan.contactnaam.split(" ")[0]}. ` : ""}Deze scan overloopt alle 107 werkpunten van <i>The Sellable Company</i>,
                verdeeld over twaalf domeinen. Het is dezelfde lijst die een koper en een bank afgaan wanneer ze uw bedrijf onderzoeken.
              </p>
              <div className="kaart">
                <h3>Zo werkt het</h3>
                <ul className="punten">
                  <li>Reken op 45 à 60 minuten. Uw antwoorden worden automatisch bewaard: u kunt stoppen en later verder doen met dezelfde link, ook op een andere computer.</li>
                  <li>Wie een domein beter kent, kan het invullen. Geef de link gerust door aan een vertrouwde collega of uw boekhouder.</li>
                  <li>Antwoord eerlijk. Kies "Weet ik niet" als u het niet zeker weet; dat telt als 0 punten en wij zoeken het mee uit.</li>
                  <li>Bij elk werkpunt kunt u een toelichting geven. Die helpt uw adviseur bij de validatie.</li>
                  <li>Als alles is ingevuld, dient u de scan in. Daarna toetst uw adviseur de antwoorden aan de documenten.</li>
                </ul>
              </div>
              <p className="klein">Deze link is persoonlijk. Uw antwoorden blijven vertrouwelijk en worden alleen door Master Value gebruikt.</p>
            </>
          )}

          {stap === "profiel" && (
            <>
              <div className="label">Uw bedrijf</div>
              <h2>Eerst enkele vragen over uw bedrijf</h2>
              <p className="klein" style={{ marginBottom: 24 }}>De sector bepaalt welke werkpunten voor u gelden.</p>
              {vProfiel.map((q) => (
                <Keuze key={q.id} vraag={q} waarde={scan.antwoorden[q.id]} onKies={(w) => zet("antwoorden", q.id, w)} />
              ))}
            </>
          )}

          {domein && (
            <>
              <div className="label">Domein {domein.nr} · {domein.pijler}</div>
              <h2>{domein.naam}</h2>
              <div className="bezwaar"><small>De vraag van de koper</small>“{domein.kopersbezwaar}”</div>
              {!sector && <p className="fout">Vul eerst de sector in bij "Uw bedrijf": die bepaalt welke werkpunten gelden.</p>}
              {domein.werkpunten.filter((w) => !sector || geldt(w, sector)).map((w) => (
                <Werkpunt key={w.id} w={w} score={scan.scores[w.id]} opmerking={scan.opmerkingen[w.id] || ""}
                  onScore={(s) => zet("scores", w.id, s)} onOpmerking={(t) => zet("opmerkingen", w.id, t)} />
              ))}
            </>
          )}

          {stap === "knockouts" && (
            <>
              <div className="label">Knock-outs</div>
              <h2>Punten waarop een koper of een bank kan afhaken</h2>
              <p className="klein" style={{ marginBottom: 24 }}>Eén open punt kan een verkoop of een financiering tegenhouden, hoe goed de rest ook scoort.</p>
              {zichtbareKO(sector).map((k) => (
                <Keuze key={k.id} vraag={{ ...k, opties: ["Ja", "Nee"] }} waarde={scan.antwoorden[k.id]} onKies={(w) => zet("antwoorden", k.id, w)} rij />
              ))}
            </>
          )}

          {stap === "eigenaar" && (
            <>
              <div className="label">Eigenaarscheck</div>
              <h2>Uw plannen als eigenaar</h2>
              <p className="klein" style={{ marginBottom: 24 }}>
                Deze vragen tellen niet mee in de score, maar bepalen welke koper past en welke domeinen het zwaarst wegen. Open antwoorden zijn optioneel en vertrouwelijk.
              </p>
              {vEigenaar.map((q) => (
                <div key={q.id}>
                  {q.opties ? <Keuze vraag={q} waarde={scan.antwoorden[q.id]} onKies={(w) => zet("antwoorden", q.id, w)} rij={q.opties.length <= 3} /> : <div className="vraag-tekst">{q.vraag}</div>}
                  {q.tekst && (
                    <textarea className="vs-tekst" placeholder={q.tekst} rows={3} maxLength={2000}
                      value={(q.opties ? scan.antwoorden[`${q.id}:tekst`] : scan.antwoorden[q.id]) || ""}
                      onChange={(e) => zet("antwoorden", q.opties ? `${q.id}:tekst` : q.id, e.target.value)} />
                  )}
                  <div style={{ height: 22 }} />
                </div>
              ))}
            </>
          )}

          {stap === "indienen" && <Indienen scan={scan} v={v} token={token} naar={setStap} onIngediend={() => setScan((s) => ({ ...s, status: "ingediend" }))} />}

          {stap !== "indienen" && (
            <div className="knoppen">
              {idx > 0 ? <button className="terug" onClick={() => setStap(STAPPEN[idx - 1])}>← Vorige</button> : <span />}
              <button className="knop" onClick={() => setStap(STAPPEN[idx + 1])}>{stap === "start" ? "Start de scan" : "Volgende"}</button>
            </div>
          )}
        </section>
      </div>
    </Omhulsel>
  );
}

function Omhulsel({ children, bedrijf, status }) {
  return (
    <>
      <header className="kop">
        <div className="kop-binnen" style={{ maxWidth: 1100 }}>
          <div className="merk">Master <span>Value</span></div>
          <div className="kop-sub">{status ? <span className="vs-bewaard">{status}</span> : null}{bedrijf ? ` Volledige scan · ${bedrijf}` : " Volledige scan"}</div>
        </div>
      </header>
      <main style={{ maxWidth: 1100 }}>{children}</main>
    </>
  );
}

function NavKnop({ children, actief, klaar, onClick, extra }) {
  return (
    <button className={`vs-navknop${actief ? " actief" : ""}${klaar ? " klaar" : ""}`} onClick={onClick}>
      <span>{children}</span>
      <small>{klaar ? "✓" : extra}</small>
    </button>
  );
}

function Optie({ tekst, gekozen, onKies, klein }) {
  return (
    <button type="button" role="radio" aria-checked={gekozen} className={`optie${gekozen ? " gekozen" : ""}${klein ? " klein-optie" : ""}`} onClick={onKies}>
      <span className="bolletje" aria-hidden="true" />
      <span>{tekst}</span>
    </button>
  );
}

function Keuze({ vraag, waarde, onKies, rij }) {
  return (
    <div className="vraag">
      <div className="vraag-tekst">{vraag.vraag}</div>
      <div className={`opties${rij ? " rij" : ""}`} role="radiogroup" aria-label={vraag.vraag}>
        {vraag.opties.map((o) => <Optie key={o} tekst={o} gekozen={waarde === o} onKies={() => onKies(o)} />)}
      </div>
    </div>
  );
}

function Werkpunt({ w, score, opmerking, onScore, onOpmerking }) {
  const [open, setOpen] = useState(Boolean(opmerking));
  return (
    <div className={`vs-werkpunt${score !== undefined ? " beantwoord" : ""}`}>
      <div className="vs-wp-kop"><span className="vraag-nr">{w.id}</span><span className="vs-wp-titel">{w.werkpunt}</span></div>
      <div className="vraag-tekst">{w.vraag}</div>
      <div className="opties" role="radiogroup" aria-label={w.vraag}>
        {w.opties.map((o, i) => <Optie key={i} tekst={o} gekozen={score === i} onKies={() => onScore(i)} />)}
        {!/weet ik niet/i.test(w.opties[0]) && <Optie tekst="Weet ik niet" gekozen={score === WEET_NIET} onKies={() => onScore(WEET_NIET)} klein />}
      </div>
      {open ? (
        <textarea className="vs-tekst" rows={2} maxLength={2000} placeholder="Toelichting voor uw adviseur (optioneel)" value={opmerking} onChange={(e) => onOpmerking(e.target.value)} />
      ) : (
        <button className="vs-link" onClick={() => setOpen(true)}>+ Toelichting toevoegen</button>
      )}
    </div>
  );
}

function Indienen({ scan, v, token, naar, onIngediend }) {
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");
  const sector = scan.antwoorden.P1;
  const open = [];
  if (!vProfiel.every((q) => scan.antwoorden[q.id])) open.push({ stap: "profiel", tekst: "Uw bedrijf: niet alle vragen beantwoord" });
  for (const d of vDomeinen) {
    const p = v.perDomein[d.nr];
    if (p.ingevuld < p.totaal) open.push({ stap: `d${d.nr}`, tekst: `Domein ${d.nr} ${d.naam}: nog ${p.totaal - p.ingevuld} open` });
  }
  if (sector && !zichtbareKO(sector).every((k) => scan.antwoorden[k.id])) open.push({ stap: "knockouts", tekst: "Knock-outs: niet alle vragen beantwoord" });
  if (!["E.1", "E.2", "E.3", "E.5", "E.7"].every((id) => scan.antwoorden[id])) open.push({ stap: "eigenaar", tekst: "Eigenaarscheck: niet alle keuzevragen beantwoord" });
  const weetNiet = Object.values(scan.scores).filter((s) => s === WEET_NIET).length;

  async function dienIn() {
    setBezig(true);
    setFout("");
    await new Promise((r) => setTimeout(r, 900)); // laatste wijzigingen laten bewaren
    const r = await fetch(`/api/scan/${token}/indienen`, { method: "POST" });
    const j = await r.json().catch(() => ({}));
    setBezig(false);
    if (!r.ok) return setFout(j.fout || "Indienen lukte niet. Probeer opnieuw.");
    onIngediend();
  }

  return (
    <>
      <div className="label">Indienen</div>
      <h2>{open.length ? "Nog even verder" : "Klaar om in te dienen"}</h2>
      <p>U vulde {v.ingevuld} van de {v.totaal} werkpunten in{weetNiet ? `, waarvan ${weetNiet} met "Weet ik niet"` : ""}.</p>
      {open.length > 0 && (
        <div className="kaart">
          <h3>Nog open</h3>
          <ul className="punten">
            {open.map((o) => <li key={o.stap}><button className="vs-link" onClick={() => naar(o.stap)}>{o.tekst}</button></li>)}
          </ul>
        </div>
      )}
      <p className="klein">Na het indienen kunt u niets meer wijzigen. Uw adviseur toetst daarna uw antwoorden aan de documenten.</p>
      {fout && <p className="fout">{fout}</p>}
      <div className="knoppen" style={{ justifyContent: "flex-start" }}>
        <button className="knop goud" disabled={open.length > 0 || bezig} onClick={dienIn}>{bezig ? "Even geduld…" : "Scan indienen"}</button>
      </div>
    </>
  );
}
