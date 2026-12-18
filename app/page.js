"use client";

import { useMemo, useState, useEffect } from "react";
import { domeinen, profielVragen, eigenaarVragen } from "../src/data/vragen";
import { bereken, zichtbareKnockOuts } from "../src/lib/scoring";
import { codeer } from "../src/lib/codering";
import Rapport from "./Rapport";

// Stappen: intro, profiel, 12 domeinen, knock-outs, eigenaar, contact, rapport
const STAPPEN = [
  { soort: "intro" },
  { soort: "profiel" },
  ...domeinen.map((d) => ({ soort: "domein", domein: d })),
  { soort: "knockouts" },
  { soort: "eigenaar" },
  { soort: "contact" },
  { soort: "rapport" },
];
const VRAAGSTAPPEN = STAPPEN.length - 3; // zonder intro, contact en rapport

export default function Selfscan() {
  const [stap, setStap] = useState(0);
  const [antwoorden, setAntwoorden] = useState({});
  const [contact, setContact] = useState({ naam: "", email: "", telefoon: "", akkoord: false, nieuwsbrief: false });
  const [verzenden, setVerzenden] = useState(false);
  const [fout, setFout] = useState("");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [stap]);

  const huidig = STAPPEN[stap];
  const zet = (id, waarde) => setAntwoorden((a) => ({ ...a, [id]: waarde }));

  const vragenVanStap = useMemo(() => {
    switch (huidig.soort) {
      case "profiel": return profielVragen.map((v) => v.id);
      case "domein": return huidig.domein.vragen.map((v) => v.id);
      case "knockouts": return zichtbareKnockOuts(antwoorden).map((k) => k.id);
      case "eigenaar": return eigenaarVragen.map((v) => v.id);
      default: return [];
    }
  }, [huidig, antwoorden]);

  const compleet = vragenVanStap.every((id) => antwoorden[id] !== undefined);
  const resultaat = useMemo(() => (huidig.soort === "rapport" || huidig.soort === "contact" ? bereken(antwoorden) : null), [huidig, antwoorden]);

  async function verstuur(e) {
    e.preventDefault();
    setFout("");
    if (!contact.naam.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact.email)) {
      setFout("Vul uw naam en een geldig e-mailadres in.");
      return;
    }
    if (!contact.akkoord) {
      setFout("Om u het rapport te bezorgen, hebben we uw toestemming nodig.");
      return;
    }
    setVerzenden(true);
    const r = resultaat;
    try {
      localStorage.setItem("selfscan-naam", contact.naam.trim());
    } catch {}
    try {
      await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact,
          antwoorden,
          rapportCode: codeer(antwoorden),
          samenvatting: {
            totaal: r.totaal,
            niveau: r.totaalNiveau.naam,
            vloer: r.vloer.map((d) => `${d.nr} ${d.naam} (${d.pct}%)`),
            domeinen: r.domeinScores.map((d) => ({ nr: d.nr, naam: d.naam, pct: d.pct })),
            pijlers: r.pijlerScores.map((p) => ({ naam: p.naam, pct: p.pct })),
            vlaggen: r.vlaggen.map((k) => k.id + " " + k.label),
          },
        }),
      });
    } catch {
      // Het rapport wordt ook getoond als het versturen mislukt.
    }
    setVerzenden(false);
    setStap(stap + 1);
  }

  const vraagIndex = stap - 1; // 0 = profiel
  const toonVoortgang = stap >= 1 && stap <= VRAAGSTAPPEN;

  return (
    <>
      <header className="kop">
        <div className="kop-binnen">
          <div className="merk">Master <span>Value</span></div>
          <div className="kop-sub">Self Value Scan · The Sellable Company</div>
        </div>
      </header>
      <main>
        {toonVoortgang && (
          <div className="voortgang" aria-label="Voortgang">
            <div className="voortgang-balk">
              <div className="voortgang-vul" style={{ width: `${(vraagIndex / VRAAGSTAPPEN) * 100}%` }} />
            </div>
            <div className="voortgang-tekst">
              <span>Stap {vraagIndex + 1} van {VRAAGSTAPPEN}</span>
              <span>{titelVan(huidig)}</span>
            </div>
          </div>
        )}

        {huidig.soort === "intro" && <Intro onStart={() => setStap(1)} />}

        {huidig.soort === "profiel" && (
          <>
            <div className="label">Uw bedrijf</div>
            <h2>Eerst enkele vragen over uw bedrijf</h2>
            <p className="klein" style={{ marginBottom: 28 }}>
              We vragen niet naar de naam van uw bedrijf. Deze gegevens gebruiken we alleen om de scan af te stemmen.
            </p>
            {profielVragen.map((v) => (
              <Keuzevraag key={v.id} vraag={v} waarde={antwoorden[v.id]} onKies={(w) => zet(v.id, w)} rij={v.opties.length <= 3} />
            ))}
          </>
        )}

        {huidig.soort === "domein" && (
          <>
            <div className="label">Domein {huidig.domein.nr} · {huidig.domein.pijler}</div>
            <h2>{huidig.domein.naam}</h2>
            <div className="bezwaar">
              <small>De vraag van de koper</small>
              “{huidig.domein.kopersbezwaar}”
            </div>
            {huidig.domein.vragen.map((v) => (
              <div className="vraag" key={v.id}>
                <div className="vraag-tekst"><span className="vraag-nr">{v.id}</span>{v.vraag}</div>
                <div className="opties" role="radiogroup" aria-label={v.vraag}>
                  {v.opties.map((o, i) => (
                    <Optie key={i} tekst={o} gekozen={antwoorden[v.id] === i} onKies={() => zet(v.id, i)} />
                  ))}
                </div>
              </div>
            ))}
          </>
        )}

        {huidig.soort === "knockouts" && (
          <>
            <div className="label">Knock-outs</div>
            <h2>Punten waarop een koper kan afhaken</h2>
            <p className="klein" style={{ marginBottom: 28 }}>
              Deze punten wegen zwaarder dan de rest. Eén open punt kan een verkoop tegenhouden, hoe goed de andere domeinen ook scoren.
            </p>
            {zichtbareKnockOuts(antwoorden).map((k) => (
              <Keuzevraag key={k.id} vraag={{ ...k, opties: ["Ja", "Nee"] }} waarde={antwoorden[k.id]} onKies={(w) => zet(k.id, w)} rij />
            ))}
          </>
        )}

        {huidig.soort === "eigenaar" && (
          <>
            <div className="label">Eigenaarscheck</div>
            <h2>En tot slot: uw eigen plannen</h2>
            <p className="klein" style={{ marginBottom: 28 }}>
              Deze vragen tellen niet mee in de score. Uw keuzes bepalen wel welke koper realistisch past en hoeveel tijd er is.
            </p>
            {eigenaarVragen.map((v) => (
              <Keuzevraag key={v.id} vraag={v} waarde={antwoorden[v.id]} onKies={(w) => zet(v.id, w)} rij={v.opties.length <= 2} />
            ))}
          </>
        )}

        {huidig.soort === "contact" && (
          <form onSubmit={verstuur} noValidate>
            <div className="label">Uw rapport</div>
            <h2>Uw scan is klaar</h2>
            <p className="lead">
              Waar mogen we uw adviesrapport naartoe sturen? U ziet het rapport meteen op het volgende scherm.
            </p>
            <div className="kaart" style={{ marginTop: 24 }}>
              <div className="veld">
                <label htmlFor="naam">Naam</label>
                <input id="naam" autoComplete="name" value={contact.naam} onChange={(e) => setContact({ ...contact, naam: e.target.value })} />
              </div>
              <div className="veld">
                <label htmlFor="email">E-mailadres</label>
                <input id="email" type="email" autoComplete="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
              </div>
              <div className="veld">
                <label htmlFor="tel">Telefoon <span className="klein">(optioneel)</span></label>
                <input id="tel" type="tel" autoComplete="tel" value={contact.telefoon} onChange={(e) => setContact({ ...contact, telefoon: e.target.value })} />
              </div>
              <label className="vinkje">
                <input type="checkbox" checked={contact.akkoord} onChange={(e) => setContact({ ...contact, akkoord: e.target.checked })} />
                <span>
                  Ik ga akkoord dat Master Value mijn gegevens en antwoorden vertrouwelijk gebruikt om mij het rapport te bezorgen en
                  contact met mij op te nemen over de resultaten. Mijn gegevens worden niet aan derden doorgegeven.
                </span>
              </label>
              <label className="vinkje">
                <input type="checkbox" checked={contact.nieuwsbrief} onChange={(e) => setContact({ ...contact, nieuwsbrief: e.target.checked })} />
                <span>Ik ontvang graag af en toe inzichten over bedrijfswaarde en overdracht.</span>
              </label>
              {fout && <p className="fout">{fout}</p>}
            </div>
            <div className="knoppen">
              <button type="button" className="terug" onClick={() => setStap(stap - 1)}>← Vorige</button>
              <button type="submit" className="knop goud" disabled={verzenden}>{verzenden ? "Even geduld…" : "Toon mijn rapport"}</button>
            </div>
          </form>
        )}

        {huidig.soort === "rapport" && <Rapport r={resultaat} antwoorden={antwoorden} naam={contact.naam} />}

        {stap >= 1 && stap <= VRAAGSTAPPEN && (
          <div className="knoppen">
            <button className="terug" onClick={() => setStap(stap - 1)}>← Vorige</button>
            <button className="knop" disabled={!compleet} onClick={() => setStap(stap + 1)}>
              {stap === VRAAGSTAPPEN ? "Naar mijn resultaat" : "Volgende"}
            </button>
          </div>
        )}
      </main>
    </>
  );
}

