import { NIVEAU_KLASSE, Tag, Balk, Kop, WaardePagina, FinancierbaarheidPagina, HoeKoperKijktPagina, OpleverenPagina } from "./rapport-delen";
import teksten from "../src/data/rapportteksten.json";
import { domeinen, knockOuts, eigenaarVragen } from "../src/data/vragen";
import { bereken } from "../src/lib/scoring";

const PRIJS_SCAN = "vanaf €1.500";
const FORMULES = [
  { naam: "Basis", prijs: "€1.500", domeinen: 4, voor: "Een bedrijf met een stevige basis, dat gericht werkt aan zijn zwakste domeinen." },
  { naam: "Plus", prijs: "€2.500", domeinen: 6, voor: "Een bedrijf met werk in meerdere domeinen, of een knock-out die eerst moet." },
  { naam: "Intensief", prijs: "€3.750", domeinen: 8, voor: "Een bedrijf met weinig tijd tot de overdracht of de financiering, of met veel open knock-outs." },
];

const KOPERTYPE = {
  "Ja, enkele jaren": {
    titel: "Een strategische koper die wil bouwen, of een buy-and-build-platform",
    tekst: "U wilt na de verkoop blijven. Een strategische koper die uw team wil behouden, of een platform waarin u kunt herinvesteren, past daar het best bij. Zij kijken vooral naar operations, organisatie en vakkennis, en bij een platform naar propere cijfers en systemen.",
  },
  "Een korte overgang": {
    titel: "Een ondernemer-overnemer (MBI, searchfund of MBO)",
    tekst: "U wilt een overgangsperiode en daarna vertrekken. Dat past bij een ondernemer die uw bedrijf overneemt met bankfinanciering. Hij kijkt vooral naar eigenaarsafhankelijkheid, financierbaarheid en operations, en vraagt vaak dat u een deel van de prijs als vendor loan laat staan.",
  },
  Nee: {
    titel: "Een strategische koper die integreert",
    tekst: "U wilt snel vertrekken. Dat past vooral bij een strategische koper die uw bedrijf integreert. Klanten, marktpositie en juridische zekerheid wegen dan het zwaarst; uw overhead verdwijnt.",
  },
  "Weet ik nog niet": {
    titel: "Nog open",
    tekst: "Of u wilt blijven of vertrekken, bepaalt welke koper realistisch is en welke domeinen het zwaarst wegen. Het is de eerste vraag die we in een validatiescan uitklaren.",
  },
};

