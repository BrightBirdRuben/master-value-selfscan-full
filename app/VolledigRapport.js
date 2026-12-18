import { vDomeinen, vEigenaar, FORMULES, KOPERTYPES, ZWAAR_GEWICHT, WEET_NIET } from "../src/data/volledig-config";
import { berekenVolledig, zichtbareKO } from "../src/lib/volledig-scoring";
import { NIVEAU_KLASSE, Tag, Balk, Kop, WaardePagina, FinancierbaarheidPagina, HoeKoperKijktPagina, OpleverenPagina } from "./rapport-delen";

const klein = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : "");
const punt = (s) => (s ? s.replace(/\.?$/, ".") : "");

function ScoreLabel({ p }) {
  if (p === undefined) return <span className="ur-punten p0">–</span>;
  if (p === WEET_NIET) return <span className="ur-punten p0">?</span>;
  if (p === "nvt") return <span className="ur-punten">n.v.t.</span>;
  return <span className={`ur-punten p${p}`}>{p}/2</span>;
}

export default function VolledigRapport({ scan, bron, datum }) {
  const r = berekenVolledig(scan, bron);
  const z = bron === "gevalideerd" ? berekenVolledig(scan, "zelf") : null;
  const a = scan.antwoorden || {};
  const vloerNrs = new Set(r.vloer.map((d) => d.nr));
  const gevalideerd = bron === "gevalideerd";
  const wie = gevalideerd ? "na validatie" : "volgens uw eigen inschatting";
  const koper = r.koper;
  const startNrs = new Set(r.voorstel.startDomeinen.map((d) => d.nr));

  return (
    <div className="ur">
      {/* COVER */}
      <section className="ur-pagina ur-cover">
        <div className="ur-merk">Master <b>Value</b></div>
        <div>
          <div className="ur-label">Volledige scan · {gevalideerd ? "Gevalideerd rapport" : "Rapport van de zelfscan"}</div>
          <h1>Is uw bedrijf verkoopbaar en financierbaar zonder u?</h1>
          <p className="ur-cover-sub">
            Een analyse van alle 107 werkpunten van <i>The Sellable Company</i>, langs de twaalf domeinen die bepalen of een koper wil kopen en een
            bank wil financieren.
          </p>
        </div>
        <div className="ur-cover-meta">
          <div><small>Opgesteld voor</small>{scan.bedrijf}{scan.contactnaam ? ` · ${scan.contactnaam}` : ""}</div>
          <div><small>Profiel</small>{a.P1} · {a.P2} medewerkers · omzet {a.P3?.toLowerCase()}</div>
          <div><small>Datum</small>{datum}</div>
          <div><small>Sellability {wie}</small>{r.totaal}% · {r.totaalNiveau.naam}</div>
        </div>
      </section>

      <WaardePagina nr={1} />
      <FinancierbaarheidPagina nr={2} />

      {/* SAMENVATTING */}
      <section className="ur-pagina">
        <Kop titel="Samenvatting" />
        <div className="ur-label">3 · Samenvatting</div>
        <h2>Wat een koper en een bank vandaag zouden zien</h2>
        <div className="ur-score">
          <div className="ur-score-getal">{r.totaal}<span>%</span></div>
          <div>
            <Tag naam={r.totaalNiveau.naam} />
            <p>
              Uw bedrijf haalt {wie} {r.som} van de {r.max} punten. {r.verkoopklaar
                ? "Geen enkel domein zit onder 50% en er staat geen knock-out open."
                : `${r.onder50.length} van de 12 domeinen zitten onder 50%${r.vlaggen.length ? `, en er ${r.vlaggen.length === 1 ? "staat 1 knock-out" : `staan ${r.vlaggen.length} knock-outs`} open` : ""}. Zolang dat zo is, is uw bedrijf voor een koper niet verkoopklaar en voor een bank moeilijker te financieren.`}
            </p>
            <p>
              De zwakste schakel bepaalt wat een koper durft te bieden. Bij u is dat {r.vloer.map((d) => `domein ${d.nr}, ${klein(d.naam)} (${d.pct}%)`).join(", en ")}.
              {koper ? ` Gewogen volgens het kopertype dat bij uw plannen past, scoort uw bedrijf ${r.gewogen}%.` : ""}
            </p>
            {r.weetNiet > 0 && !gevalideerd && <p className="ur-klein">Bij {r.weetNiet} werkpunten antwoordde u "Weet ik niet". Die tellen als 0 punten tot ze zijn uitgeklaard.</p>}
          </div>
        </div>

        {z && (
          <>
            <h3>Zelfscan en validatie</h3>
            <table className="ur-tabel">
              <thead><tr><th></th><th>Zelfscan</th><th>Na validatie</th></tr></thead>
              <tbody>
                <tr><td>Totaalscore</td><td>{z.totaal}% ({z.som}/{z.max})</td><td><b>{r.totaal}%</b> ({r.som}/{r.max})</td></tr>
                <tr><td>Domeinen onder 50%</td><td>{z.onder50.length}</td><td><b>{r.onder50.length}</b></td></tr>
                <tr><td>Open knock-outs</td><td>{z.vlaggen.length}</td><td><b>{r.vlaggen.length}</b></td></tr>
              </tbody>
            </table>
          </>
        )}

        <h3>De vier vragen van een koper</h3>
        <div className="ur-pijlers">
          {r.pijlers.map((p) => <div key={p.naam}><b>{p.pct}%</b><span>{p.naam}</span></div>)}
        </div>

        <h3>Score per domein</h3>
        <table className="ur-domeintabel">
          <tbody>
            {r.domeinScores.map((d) => (
              <tr key={d.nr}>
                <td className="nr">{d.nr}</td>
                <td>{d.naam}{vloerNrs.has(d.nr) && <span className="ur-vloer">vloer</span>}</td>
                <td className="kol-balk"><Balk pct={d.pct} /></td>
                <td className="pct">{d.pct}%</td>
                {z && <td className="pct ur-klein">{z.domeinScores.find((x) => x.nr === d.nr).pct}%</td>}
                <td><Tag naam={d.niveau.naam} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {z && <p className="ur-klein">De kleine grijze cijfers zijn de scores van uw zelfscan.</p>}
      </section>

      {/* KOPERTYPE */}
      <section className="ur-pagina">
        <Kop titel="Kopertype en weging" />
        <div className="ur-label">4 · Kopertype en weging</div>
        <h2>{koper ? `Welke koper past: ${klein(koper.naam)}` : "Welke koper past, is nog open"}</h2>
        {koper ? (
          <>
            <p>
              Niet elke koper weegt de domeinen even zwaar. Op basis van {scan.kopertype ? "uw plannen en ons gesprek" : "uw plannen als eigenaar"} past vooral een <b>{klein(koper.naam)}</b>.
              Die zoekt: {klein(koper.zoekt)} Dit type past bij {klein(koper.past)}
            </p>
            <p>
              Voor deze koper wegen de domeinen {koper.zwaar.map((n) => `${n} (${klein(vDomeinen[n - 1].naam)})`).join(", ")} het zwaarst.
              Daarom tellen ze in de gewogen score {String(ZWAAR_GEWICHT).replace(".", ",")} keer mee. De ruwe score blijft gelijk; alleen de weging verschuift.
            </p>
            <div className="ur-score" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div><div className="ur-label">Ruwe score</div><div className="ur-score-getal">{r.totaal}<span>%</span></div></div>
              <div><div className="ur-label">Gewogen voor dit kopertype</div><div className="ur-score-getal">{r.gewogen}<span>%</span></div></div>
            </div>
            <h3>Andere kopertypes</h3>
            <table className="ur-tabel">
              <thead><tr><th>Kopertype</th><th>Zoekt</th><th>Zwaarst wegende domeinen</th></tr></thead>
              <tbody>
                {Object.entries(KOPERTYPES).map(([k, t]) => (
                  <tr key={k}><td>{k === koper.key ? <b>{t.naam}</b> : t.naam}</td><td>{t.zoekt}</td><td>{t.zwaar.join(", ")}</td></tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <p>
            U gaf nog niet aan of u na een verkoop wilt blijven of vertrekken. Dat bepaalt welke koper realistisch is en welke domeinen het zwaarst
            wegen. Het is de eerste vraag die we samen uitklaren. Tot dan rekent dit rapport met de ruwe score.
          </p>
        )}
        <p className="ur-klein">De wegingsfactoren zijn startwaarden en worden verfijnd op basis van de eerste dossiers.</p>
      </section>

      <HoeKoperKijktPagina nr={5} />

      {/* KNOCK-OUTS */}
      <section className="ur-pagina">
        <Kop titel="Knock-outs" />
        <div className="ur-label">6 · Knock-outs</div>
        <h2>{r.vlaggen.length ? "Wat een verkoop of financiering vandaag kan tegenhouden" : "Geen open knock-outs"}</h2>
        <p>Deze punten wegen zwaarder dan de punten die ze in de score kosten. Ze gaan in elk traject eerst, ongeacht de score van het domein.</p>
        {zichtbareKO(r.sector).map((k) => {
          const rood = r.vlaggen.includes(k);
          return (
            <div key={k.id} className={`ur-ko${rood ? " rood" : ""}`}>
              <div className="ur-ko-kop"><b>{k.label}</b><span>{rood ? "Open" : "In orde"}</span></div>
              {rood && <p>{k.uitleg} In het traject pakken we dit aan via werkpunt {k.werkpunten}.</p>}
            </div>
          );
        })}
      </section>

      {/* DOMEINEN */}
      {r.domeinScores.map((d) => {
        const zd = z?.domeinScores.find((x) => x.nr === d.nr);
        const open = d.werkpunten.filter((w) => w.score !== "nvt" && w.score < 2);
        return (
          <section className="ur-pagina" key={d.nr}>
            <Kop titel={`Domein ${d.nr}`} />
            <div className="ur-label">Domein {d.nr} · {d.pijler}{koper && koper.zwaar.includes(d.nr) ? " · weegt zwaar voor uw kopertype" : ""}</div>
            <div className="ur-domeinkop">
              <h2>{d.naam}</h2>
              <div className="ur-domeinscore"><b>{d.pct}%</b><Tag naam={d.niveau.naam} /></div>
            </div>
            <blockquote className="ur-quote">“{d.kernvraag}”</blockquote>
            <p>{d.waarom}</p>

            <h3>Alle werkpunten in dit domein</h3>
            <table className="ur-tabel vr-overzicht">
              <thead><tr><th>#</th><th>Werkpunt</th>{z && <th>Zelf</th>}<th>{z ? "Gevalideerd" : "Score"}</th></tr></thead>
              <tbody>
                {d.werkpunten.map((w) => (
                  <tr key={w.id}>
                    <td>{w.id}</td>
                    <td>{w.werkpunt}</td>
                    {z && <td><ScoreLabel p={w.zelf} /></td>}
                    <td><ScoreLabel p={w.score} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {zd && <p className="ur-klein">Score van uw zelfscan voor dit domein: {zd.pct}%.</p>}

            {open.length > 0 && <h3>Wat er te doen is</h3>}
            {open.map((w) => (
              <div className="ur-wp" key={w.id}>
                <div className="ur-wp-kop"><span className="ur-wp-id">{w.id}</span><b>{w.werkpunt}</b><ScoreLabel p={w.score} /></div>
                <p className="ur-klein">
                  {gevalideerd && w.validatie !== undefined && w.validatie !== "" ? "Na validatie: " : "Uw antwoord: "}
                  “{w.zelf === WEET_NIET && !(gevalideerd && w.validatie) ? "Weet ik niet" : w.opties[w.score]}”
                </p>
                <p><b>Waarom dit telt.</b> {w.waarom}</p>
                {w.aanpak.length > 0 && <><p className="ur-sub">Wat u kunt doen</p><ul>{w.aanpak.map((x, i) => <li key={i}>{x}</li>)}</ul></>}
                <p><b>Wat een koper en een bank willen zien.</b> {punt(w.bewijsstuk)} Twee punten betekent: {punt(klein(w.crit2))}</p>
              </div>
            ))}
            {open.length === 0 && <div className="ur-meer">Alle werkpunten in dit domein zijn een asset. Houd de bewijsstukken klaar voor de dataroom.</div>}

            {d.pct <= 50 && d.zwak.length > 0 && (
              <div className="ur-zwak">
                <h3>Wat er gebeurt als dit domein zwak blijft</h3>
                <table className="ur-tabel">
                  <thead><tr><th>Tekort</th><th>Waarschijnlijk gevolg in de deal</th></tr></thead>
                  <tbody>{d.zwak.slice(0, 4).map((x, i) => <tr key={i}><td>{x[0]}</td><td>{x[1]}</td></tr>)}</tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}

      {/* EIGENAAR */}
      <section className="ur-pagina">
        <Kop titel="Eigenaarscheck" />
        <div className="ur-label">7 · De eigenaarscheck</div>
        <h2>Veel deals sneuvelen niet op het bedrijf, maar op de verkoper</h2>
        <p>Uw keuzes als eigenaar bepalen welke koper past, hoeveel tijd er is en hoe de deal eruitziet. Ze tellen niet mee in de score.</p>
        <table className="ur-tabel">
          <thead><tr><th>Vraag</th><th>Uw antwoord</th></tr></thead>
          <tbody>
            {vEigenaar.filter((q) => q.opties).map((q) => (
              <tr key={q.id}><td>{q.vraag}</td><td>{a[q.id] || "–"}{a[`${q.id}:tekst`] ? <div className="ur-klein">{a[`${q.id}:tekst`]}</div> : null}</td></tr>
            ))}
          </tbody>
        </table>
        {a["E.5"] && a["E.5"] !== "Ja" && (
          <div className="ur-kader rood"><b>Het noodplan is {a["E.5"] === "Nee" ? "er niet" : "onvolledig"}.</b>
            <p>Als u morgen uitvalt, kan niemand het bedrijf rechtsgeldig vertegenwoordigen en dwingt de situatie tot een verkoop in nood. Dit regelen we in de eerste maand.</p>
          </div>
        )}
        {a["E.7"] && a["E.7"] !== "Ja" && (
          <div className="ur-kader"><b>Loslaten.</b><p>Twijfel is normaal. Ontkenning en uitstel laten eigenaars te laat verkopen, vanuit vermoeidheid in plaats van sterkte. Het gesprek over het leven na de verkoop hoort bij het traject.</p></div>
        )}
        {a["E.1"] === "Binnen 2 jaar" && !r.verkoopklaar && (
          <div className="ur-kader rood"><b>De tijd is krap.</b><p>U denkt aan een overdracht binnen twee jaar, terwijl er nog zwakke domeinen of knock-outs zijn. De meeste werkpunten vragen zes tot twaalf maanden voor ze bewezen zijn.</p></div>
        )}
      </section>

      {/* VOORSTEL */}
      <section className="ur-pagina">
        <Kop titel="Ons voorstel" />
        <div className="ur-label">8 · Ons voorstel</div>
        <h2>Formule {r.voorstel.formule.naam}: {r.voorstel.formule.domeinen} domeinen tegelijk</h2>
        <p>
          {r.voorstel.werkDomeinen.length === 0
            ? "Alle domeinen scoren 70% of meer en er staat geen knock-out open. Het traject richt zich dan op het onderhouden van de waarde en het klaarzetten van de dataroom."
            : `${r.voorstel.werkDomeinen.length} domeinen vragen werk: ze scoren onder 70%, of er staat een knock-out in open.`}
          {r.voorstel.redenen.length ? ` We stellen een zwaardere formule voor omdat ${r.voorstel.redenen.join(" en ")}.` : ""}
        </p>
        {r.voorstel.startDomeinen.length > 0 && (
          <>
            <h3>Hier beginnen we</h3>
            <table className="ur-tabel">
              <thead><tr><th>Domein</th><th>Score</th><th>Waarom eerst</th></tr></thead>
              <tbody>
                {r.voorstel.startDomeinen.map((d) => (
                  <tr key={d.nr}>
                    <td><b>{d.nr}</b> {d.naam}</td>
                    <td>{d.pct}%</td>
                    <td>{r.koDomeinen.has(d.nr) ? "Open knock-out" : d.pct < 50 ? "Onder de vloer van 50%" : "Nog niet overdraagbaar"}{koper && koper.zwaar.includes(d.nr) ? ", weegt zwaar voor uw kopertype" : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {r.voorstel.werkDomeinen.length > r.voorstel.startDomeinen.length && (
              <p className="ur-klein">
                Daarna volgen: {r.voorstel.werkDomeinen.filter((d) => !startNrs.has(d.nr)).map((d) => `${d.nr} ${klein(d.naam)}`).join(", ")}. Is een domein op orde, dan schuift het volgende door.
              </p>
            )}
          </>
        )}
        <h3>De formules van Master Value</h3>
        <table className="ur-tabel">
          <thead><tr><th>Formule</th><th>Per maand</th><th>Domeinen in traject</th></tr></thead>
          <tbody>
            {FORMULES.map((f) => (
              <tr key={f.naam}><td>{f.naam === r.voorstel.formule.naam ? <b>{f.naam} (voorstel)</b> : f.naam}</td><td>{f.prijs}</td><td>{f.domeinen} domeinen tegelijk</td></tr>
            ))}
          </tbody>
        </table>
        <p className="ur-klein">Elk kwartaal meten we opnieuw. Eén vast aanspreekpunt, met achter zich advocaten, fiscalisten, vermogensspecialisten en revisoren.</p>
      </section>

      <OpleverenPagina nr={9} />

      <section className="ur-pagina">
        <Kop titel="Tot slot" />
        <div className="ur-cta">
          <h3>Van inzicht naar waarde</h3>
          <p>We bespreken dit rapport samen en stellen het werkboek op maat op, met de werkpunten in de juiste volgorde.</p>
        </div>
        <p className="ur-disclaimer">
          {gevalideerd
            ? "Dit rapport combineert uw antwoorden met de validatie door Master Value op basis van de documenten die u ter beschikking stelde."
            : "Dit rapport is gebaseerd op uw eigen antwoorden en is nog niet gevalideerd."}{" "}
          Het is geen waardering en geen juridisch, fiscaal of financieel advies. De teksten zijn gebaseerd op The Sellable Company.
        </p>
      </section>
    </div>
  );
}
