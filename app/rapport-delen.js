export const NIVEAU_KLASSE = { Kwetsbaar: "n0", Informeel: "n1", Gestructureerd: "n2", Overdraagbaar: "n3", Koperklaar: "n4" };

export function Tag({ naam }) {
  return <span className={`ur-tag ${NIVEAU_KLASSE[naam]}`}>{naam}</span>;
}

export function Balk({ pct }) {
  return (
    <div className="ur-balk">
      <div className={`ur-balk-vul${pct < 50 ? " laag" : ""}`} style={{ width: `${Math.max(pct, 2)}%` }} />
      <div className="ur-balk-grens" />
    </div>
  );
}

export function Kop({ titel }) {
  return (
    <div className="ur-paginakop">
      <span>Master <b>Value</b></span>
      <span>{titel}</span>
    </div>
  );
}

export function WaardePagina({ nr }) {
  return (
    <>
      <section className="ur-pagina">
        <Kop titel="Uw grootste vermogen" />
        <div className="ur-label">{nr} · Uw grootste vermogen</div>
        <h2>Uw bedrijf is meer dan uw loon en uw winstuitkering</h2>
        <p>
          De meeste eigenaars kijken elk jaar naar twee getallen: wat ze zichzelf uitkeren als loon, en wat er als winst overblijft. Vaak is dat
          loon bescheiden, omdat het geld in het bedrijf blijft. Maar er is een derde getal dat bijna niemand opvolgt, en dat meestal het grootste
          is: de waarde van het bedrijf zelf.
        </p>
        <p>
          Die waarde bestaat, ook als u niet wilt verkopen. Ze is het vermogen dat u met jaren werk heeft opgebouwd. Alleen: ze telt pas als een
          ander ze ook ziet. Dat is niet alleen een koper, maar evengoed uw bank. Hangt het bedrijf aan u, zijn de cijfers niet te controleren, of
          liggen er juridische verrassingen, dan rekent een koper dat in mindering: in een lager veelvoud, een earn-out, een vendor loan of zware
          garanties. Een bank doet hetzelfde: ze leent minder, vraagt meer eigen inbreng en persoonlijke borgen, of zegt nee.
        </p>
        <div className="ur-drie">
          <div><span>Wat u ziet</span><b>Uw loon</b><p>Elke maand, en vaak lager dan wat uw functie elders zou opleveren.</p></div>
          <div><span>Wat u ziet</span><b>Uw winstuitkering</b><p>Elk jaar, afhankelijk van de resultaten en de fiscale keuzes.</p></div>
          <div className="goud"><span>Wat u niet ziet</span><b>De waarde van uw bedrijf</b><p>Bij een verkoop of opvolging, maar ook telkens wanneer u een bank om financiering vraagt.</p></div>
        </div>

        <h3>Wie vandaag verkoopt of financiert, laat vaak geld liggen</h3>
        <p>
          Een koper betaalt voor zekerheid, en een bank leent op zekerheid. Een rekenvoorbeeld: bij een genormaliseerde EBITDA van €600.000 kost één
          punt veelvoud minder €600.000. En als een bank één keer EBITDA minder wil financieren, moet dat bedrag ergens anders vandaan komen: uit uw
          eigen middelen, of uit een deel van de prijs dat u pas later ontvangt.
        </p>
        <p>
          Dit rapport toont waar een koper, en dus ook een bank, vandaag risico zou zien in uw bedrijf. Elk van die punten kan worden weggewerkt,
          maar dat vraagt tijd: meestal één tot twee jaar. Wie daar op tijd aan begint, verkoopt en financiert vanuit sterkte. Wie wacht tot het moet,
          staat tegenover een koper of een bank die weet dat hij kan wachten.
        </p>
        <p className="ur-klein">Het rekenvoorbeeld is illustratief. Deze scan geeft bewust geen waarde in euro voor uw bedrijf: dat vraagt cijfers en documenten.</p>
      </section>

    </>
  );
}

