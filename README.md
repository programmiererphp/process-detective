# Process Detective

Geschäftsprozesse anhand von Ereignisdaten verstehen. Eigene Software-Arbeitsprobe von Oleg Khutoryansky aus Göttingen.

[Live-Demo](https://process-detective.ai.studio/) · [GitHub-Profil](https://github.com/programmiererphp)

## Betriebliches Problem und Nutzen

Bestellungen durchlaufen Rückfragen, Prüfungen und Freigaben. Process Detective macht aus CSV-Ereignisdaten nachvollziehbare Prozesskennzahlen und zeigt Varianten, Nacharbeit und lange Intervalle. Die statistischen Werte entstehen deterministisch im Code; Gemini ergänzt eine optionale Interpretation.

## Funktionen

- Sofort nutzbare synthetische Bestellabwicklung mit 25 Fällen und 194 Ereignissen.
- CSV-Import mit Spaltenzuordnung und ISO-Zeitstempeln; maximal 2 MB und 10.000 Zeilen.
- SVG-Prozessgraph, Mittelwert und Median, Varianten, Fallübersicht, Nacharbeit und Intervallanalyse.
- Kostenlose lokale Diagnose und optionaler echter Gemini-Bericht mit validierter JSON-Antwort.
- HTML-Bericht, JSON-Daten und bereinigte CSV-Fallmetriken zum Herunterladen.
- Deutsche Oberfläche mit zentralen englischen und russischen Übersetzungen.

## Technologie und Installation

React, TypeScript, Vite, Tailwind CSS und Express. Serverseitige Gemini REST API mit `gemini-3.5-flash-lite`. Module und Verträge stehen in [SPEC.md](SPEC.md).

Node.js 24+ und npm werden empfohlen.

```sh
npm install
npm run dev
npm test
npm run lint
npm run build
npm start
```

Für Live-KI eine lokale `.env` mit `GEMINI_API_KEY` aus eigener Providerkonfiguration anlegen; niemals committen. Ohne Schlüssel funktioniert die lokale Analyse. Der Entwicklungsserver läuft auf Port 3000. Für Produktion zuerst bauen und dann den Express-Server starten.

## Sicherheit und Kosten

Schlüssel bleiben auf dem Server. Nach Aktivierung werden nur Kennzahlen und Aktivitätsnamen an Gemini übertragen, keine Fall-IDs oder vollständigen CSV-Zeilen. Vertrauliche Bezeichnungen vorher prüfen.

Grenzen: USD 0,01 pro Aufruf; fünf Aufrufe und USD 0,05 pro Sitzung; 20 Aufrufe und USD 0,05 pro KI-Funktion und Serverinstanz. Die Tokenreserve wird vor der Generierung gebucht und bei Fehlern beibehalten. Diese Speicherlimits überleben keinen Neustart und gelten nicht über mehrere Instanzen hinweg. Für einen produktiven Einsatz sind zusätzliche Providerkontingente nötig. Angezeigte Tokenpreise sind Schätzungen, keine Rechnungen.

## Tatsächlich geprüfter Stand am 1. Dezember 2026

- **PASS:** Öffentliche Demo lädt. Der Benchmark mit zwei Fällen und sieben Ereignissen liefert acht Stunden Mittelwert und Median sowie 50 Prozent Nacharbeit.
- **PASS:** Echter Gemini-Aufruf in der veröffentlichten Demo; korrekte Kennzahlen und methodische Grenzen. Angezeigter Tokenpreis beim Test: USD 0,000781.
- **PASS:** JSON-, HTML- und CSV-Dateien im Browser heruntergeladen. Die JSON-Kennzahlen und CSV-Fallzeiten entsprechen dem Benchmark.
- **PASS:** Analyse und Fallübersicht in der mobilen AI-Studio-Vorschau bedienbar; breite Tabellen werden horizontal gescrollt.
- **PASS:** Die ursprünglichen zehn deterministischen Tests liefen in AI Studio vor dem letzten manuellen Modellwechsel.
- **NOT TESTED:** Vollständiger erneuter Build nach diesem Modellwechsel, separate anonyme Browsersitzung, physisches Smartphone und vollständige Matrix für eigene Uploads und Fehlerfälle.

## Screenshots

Die folgenden Abbildungen zeigen ausschließlich synthetische Testdaten.

![Öffentliche Prozessanalyse mit synthetischen Bestelldaten](docs/process-detective-public.jpg)

Abbildungs-ID: PD-DESKTOP-v1

## Bekannte Einschränkungen

Eventintervalle beweisen keine Wartezeiten; es gibt keine Kausalitätsanalyse. Kleine Datenbestände erlauben keine belastbaren Unternehmensurteile. Die App demonstriert eigene Entwicklung, keine Kundenaufträge oder ERP-Anbindung. Mandantenbetrieb und ein instanzübergreifender Budgetzähler sind nicht implementiert.
