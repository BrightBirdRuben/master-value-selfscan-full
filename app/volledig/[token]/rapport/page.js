"use client";

import "../../../rapport.css";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import VolledigRapport from "../../../VolledigRapport";

export default function VolledigRapportPagina() {
  const { token } = useParams();
  const [staat, setStaat] = useState({ laden: true });

  useEffect(() => {
    (async () => {
      const gevraagd = new URLSearchParams(location.search).get("bron");
      let scan = null;
      let beheer = false;
      if (gevraagd) {
        // Beheerder: volledige gegevens, inclusief validatie
        const r = await fetch(`/api/beheer/scans/${token}`, { cache: "no-store" });
        if (r.ok) { scan = await r.json(); beheer = true; }
      }
      if (!scan) {
        const r = await fetch(`/api/scan/${token}`, { cache: "no-store" });
        if (!r.ok) return setStaat({ fout: true });
        scan = await r.json();
      }
      const bron = beheer ? (gevraagd === "gevalideerd" ? "gevalideerd" : "zelf") : scan.rapportVrijgegeven ? "gevalideerd" : "zelf";
      setStaat({ scan, bron });
      document.title = `Volledige scan · ${scan.bedrijf} · Master Value`;
    })();
  }, [token]);

  useEffect(() => {
    if (!staat.scan) return;
    if (new URLSearchParams(location.search).get("pdf") === "1") {
      const t = setTimeout(() => window.print(), 1200);
      return () => clearTimeout(t);
    }
  }, [staat]);

  if (staat.laden) return null;
  if (staat.fout) {
    return <main><h2>Dit rapport kunnen we niet openen</h2><p>De link is niet geldig. Neem contact op met uw adviseur.</p></main>;
  }

  return (
    <>
      <div className="ur-balkbovenaan geen-print">
        <div>
          <b>{staat.bron === "gevalideerd" ? "Gevalideerd rapport" : "Rapport van de zelfscan"} · {staat.scan.bedrijf}</b>
          <span>Kies bij het afdrukken voor “Opslaan als PDF”.</span>
        </div>
        <button className="knop goud" onClick={() => window.print()}>Download als PDF</button>
      </div>
      <main style={{ maxWidth: 900 }}>
        <VolledigRapport scan={staat.scan} bron={staat.bron} datum={new Date().toLocaleDateString("nl-BE", { day: "numeric", month: "long", year: "numeric" })} />
      </main>
    </>
  );
}