export function FinancierbaarheidPagina({ nr }) {
  return (
    <>
      <section className="ur-pagina">
        <Kop titel="Financierbaarheid" />
        <div className="ur-label">{nr} · Financierbaarheid: de waarde die u nu al nodig heeft</div>
        <h2>Verkoopbaar is financierbaar</h2>
        <p>
          Ook wie niet wil verkopen, heeft vroeg of laat extra geld nodig: voor een nieuwe machine of een uitbreiding, voor de overname van een
          concurrent, om een mede-aandeelhouder uit te kopen, of om een moeilijk jaar te overbruggen. Op dat moment kijkt uw bank met dezelfde ogen
          als een koper. Een bedrijf dat verkoopbaar is, is financierbaar. En een bedrijf dat niet financierbaar is, is moeilijk verkoopbaar: de meeste
          kopers betalen met geld van de bank. Wat de bank niet wil financieren, moet u als verkoper zelf laten staan, als vendor loan of earn-out.
        </p>
        <table className="ur-tabel">
          <thead><tr><th>Wat een koper vraagt</th><th>Wat uw bank vraagt</th></tr></thead>
          <tbody>
            <tr><td>Werkt het bedrijf zonder de eigenaar?</td><td>Wie leidt het bedrijf als de bestuurder uitvalt?</td></tr>
            <tr><td>Kan ik de cijfers geloven?</td><td>Zijn de kasstromen voorspelbaar, en sluiten de cijfers aan?</td></tr>
            <tr><td>Welke verrassingen liggen er nog?</td><td>Welke risico's zitten er op de balans en in de contracten?</td></tr>
            <tr><td>Hoeveel wil ik ervoor betalen?</td><td>Hoeveel kan het bedrijf lenen en terugbetalen?</td></tr>
          </tbody>
        </table>
        <h3>Waar een bank naar kijkt</h3>
        <ul>
          <li><b>Schuldgraad:</b> de netto financiële schuld tegenover de EBITDA, en hoeveel extra schuld het bedrijf nog kan dragen.</li>
          <li><b>Terugbetaling:</b> of de vrije kasstroom de aflossingen en intresten ruim dekt, ook in een minder goed jaar.</li>
          <li><b>Solvabiliteit en liquiditeit:</b> hoeveel eigen vermogen er in het bedrijf zit, en hoeveel buffer er is als het tegenzit.</li>
          <li><b>Kwaliteit van de cijfers:</b> een tijdige, betrouwbare rapportering die aansluit bij de jaarrekening.</li>
          <li><b>Sleutelpersoon:</b> wat er gebeurt als de bestuurder uitvalt, en of daar een plan voor is.</li>
        </ul>
        <p className="ur-kernzin">Het werk om een bedrijf verkoopbaar te maken, is hetzelfde werk dat het financierbaar maakt. U doet het één keer, en het loont twee keer.</p>

      </section>


    </>
  );
}

export function HoeKoperKijktPagina({ nr }) {
  return (
    <>
      <section className="ur-pagina">
        <Kop titel="Hoe een koper kijkt" />
        <div className="ur-label">{nr} · Hoe een koper kijkt</div>
        <h2>Wat uw bedrijf groot maakte, maakt het moeilijk verkoopbaar</h2>
        <p>
          De meeste eigenaarsbedrijven zijn gebouwd rond hun eigenaar: zijn klanten, zijn kennis, zijn beslissingen. Dat is geen fout, het is
          het gevolg van succes. Maar een koper betaalt niet voor wat de eigenaar kan. Hij betaalt voor wat het bedrijf zonder de eigenaar
          blijft doen, en voor hoe zeker hij daarvan kan zijn.
        </p>
        <p>
          Elk risico dat een koper ziet, kost u geld: in een lager veelvoud, een earn-out, een vendor loan, een langere overgangsperiode
          of zwaardere garanties. Het verschil tussen wat uw bedrijf waard kan zijn en wat een koper vandaag biedt, is daarom geen
          waardekloof maar een risicokloof. En risico kunt u wegwerken.
        </p>
        <h3>Vier vragen, twaalf domeinen</h3>
        <table className="ur-tabel">
          <thead><tr><th>Pijler</th><th>De vraag van de koper</th><th>Domeinen</th></tr></thead>
          <tbody>
            <tr><td>Aantrekkelijk</td><td>Waarom zou ik dit bedrijf willen?</td><td>1 Markt · 2 Vakkennis · 3 Klanten</td></tr>
            <tr><td>Overdraagbaar</td><td>Werkt het zonder de verkoper?</td><td>4 Eigenaar · 5 Organisatie · 6 Operations · 7 Systemen</td></tr>
            <tr><td>Voorspelbaar</td><td>Kan ik de cijfers geloven en financieren?</td><td>8 Winstkwaliteit · 9 Balans en cash · 10 Activa</td></tr>
            <tr><td>Controleerbaar</td><td>Welke verrassingen liggen er nog?</td><td>11 Juridisch en fiscaal · 12 Structuur en transactie</td></tr>
          </tbody>
        </table>
        <h3>Wanneer is iets een asset?</h3>
        <table className="ur-tabel">
          <thead><tr><th>Punten</th><th>Betekenis</th><th>Toets</th></tr></thead>
          <tbody>
            <tr><td>0</td><td>Afwezig of informeel</td><td>Bestaat niet, of alleen in het hoofd van de eigenaar</td></tr>
            <tr><td>1</td><td>Aanwezig, niet bewezen</td><td>Bestaat, maar een koper kan het niet zelf controleren</td></tr>
            <tr><td>2</td><td>Asset</td><td>Vastgelegd, werkt zonder de eigenaar, verandert niet bij een verkoop, en het bewijsstuk kan in de dataroom</td></tr>
          </tbody>
        </table>
        <p className="ur-klein">
          Een bedrijf is pas verkoopklaar als geen enkel domein onder 50% zit en er geen knock-out openstaat. Een hoog gemiddelde mag een
          dealbreaker niet verbergen.
        </p>
      </section>

    </>
  );
}