function titelVan(s) {
  if (s.soort === "profiel") return "Uw bedrijf";
  if (s.soort === "domein") return s.domein.naam;
  if (s.soort === "knockouts") return "Knock-outs";
  if (s.soort === "eigenaar") return "Eigenaarscheck";
  return "";
}

function Optie({ tekst, gekozen, onKies }) {
  return (
    <button type="button" role="radio" aria-checked={gekozen} className={`optie${gekozen ? " gekozen" : ""}`} onClick={onKies}>
      <span className="bolletje" aria-hidden="true" />
      <span>{tekst}</span>
    </button>
  );
}

function Keuzevraag({ vraag, waarde, onKies, rij }) {
  return (
    <div className="vraag">
      <div className="vraag-tekst">{vraag.vraag}</div>
      <div className={`opties${rij ? " rij" : ""}`} role="radiogroup" aria-label={vraag.vraag}>
        {vraag.opties.map((o) => (
          <Optie key={o} tekst={o} gekozen={waarde === o} onKies={() => onKies(o)} />
        ))}
      </div>
    </div>
  );
}

function Intro({ onStart }) {
  return (
    <>
      <div className="label">Gratis Self Value Scan</div>
      <h1>Is uw bedrijf verkoopbaar en financierbaar zonder u?</h1>
      <p className="lead">
        De waarde van uw bedrijf telt niet alleen bij een verkoop. Ook wanneer u wilt investeren, uitbreiden of een moeilijk jaar overbruggen,
        kijkt uw bank met dezelfde ogen als een koper: is het bedrijf aantrekkelijk, overdraagbaar, voorspelbaar en controleerbaar? In ongeveer
        twaalf minuten ziet u hoe verkoopbaar en financierbaar uw bedrijf is, op de twaalf domeinen die zij onderzoeken.
      </p>
      <div className="kaart" style={{ marginTop: 28 }}>
        <h3>Wat u krijgt</h3>
        <ul className="punten">
          <li>Een score per pijler en per domein, op basis van de methode van <i>The Sellable Company</i>.</li>
          <li>De vloer: het zwakste domein, dat voor een koper en een bank zwaarder weegt dan het gemiddelde.</li>
          <li>De knock-outs die een verkoop of een financiering kunnen tegenhouden.</li>
          <li>Drie prioriteiten en per domein de werkpunten die u kunt aanpakken.</li>
          <li>Een uitgebreid rapport om te downloaden, met per domein waarom het telt en wat u eraan kunt doen.</li>
        </ul>
      </div>
      <p className="klein">
        De scan is vertrouwelijk. We vragen niet naar de naam van uw bedrijf, en de scan geeft geen waarde in euro: een waardering
        vraagt cijfers en documenten, en geen inschatting.
      </p>
      <div className="knoppen" style={{ justifyContent: "flex-start" }}>
        <button className="knop goud" onClick={onStart}>Start de scan</button>
      </div>
    </>
  );
}
