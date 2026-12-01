# Process Detective – SPEC v1.2

Eigene Arbeitsprobe von Oleg Khutoryansky, Göttingen.

## Ziel
CSV-Ereignisdaten rechnerisch auswerten: Vorgänge, Durchlaufzeiten, Varianten, wiederholte Schritte und verstrichene Intervalle. Gemini interpretiert die berechneten Aggregate optional.

## Implementierung
React/TypeScript, Vite/Tailwind, Express; native serverseitige Gemini REST API. Module: csvParser, processMining, ruleDiagnostics, exportGenerator, Datenfixtures, zentrale DE/EN/RU-Übersetzungen, UI-Komponenten, API und BudgetLedger.
CSV bis2MB/10.000Zeilen, Case-ID/Aktivität/ISO-Zeitstempel/optionaleAbteilung zuordenbar. Mittelwert und Median aus Code; DFG-SVG, Varianten, Fälle, lokale Diagnose. HTML-/JSON-/CSV-Export. CSV-Formeln und HTML-Ausgabe bereinigen.

## KI und Kosten
Modell gemini-3.5-flash-lite, max1200Ausgabetokens, thinkingLevel MINIMAL. Vorab countTokens; konservative Reserve mit1024zusätzlichenEingabetokens, USD0.30/M input und USD2.50/M output. MaxUSD0.01/Aufruf,5Aufrufe und USD0.05/Sitzung,20Aufrufe und USD0.05/Funktion/Serverinstanz. HttpOnly opaque Sitzungscookies; keine clientgewähltenBudgetIDs. Reserve vor Generierung, auch bei Fehlern verbraucht. Aufrufzeitlimits10s/20s; keine automatischenWiederholungen. JSON-Schema und manuelle Antwortvalidierung. API-Key ausschließlich serverseitigeUmgebungsvariable; keine Geheimnisse inBundle/Log/Export.
Limits im Arbeitsspeicher sind keine kontoweiten Geldlimits: Neustarts/mehrereInstanzen benötigen zusätzlicheProviderkontingente. Tokenpreis ist eine Schätzung, keine Rechnung. Aktivitätenbezeichnungen können vertraulich sein; nur synthetischeDaten für öffentlicheDemo.

## Deliveries und Tests
1. CSV/Mining: QA2Fälle7Events,6h/10h=>Mean8h,Median8h,1Nacharbeitsfall.
2. Diagnose/Export: SVG,Varianten,Intervalle und lokaleRegeln; JSON/HTML/CSV tatsächlich herunterladen.
3. Gemini: echterOpt-in-Aufruf,berechneteZahlen unverändert,methodischeGrenzen genannt; keinFall-ID-Upload.
4. Deployment: öffentlicheDemo öffnen und Abläufe erneut testen; anonymeSitzung und Smartphone separatprüfen.

## Methodische Grenzen
Ohne Start-/Ende-Lebenszyklus sind Intervalle keine nachgewiesenenWartezeiten. Keine Kausalitätsbeweise oder produktiveERP-Integration. NurvollständigbeobachteteVorgänge können belastbarverglichenwerden.

## Verifizierter Stand01.12.2026
ÖffentlicheDemo https://process-detective.ai.studio/ . BrowserPASS: QABenchmark, echterGemini-Bericht, JSON/HTML/CSV-Downloads. Ursprüngliche10UnitTests inAIStudio bestanden; aktuellkeine erneuteunabhängigeBuildprüfung. Smartphone, anonymerBrowser und eigeneUploadfehlerfälle nochNOT TESTED.