export function OpleverenPagina({ nr }) {
  return (
    <>
      <section className="ur-pagina">
        <Kop titel="Wat waarde opbouwen oplevert" />
        <div className="ur-label">{nr} · Wat waarde opbouwen oplevert</div>
        <h2>Een investering in uw grootste vermogen</h2>
        <p>
          U investeert in machines, mensen en software, omdat ze iets opleveren. Een investering in de waarde van uw bedrijf werkt op dezelfde
          manier, maar het rendement komt op drie plaatsen tegelijk.
        </p>
        <table className="ur-tabel">
          <thead><tr><th>Hefboom</th><th>Wat er verandert</th><th>Waar het in de werkpunten zit</th></tr></thead>
          <tbody>
            <tr><td>Hogere winst</td><td>Betere marges, prijzen die u kunt doorrekenen, minder verspilling, meer terugkerende omzet</td><td>Domeinen 1, 3, 6 en 8</td></tr>
            <tr><td>Hoger veelvoud</td><td>Minder risico voor een koper: een bedrijf dat zonder u draait, met controleerbare cijfers en zonder verrassingen</td><td>Domeinen 4, 5, 7, 11 en 12</td></tr>
            <tr><td>Meer cash, minder schuld</td><td>Minder werkkapitaal, een propere balans en een bedrijf dat een bank wil financieren</td><td>Domeinen 9 en 10</td></tr>
          </tbody>
        </table>
        <div className="ur-kader">
          <b>Een rekenvoorbeeld.</b>
          <p>
            Een traject van twaalf maanden in Master Value kost tussen €18.000 en €45.000, afhankelijk van de formule. Bij een genormaliseerde
            EBITDA van €600.000 levert een half punt hoger veelvoud €300.000 meer op, nog los van de hogere winst en het geld dat niet langer in
            een earn-out of vendor loan blijft staan. Het voorbeeld is illustratief; het werkelijke effect hangt af van uw bedrijf en uw markt.
          </p>
        </div>
        <h3>Ook als u (nog) niet verkoopt</h3>
        <ul>
          <li>
            <b>Uw bedrijf wordt financierbaar.</b> Een investering, een uitbreiding, een overname of een moeilijk jaar financiert u met de bank,
            met minder eigen inbreng en minder persoonlijke borgen.
          </li>
          <li>U kunt meer uitkeren, omdat de winst voorspelbaar is en de cash niet vastzit in voorraad en klanten.</li>
          <li>U kunt afwezig zijn zonder dat het bedrijf stilvalt, en bij een ongeval of ziekte is uw gezin beschermd.</li>
          <li>Een opvolger, uit de familie of uit het team, neemt een bedrijf over dat hij kan leiden en financieren.</li>
          <li>U weet elk kwartaal wat uw bedrijf waard is, zoals een investeringsfonds dat weet van zijn participaties.</li>
        </ul>
      </section>

    </>
  );
}

