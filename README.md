# Master Value · Self Value Scan

Gratis online selfscan op basis van *The Sellable Company*: 4 profielvragen, 24 domeinvragen (twee per domein, 0/1/2 punten), 8 knock-outs (KO5 en KO6 alleen bij productie en handel) en 3 vragen uit de eigenaarscheck. Het rapport toont score per pijler en domein, de vloer, knock-outs, drie prioriteiten, signalen uit de eigenaarscheck en de werkpunten per domein. Geen waarde in euro.

## Lokaal draaien
```
npm install
npm run dev
```

## Op Vercel
1. Importeer deze repository in Vercel (framework: Next.js, geen extra instellingen).
2. Zet de omgevingsvariabelen uit `.env.example` onder Settings → Environment Variables.
   Zonder `BREVO_API_KEY` werkt de scan volledig, maar worden inzendingen alleen gelogd.
3. Koppel een domein, bijvoorbeeld `scan.mastervalue.be`.

## Brevo
- `BREVO_LIST_ID`: lijst waarin elke deelnemer komt.
- `BREVO_NEWSLETTER_LIST_ID`: lijst voor wie het vinkje voor inzichten aanzet.
- `NOTIFY_EMAIL`: ontvangt per inzending een mail met score, knock-outs en alle antwoorden.
- `SENDER_EMAIL`: een afzender die in Brevo geverifieerd is.
- Maak in Brevo de contactattributen `SELFSCAN_SCORE` (getal), `SELFSCAN_NIVEAU` (tekst) en `SELFSCAN_DATUM` (datum) aan.

## Inhoud aanpassen
- Domeinvragen: `src/data/domeinen.json` (gegenereerd uit de werkpuntendatabase).
- Profiel, knock-outs, eigenaarscheck en niveaus: `src/data/vragen.js`.
- Scoring en prioriteiten: `src/lib/scoring.js`.
- Rapportteksten: `app/Rapport.js`.

## Volledige scan (107 werkpunten)
- `/beheer`: beheerscherm, beveiligd met `ADMIN_PASSWORD`. Maak per klant een persoonlijke link, volg de voortgang, valideer per werkpunt, kies het kopertype en geef het gevalideerde rapport vrij.
- `/volledig/<code>`: de scan voor de klant. Antwoorden worden automatisch bewaard; de klant kan stoppen en later verder doen.
- `/volledig/<code>/rapport`: het volledige rapport (zelfscan, of gevalideerd zodra vrijgegeven), printklaar als PDF.

### Database koppelen (verplicht voor de volledige scan)
1. Vercel → project → Storage (of Marketplace) → **Upstash for Redis** → Create → koppelen aan dit project.
2. Vercel zet daarbij zelf `KV_REST_API_URL` en `KV_REST_API_TOKEN`.
3. Voeg `ADMIN_PASSWORD` toe onder Settings → Environment Variables.
4. Redeploy.

Zonder database werkt de volledige scan alleen tijdelijk (testmodus); het beheerscherm toont dan een waarschuwing.

### Startpagina van de site met de volledige scan
Zet in dat Vercel-project `STARTPAGINA=beheer`. De startpagina gaat dan naar `/beheer` in plaats van naar de kleine scan.
