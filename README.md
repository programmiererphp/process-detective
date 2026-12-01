# Process Detective

**Geschäftsprozesse anhand von Ereignisdaten verstehen.** Eigene Software-Arbeitsprobe von Oleg Khutoryansky, Göttingen.

[Öffentliche Live-Demo](https://process-detective.ai.studio/) · [GitHub-Profil](https://github.com/programmiererphp)

## Betriebliches Problem und Nutzen
Bestellungen durchlaufen Rückfragen, Prüfungen und Freigaben. Process Detective macht aus CSV-Ereignisdaten nachvollziehbare Prozesskennzahlen und zeigt Varianten, Nacharbeit und lange Intervalle. Die statistischen Werte entstehen deterministisch im Code; Gemini ergänzt eine optionale Interpretation.

## Funktionen
- Sofort nutzbare synthetischeBestellabwicklung:25Fälle,194Events.
- CSV-Import,Spaltenzuordnung,strengeISO-Zeitstempel;2MB/10.000Zeilen.
- SVG-Prozessgraph,Mittelwert/Median,Varianten,Fallübersicht,Nacharbeit und Intervallanalyse.
- Kostenlose lokaleDiagnose; freiwilliger echter serverseitigerGemini-Bericht mitvalidierterJSON-Antwort.
- HTML-Bericht,JSON-Daten,bereinigteCSV-Fallmetriken.
- DeutscheOberfläche sowie zentraleenglische/russischeÜbersetzungen.

## Technologie
React,TypeScript,Vite,TailwindCSS,Express; nativeGeminiREST-API mit gemini-3.5-flash-lite. ModuleundVerträge in SPEC.md.

## Lokal starten
Node.js20+ und npm benötigt.

```sh
npm install
npm run dev
```

Für Live-KI eine lokale .env mit GEMINI_API_KEY aus eigenerProviderkonfiguration anlegen; niemals committen. OhneKey funktioniert die lokaleAnalyse. WeitereBefehle stehen in package.json.

## Sicherheit und Kosten
Keys bleiben aufdemServer. NurKennzahlen undAktivitätsnamen werden nachOpt-in anGeminiübermittelt, keineFall-IDs odervollenCSV-Zeilen. VertraulicheBezeichnungenvorherprüfen.
AufruflimitUSD0.01;Sitzung5Aufrufe/USD0.05;KI-Funktion20Aufrufe/USD0.05 proServerinstanz. Tokenreservierung erfolgt vorGenerierung. DieSpeicherlimits überlebenkeinenNeustart und geltennichtübermehrereInstanzen; einProviderkontingentbleibt nötig. AngezeigteTokenpreise sindSchätzungen. KeineZusicherung eineskontoweitenhartenGeldlimits.

## Tatsächliche Tests (01.12.2026)
- **PASS** ÖffentlicheDemo lädt;QA2Fälle/7Events liefert8hMittelwert undMedian,50%Nacharbeit.
- **PASS** EchterGemini-Aufruf inderveröffentlichtenDemo: korrekteKennzahlen,2Varianten,methodischeGrenzen;angezeigterTokenpreisUSD0.000781.
- **PASS** JSON-,HTML- undCSV-Dateien imBrowser heruntergeladen;Inhaltsprüfung folgt.
- **PASS** Ursprüngliche10deterministischeUnitTests inAIStudio(vorletztemmanuellenModellwechsel).
- **NOT TESTED** ErneuterunabhängigerBuild,Smartphone,anonymeSitzung undvollständigeUploadfehler-Matrix.

## Bekannte Einschränkungen
EventintervallebeweisenkeineWartezeiten;keineKausalitätsanalyse. KleineDatenbestände erlaubenkeinebelastbarenUnternehmensurteile. Demo mit synthetischenDaten,keineKundenaufträge oderERP-Anbindung. KeinproduktiverDatenschutz-/Mandantenbetrieb. ScreenshotswerdennachAbschlussderDesktop-/Mobilprüfungergänzt.
