"use client";

import { codeer } from "../src/lib/codering";

const CTA_URL = process.env.NEXT_PUBLIC_CTA_URL || "https://masterma.be";

const KOPERTYPE = {
  "Ja, enkele jaren":
    "U wilt blijven. Dat past bij een strategische koper die op uw team wil bouwen, of bij een buy-and-build-platform waarin u eventueel kunt herinvesteren.",
  "Een korte overgang":
    "U wilt een overgangsperiode. Dat past bij een ondernemer-overnemer (MBI, searchfund of MBO), die vaak ook een vendor loan vraagt.",
  Nee: "U wilt snel vertrekken. Dat past vooral bij een strategische koper die integreert en uw overhead laat verdwijnen. Klanten, markt en juridische zekerheid wegen dan het zwaarst.",
};

function niveauIndex(naam) {
  return ["Kwetsbaar", "Informeel", "Gestructureerd", "Overdraagbaar", "Koperklaar"].indexOf(naam);
}

function Ring({ pct }) {
  const r = 60, o = 2 * Math.PI * r;
  return (
    <svg className="ring" viewBox="0 0 140 140" role="img" aria-label={`Totaalscore ${pct}%`}>
      <circle cx="70" cy="70" r={r} fill="none" stroke="#e8dfc9" strokeWidth="10" />
      <circle cx="70" cy="70" r={r} fill="none" stroke="#9a7b32" strokeWidth="10" strokeLinecap="round"
        strokeDasharray={o} strokeDashoffset={o * (1 - pct / 100)} transform="rotate(-90 70 70)" />
      <text x="70" y="72" textAnchor="middle" className="ring-getal" fill="#2c2c2c">{pct}%</text>
      <text x="70" y="94" textAnchor="middle" className="ring-sub" fill="#6b6760">Sellability</text>
    </svg>
  );
}