export default function UitgebreidRapport({ antwoorden, naam, datum, voorbeeld }) {
  const r = bereken(antwoorden);
  const vloerNrs = new Set(r.vloer.map((d) => d.nr));
  const sector = antwoorden.P1 === "Productie" || antwoorden.P1 === "Handel";
  const aantalAnder = domeinen.reduce((s, d) => s + teksten[d.nr].anderWerkpunten.length, 0);
  const koper = KOPERTYPE[antwoorden["E.2"]];

  return (
    <div className="ur">
      {/* COVER */}
      <section className="ur-pagina ur-cover">
        <div className="ur-merk">Master <b>Value</b></div>
        <div>
          <div className="ur-label">Self Value Scan · Uitgebreid rapport</div>
          <h1>Is uw bedrijf verkoopbaar en financierbaar zonder u?</h1>
          <p className="ur-cover-sub">
            Een analyse van uw antwoorden langs de twaalf domeinen die bepalen of een koper wil kopen en een bank wil financieren, op basis van de
            methode van <i>The Sellable Company</i>.
          </p>
        </div>
        <div className="ur-cover-meta">
          <div><small>Opgesteld voor</small>{naam || "Eigenaar"}{voorbeeld ? " (voorbeeld)" : ""}</div>
          <div><small>Profiel</small>{antwoorden.P1} · {antwoorden.P2} medewerkers · omzet {antwoorden.P3?.toLowerCase()}</div>
          <div><small>Datum</small>{datum}</div>
          <div><small>Sellability volgens uw inschatting</small>{r.totaal}% · {r.totaalNiveau.naam}</div>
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
              Uw bedrijf scoort volgens uw eigen inschatting {r.totaal}% op verkoopbaarheid. {r.verkoopklaar
                ? "Geen enkel domein zit onder 50% en u gaf geen knock-out aan."
                : `${r.onder50.length} van de 12 domeinen zitten onder 50%${r.vlaggen.length ? `, en u gaf ${r.vlaggen.length} knock-out${r.vlaggen.length > 1 ? "s" : ""} aan` : ""}. Zolang dat zo is, is uw bedrijf voor een koper niet verkoopklaar.`}
            </p>
            <p>
              Het gemiddelde zegt weinig. Een koper beoordeelt een bedrijf als een keten: de zwakste schakel bepaalt wat hij durft te bieden.
              Bij u is dat {r.vloer.map((d) => `domein ${d.nr}, ${d.naam.toLowerCase()} (${d.pct}%)`).join(", en ")}.
            </p>
          </div>
        </div>

        <h3>Uw drie prioriteiten</h3>
        <ol className="ur-prio">
          {r.prioriteiten.map((p, i) => (
            <li key={i}><b>{p.titel}.</b> {p.tekst}</li>
          ))}
        </ol>
        <h3>De vier vragen van een koper</h3>
        <div className="ur-pijlers">
          {r.pijlerScores.map((p) => (
            <div key={p.naam}><b>{p.pct}%</b><span>{p.naam}</span></div>
          ))}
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
                <td><Tag naam={d.niveau.naam} /></td>
              </tr>
            ))}
          </tbody>
        </table>

      </section>

      <HoeKoperKijktPagina nr={4} />

      {/* KNOCK-OUTS */}
      <section className="ur-pagina">
        <Kop titel="Knock-outs" />
        <div className="ur-label">5 · Knock-outs</div>
        <h2>{r.vlaggen.length ? "Wat een verkoop vandaag kan tegenhouden" : "Geen knock-outs aangegeven"}</h2>
        <p>
          Sommige tekorten wegen zwaarder dan de twee punten die ze in de score kosten. Ze doen een koper afhaken, of leiden tot voorwaarden
          die u niet wilt aanvaarden. Daarom gaan ze in elk traject eerst, ongeacht de score van het domein.
        </p>
        {knockOuts.filter((k) => !k.sector || sector).map((k) => {
          const rood = antwoorden[k.id] === k.rood;
          return (
            <div key={k.id} className={`ur-ko${rood ? " rood" : ""}`}>
              <div className="ur-ko-kop"><b>{k.label}</b><span>{rood ? "Open" : "In orde volgens u"}</span></div>
              {rood && (
                <p>{k.uitleg} In een traject pakken we dit aan via werkpunt {k.werkpunten}.</p>
              )}
            </div>
          );
        })}
      </section>

      {/* DOMEINEN */}
      {r.domeinScores.map((d) => {
        const t = teksten[d.nr];
        return (
          <section className="ur-pagina" key={d.nr}>
            <Kop titel={`Domein ${d.nr}`} />
            <div className="ur-label">Domein {d.nr} · {d.pijler}</div>
            <div className="ur-domeinkop">
              <h2>{d.naam}</h2>
              <div className="ur-domeinscore"><b>{d.pct}%</b><Tag naam={d.niveau.naam} /></div>
            </div>
            <blockquote className="ur-quote">“{t.kernvraag}”</blockquote>
            <p>{t.waarom}</p>

            <h3>Uw antwoorden</h3>
            {d.vragen.map((v) => {
              const score = antwoorden[v.id] ?? 0;
              const w = t.werkpunten[v.id];
              return (
                <div className="ur-wp" key={v.id}>
                  <div className="ur-wp-kop">
                    <span className="ur-wp-id">{v.id}</span>
                    <b>{v.werkpunt}</b>
                    <span className={`ur-punten p${score}`}>{score}/2</span>
                  </div>
                  <p className="ur-klein">U antwoordde: “{v.opties[score]}”</p>
                  {score < 2 ? (
                    <>
                      <p><b>Waarom dit telt.</b> {w.waarom}</p>
                      <p className="ur-sub">Wat u kunt doen</p>
                      <ul>{w.aanpak.map((a, i) => <li key={i}>{a}</li>)}</ul>
                      <p><b>Wat een koper wil zien.</b> {v.bewijsstuk}. Twee punten betekent: {w.crit2.charAt(0).toLowerCase() + w.crit2.slice(1).replace(/\.?$/, ".")}</p>
                    </>
                  ) : (
                    <p>Volgens u is dit een asset. Een koper wil het bewijs zien: {v.bewijsstuk.charAt(0).toLowerCase() + v.bewijsstuk.slice(1)}.</p>
                  )}
                </div>
              );
            })}

            {d.pct <= 50 && t.zwak.length > 0 && (
              <div className="ur-zwak">
                <h3>Wat er gebeurt als dit domein zwak blijft</h3>
                <table className="ur-tabel">
                  <thead><tr><th>Tekort</th><th>Waarschijnlijk gevolg in de deal</th></tr></thead>
                  <tbody>{t.zwak.slice(0, 4).map((z, i) => <tr key={i}><td>{z[0]}</td><td>{z[1]}</td></tr>)}</tbody>
                </table>
              </div>
            )}

            <div className="ur-meer">
              <b>Wat een volledige scan hier nog onderzoekt.</b> Deze scan stelde twee vragen. De volledige methode toetst in dit domein nog{" "}
              {t.anderWerkpunten.length} werkpunten: {t.anderWerkpunten.map((a) => `${a.id} ${a.titel.charAt(0).toLowerCase() + a.titel.slice(1)}`).join(" · ")}.
            </div>
          </section>
        );
      })}

      {/* EIGENAAR */}
      <section className="ur-pagina">
        <Kop titel="Eigenaarscheck" />
        <div className="ur-label">6 · De eigenaarscheck</div>
        <h2>Veel deals sneuvelen niet op het bedrijf, maar op de verkoper</h2>
        <p>
          Een koper koopt de eigenaar niet, maar diens keuzes bepalen welke koper past, hoeveel tijd er is en hoe de deal eruitziet. Daarom
          tellen deze vragen niet mee in de score, maar komen ze in een traject als eerste aan bod.
        </p>
        <table className="ur-tabel">
          <thead><tr><th>Vraag</th><th>Uw antwoord</th></tr></thead>
          <tbody>{eigenaarVragen.map((v) => <tr key={v.id}><td>{v.vraag}</td><td>{antwoorden[v.id]}</td></tr>)}</tbody>
        </table>
        {koper && (
          <div className="ur-kader">
            <b>Welke koper past: {koper.titel}.</b>
            <p>{koper.tekst}</p>
          </div>
        )}
        {antwoorden["E.5"] === "Nee" && (
          <div className="ur-kader rood">
            <b>Er is geen noodplan.</b>
            <p>
              Als u morgen uitvalt, kan niemand het bedrijf rechtsgeldig vertegenwoordigen, en dwingt de situatie tot een verkoop in nood: aan een
              koper die weet dat hij kan wachten. Volmachten, mandaten en afspraken met de aandeelhouders zijn snel geregeld en beschermen de waarde
              die u heeft opgebouwd.
            </p>
          </div>
        )}
        <h3>Wat de volledige eigenaarscheck nog bespreekt</h3>
        <ul>
          <li>Moet het een volledige verkoop zijn, of past een gedeeltelijke verkoop, familiale opvolging, een MBO of herinvestering beter?</li>
          <li>Wat moet de verkoop netto opleveren, en wat doet u daarna met het vermogen?</li>
          <li>Is er iets in uw verleden of omgeving dat een koper moet weten?</li>
          <li>Bent u klaar om los te laten?</li>
        </ul>
      </section>

      {/* ZELFSCAN VS VALIDATIE */}
      <section className="ur-pagina">
        <Kop titel="Van zelfscan naar zekerheid" />
        <div className="ur-label">7 · Van zelfscan naar zekerheid</div>
        <h2>Een zelfscan is een begin, geen diagnose</h2>
        <p>
          Deze scan stelde 24 van de 107 vragen die een koper stelt, en steunt op uw eigen inschatting. Eigenaars kijken naar hun bedrijf zoals
          ze het kennen: wat in hun hoofd zit, bestaat voor hen. Een koper ziet alleen wat op papier staat. Daarom ligt een zelfscan bijna
          altijd hoger dan een validatie met documenten.
        </p>
        <div className="ur-kader">
          <b>Een voorbeeld uit het boek (fictief).</b>
          <p>
            Geert, eigenaar van een metaalbedrijf met 45 medewerkers, scoorde zichzelf op 66%. Na validatie met documenten bleef daar 36% van over,
            met drie open knock-outs. Twaalf maanden later stond hij op 84%. De ondernemingswaarde in zijn dashboard steeg van €2,1 miljoen naar
            €2,9 miljoen, en hij verkocht zijn bedrijf aan een Nederlandse groep.
          </p>
        </div>
        <h3>Wat de validatiescan toevoegt</h3>
        <table className="ur-tabel">
          <thead><tr><th></th><th>Self Value Scan</th><th>Validatiescan</th></tr></thead>
          <tbody>
            <tr><td>Werkpunten</td><td>24 vragen</td><td>Alle 107 werkpunten, plus {aantalAnder} die hier niet gevraagd werden</td></tr>
            <tr><td>Basis</td><td>Uw inschatting</td><td>Jaarrekeningen, rapportering, contracten, vergunningen en een gesprek van twee uur</td></tr>
            <tr><td>Knock-outs</td><td>Aangegeven door u</td><td>Gecontroleerd met documenten</td></tr>
            <tr><td>Kopertype</td><td>Eerste indicatie</td><td>Kopertype en weging per domein</td></tr>
            <tr><td>Kernassets</td><td>Niet gemeten</td><td>De twee of drie punten waarin uw bedrijf uitblinkt, en die een koper wil hebben</td></tr>
            <tr><td>Resultaat</td><td>Dit rapport</td><td>Gevalideerde score, inschatting van het werk en een werkboek op maat</td></tr>
          </tbody>
        </table>
      </section>

      <OpleverenPagina nr={8} />

      {/* TRAJECT */}
      <section className="ur-pagina">
        <Kop titel="Hoe verder" />
        <div className="ur-label">9 · Hoe verder</div>
        <h2>Van inzicht naar waarde</h2>
        <p>
          U heeft nu een eerste beeld van waar uw bedrijf waarde laat liggen. De volgende stap is zekerheid: wat is er echt aan de hand, hoeveel
          werk is het, en wat levert het op?
        </p>
        <div className="ur-stappen">
          <div>
            <span>Stap 1</span>
            <h3>Validatiescan</h3>
            <p className="ur-prijs">{PRIJS_SCAN}</p>
            <p>
              We toetsen uw bedrijf met documenten op alle 107 werkpunten. U krijgt een gevalideerde score, de knock-outs, het kopertype dat past,
              een inschatting van het werk, en een persoonlijk werkboek met de werkpunten in de juiste volgorde.
            </p>
          </div>
          <div>
            <span>Stap 2</span>
            <h3>Master Value</h3>
            <p className="ur-prijs">vanaf €1.500 per maand</p>
            <p>
              Een traject van één tot twee jaar waarin we de werkpunten samen met u en uw team uitvoeren. Eén vast aanspreekpunt, met achter
              zich advocaten, fiscalisten, vermogensspecialisten en revisoren. Elk kwartaal meten we opnieuw.
            </p>
          </div>
        </div>
        <table className="ur-tabel">
          <thead><tr><th>Formule</th><th>Per maand</th><th>Domeinen in traject</th><th>Past bij</th></tr></thead>
          <tbody>{FORMULES.map((f) => <tr key={f.naam}><td>{f.naam}</td><td>{f.prijs}</td><td>{f.domeinen} domeinen tegelijk</td><td>{f.voor}</td></tr>)}</tbody>
        </table>
        <p className="ur-klein">
          Welke formule past en met welke domeinen we starten, volgt uit de validatiescan. Is een domein op orde, dan schuift het volgende door. Master Value is niet alleen voor wie wil verkopen. Het is voor elke eigenaar die wil
          weten wat zijn bedrijf waard is, en die waarde wil laten groeien: voor een verkoop, een opvolging, een financiering, of gewoon voor zichzelf.
        </p>
        <div className="ur-cta">
          <h3>Plan een gesprek</h3>
          <p>
            In een kort, vrijblijvend gesprek overlopen we uw resultaten en bekijken we hoeveel waarde er in uw bedrijf te winnen valt, en of een
            validatiescan de juiste volgende stap is.
          </p>
        </div>
        <p className="ur-disclaimer">
          Dit rapport is een indicatie op basis van uw eigen antwoorden. Het is geen waardering en geen juridisch, fiscaal of financieel advies.
          De teksten zijn gebaseerd op The Sellable Company.
        </p>
      </section>
    </div>
  );
}