export default function Rapport({ r, antwoorden, naam }) {
  const vloerNrs = new Set(r.vloer.map((d) => d.nr));
  const voornaam = (naam || "").trim().split(" ")[0];
  const kortTermijn = antwoorden["E.1"] === "Binnen 2 jaar";
  const pdfLink = `/rapport?pdf=1#${codeer(antwoorden)}`;

  return (
    <div>
      <div className="label">Uw adviesrapport</div>
      <h1>{voornaam ? `${voornaam}, zo zien een koper en een bank uw bedrijf` : "Zo zien een koper en een bank uw bedrijf"}</h1>
      <p className="klein">Volgens uw eigen inschatting · {new Date().toLocaleDateString("nl-BE")}</p>

      <a className="verwijzing geen-print" href="#uitgebreid">
        <span>
          <b>Uw volledige, uitgebreide rapport staat onderaan.</b> Een PDF van ruim 30 pagina's met per domein waarom het telt, wat u eraan
          kunt doen en wat een koper en een bank willen zien.
        </span>
        <span className="pijl" aria-hidden="true">↓</span>
      </a>

      <div className="kaart score-kop" style={{ marginTop: 20 }}>
        <Ring pct={r.totaal} />
        <div>
          <span className={`niveau-tag n${niveauIndex(r.totaalNiveau.naam)}`}>{r.totaalNiveau.naam}</span>
          <h2 style={{ marginTop: 10 }}>
            {r.verkoopklaar ? "Op basis van uw antwoorden is er geen dealbreaker zichtbaar" : "Er zijn punten die een koper of een bank vandaag afschrikken"}
          </h2>
          <p style={{ margin: 0 }}>
            {r.verkoopklaar
              ? "Geen enkel domein zit onder 50% en u gaf geen knock-out aan. Een validatie met documenten moet dat bevestigen."
              : `Een bedrijf is pas verkoopklaar als geen enkel domein onder 50% zit en er geen knock-out openstaat. ${
                  r.onder50.length ? `Bij u zitten ${r.onder50.length} van de 12 domeinen onder 50%` : "Geen enkel domein zit onder 50%"
                }${r.vlaggen.length ? `, en u gaf ${r.vlaggen.length} knock-out${r.vlaggen.length > 1 ? "s" : ""} aan` : ""}.`}
          </p>
        </div>
      </div>

      <section className="sectie">
        <h2>De vier vragen van een koper</h2>
        <div className="pijlers">
          {r.pijlerScores.map((p) => (
            <div className="pijler" key={p.naam}>
              <div className="pijler-pct">{p.pct}%</div>
              <div className="pijler-naam">{p.naam}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="sectie">
        <h2>Score per domein</h2>
        <p className="klein">De lijn markeert 50%. De vloer, het zwakste domein, bepaalt of een koper durft te bieden; een hoog gemiddelde verbergt dat niet.</p>
        <div className="kaart balken">
          {r.domeinScores.map((d) => (
            <div className="balk-rij" key={d.nr}>
              <div className="naam" title={d.naam}>
                <b>{d.nr}</b>{d.naam}
                {vloerNrs.has(d.nr) && <span className="vloer-tag">vloer</span>}
              </div>
              <div className="balk">
                <div className={`balk-vul${d.pct < 50 ? " laag" : ""}`} style={{ width: `${Math.max(d.pct, 2)}%` }} />
                <div className="balk-grens" />
              </div>
              <div className="pct">{d.pct}%</div>
            </div>
          ))}
        </div>
      </section>

      {r.vlaggen.length > 0 && (
        <section className="sectie">
          <h2>Knock-outs</h2>
          <p className="klein">Deze punten gaan altijd eerst, ongeacht de score van het domein.</p>
          {r.vlaggen.map((k) => (
            <div className="vlag" key={k.id}>
              <h3>{k.label}</h3>
              <p>{k.uitleg}</p>
            </div>
          ))}
        </section>
      )}

      <section className="sectie">
        <h2>Uw drie prioriteiten</h2>
        <div className="kaart">
          {r.prioriteiten.map((p, i) => (
            <div className="prio" key={i}>
              <div className="prio-nr">{i + 1}</div>
              <div>
                <h3>{p.titel}</h3>
                <p>{p.tekst}</p>
                {p.ref && <p className="klein">{p.soort === "domein" ? "Werkpunten: " : ""}{p.ref}</p>}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="sectie">
        <h2>Uw plannen als eigenaar</h2>
        <div className="kaart">
          {kortTermijn && !r.verkoopklaar && (
            <p><b>Tijd is krap.</b> U denkt aan een overdracht binnen twee jaar, terwijl er nog dealbreakers of zwakke domeinen zijn. De meeste werkpunten vragen zes tot twaalf maanden voor ze bewezen zijn.</p>
          )}
          {kortTermijn && r.verkoopklaar && (
            <p><b>Het venster is open.</b> U denkt aan een overdracht binnen twee jaar. Gebruik de komende maanden om uw bewijsstukken klaar te zetten voor een koper.</p>
          )}
          {KOPERTYPE[antwoorden["E.2"]] && <p><b>Welke koper past.</b> {KOPERTYPE[antwoorden["E.2"]]}</p>}
          {antwoorden["E.2"] === "Weet ik nog niet" && (
            <p><b>Welke koper past.</b> Of u wilt blijven of vertrekken, bepaalt welke koper realistisch is en welke domeinen het zwaarst wegen. Dat is een goede eerste vraag om uit te klaren.</p>
          )}
          {antwoorden["E.5"] === "Nee" && (
            <p><b>Geen noodplan.</b> Als u morgen uitvalt, dwingt dat tot een verkoop in nood. Volmachten, mandaten en afspraken met uw aandeelhouders zijn snel geregeld en beschermen de waarde van uw bedrijf.</p>
          )}
          {antwoorden["E.5"] === "Ja" && <p style={{ marginBottom: 0 }}><b>Noodplan.</b> U heeft een noodplan. Kijk het jaarlijks na.</p>}
        </div>
      </section>

      <section className="sectie">
        <h2>Werkpunten per domein</h2>
        <p className="klein">Per domein de punten die nog geen asset zijn: vastgelegd, zonder u werkend, en met een bewijsstuk voor de dataroom.</p>
        <div className="kaart">
          {r.domeinScores.map((d) => (
            <div className="domein-detail" key={d.nr}>
              <div className="domein-detail-kop">
                <h3>{d.nr}. {d.naam}</h3>
                <span className={`niveau-tag n${niveauIndex(d.niveau.naam)}`}>{d.niveau.naam}</span>
              </div>
              <p className="klein" style={{ margin: 0 }}>De koper vraagt: “{d.kopersbezwaar}”</p>
              {d.werkpunten.length === 0 ? (
                <div className="werkpunt">Beide punten zijn volgens u in orde. Een koper wil het bewijs zien.</div>
              ) : (
                d.werkpunten.map((w) => (
                  <div className="werkpunt" key={w.id}>
                    <b>{w.id} {w.werkpunt}</b> · bewijsstuk voor een koper: {/^[A-Z][a-z]/.test(w.bewijsstuk) ? w.bewijsstuk.charAt(0).toLowerCase() + w.bewijsstuk.slice(1) : w.bewijsstuk}
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="sectie">
        <div className="kaart">
          <h3>Waarom dit een eerste beeld is</h3>
          <p style={{ margin: 0 }}>
            Deze scan steunt op uw eigen inschatting, met twee vragen per domein. In de praktijk ligt een zelfscan vaak duidelijk hoger
            dan wat een koper met documenten kan vaststellen. De volledige methode telt 107 werkpunten en vraagt per punt een bewijsstuk.
          </p>
        </div>
      </section>

      <div className="kaart download geen-print" id="uitgebreid">
        <div className="label">Uitgebreid rapport</div>
        <h2>Lees waarom, en wat u eraan kunt doen</h2>
        <p>
          Het uitgebreide rapport werkt elk domein uit op basis van <i>The Sellable Company</i>: waarom een koper en een bank naar dit punt
          kijken, wat u concreet kunt doen, welk bewijs ze willen zien, en wat een volledige scan nog onderzoekt.
        </p>
        <a className="knop goud" href={pdfLink} target="_blank" rel="noopener">Download het uitgebreide rapport (PDF)</a>
      </div>

      <div className="cta">
        <h2>Van zelfscan naar zekerheid</h2>
        <p>
          In een validatiescan toetsen we uw bedrijf met cijfers en documenten op alle 107 werkpunten. U krijgt een gevalideerde score,
          de knock-outs, het kopertype dat past, en een werkboek op maat voor de komende jaren.
        </p>
        <a className="knop goud geen-print" href={CTA_URL} target="_blank" rel="noopener">Plan een gesprek</a>
      </div>

      <div className="knoppen geen-print" style={{ justifyContent: "flex-start" }}>
        <a className="knop licht" href={pdfLink} target="_blank" rel="noopener">Download het uitgebreide rapport (PDF)</a>
      </div>

      <p className="voet">
        Master Value · gebaseerd op de methode van The Sellable Company. Deze scan is een indicatie op basis van uw eigen antwoorden. Ze is
        geen waardering en geen juridisch, fiscaal of financieel advies.
      </p>
    </div>
  );
}
