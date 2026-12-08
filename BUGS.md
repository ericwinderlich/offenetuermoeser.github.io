# Wünsche und Fehler

Ein Block = eine Sitzung. Neue Wünsche unten als neuer Block anhängen. Erledigtes abhaken, nicht löschen.
Schwere: **kritisch** (Datenverlust, App unbenutzbar), **wichtig** (stört im Alltag), **klein** (Aussehen, Text).

## Block A: Konzept und Gestaltung

- [x] A1 Grundentscheidungen geklärt (du, freie Reihenfolge, QR plus Aufgabe vor Ort, keine Daten raus, Inhalte in Datei)
- [x] A2 Drei Gestaltungsentwürfe als klickbare Skizzen (`entwuerfe/`)
- [x] A3 Eric wählt Entwurf: A Stempelpass
- [ ] A4 Von Eric: Datum, Stationsliste (Raum und was dort passiert), Gebäudeplan (Foto vom Fluchtwegeplan reicht)

## Block B: App bauen (nach Wahl des Entwurfs)

- [x] B1 Grundgerüst aus Vorlage, PWA mit Offline-Cache (offline getestet: Server aus, App und Stations-Link öffnen sich)
- [x] B2 QR-Scanner in der App (Kamera, lokale Bibliothek) und Stations-Links für die normale Handykamera, dazu Code eintippen
- [x] B3 Aufgabentypen: Auswahlfrage, Lösungswort, Foto
- [x] B4 Abschluss-Bildschirm für den Infostand
- [x] B5 Druckseite für die QR-Plakate der Stationen und den Start-Code am Eingang (alle Codes mit jsQR gegengelesen)
- [x] B6 Papierversion für Besucher ohne Handy

## Block C: Echte Inhalte und Test auf echten Geräten

- [ ] C1 (wichtig) Echte Stationsliste, Räume und Aufgaben in `stationen.js`, neue `id` (z. B. `tdot-2027`)
- [ ] C2 (wichtig) Kamera-Scanner auf echtem iPhone und Android testen. Geht nur über HTTPS, also erst nach dem Hochladen (GitHub Pages) oder mit lokalem HTTPS
- [x] C3a Online gestellt (GitHub Pages), Probestation Lehrerzimmer für die Dienstberatung
- [ ] C3b (wichtig) Plakate erst drucken, wenn die echten Stationen drin sind und die Adresse feststeht (Repo-Name entscheidet über die Adresse)
- [ ] C4 (klein) Idee: Stempel beim „Foto behalten“ ins Foto einbrennen, als Andenken
- [ ] C5 (klein) Idee: Gebäudeplan aus Entwurf C als zweite Ansicht „Wo ist was?“

## Block D: Stationen von den Lehrkräften

- [x] D1 Einreich-Seite mit Vorschau, Hinweisen und Mail-Knopf (`einreichen.html`)
- [x] D2 Einlese-Programm für eingegangene Mails (`scripts/einlesen.js`)
- [ ] D3 (wichtig) Nachricht an das Kollegium mit Link und Abgabetermin (Termin fehlt noch)
- [ ] D4 (wichtig) Eingegangene Stationen einlesen (bisher: Kinderschminken, Französisch, Musik angepasst), prüfen (doppelte Räume, Aufgaben), Probestation entfernen, neue `id`
- [x] D5 Kinderschminken: Emojis entfernt, Text „Dann mach ein Foto vom Ergebnis.“
- [x] D6 Französisch: Raum 1/107. „Paris“ bleibt (Entscheidung der Lehrkraft)
- [x] D7 Schulrundgang (Frau Kießling) und Schulsozialarbeit (Frau Winkler) eingetragen
- [x] D8 Schulrundgang: „HG“ = Hauptgebäude, Code am Haupteingang (Ort „Haupteingang“ statt Raumnummer)
- [ ] D9 (wichtig) Schulsozialarbeit: Lösungswort „Stressabbau“ muss genau so getippt werden („gegen Stress“ zählt nicht). Frau Winkler sagt es vor Ort, sonst scheitern Kinder. Raum 1/216 im 1. OG prüfen. Bemerkung: Material wird noch gebraucht
- [x] D10 (kritisch) Zwei Tabs konnten sich Stempel überschreiben. Behoben, getestet mit zwei echten Tabs
- [x] D11 Die 7 Beispielstationen vom Anfang entfernt (Stempel darauf fallen auf den Handys still weg)
- [x] D12 Kaffee und Süßes (Frau Scheller, 3/Mensa) und Werkenraum (Herr Minke, 1/109) eingetragen
- [x] D13 Station von Herrn Schumacher (1/203, Englisch) eingetragen. Abgleich mit Erics Postfach (8.12.): alle 7 Einreichungen sind drin
- [ ] D14 (klein) Schumacher: Name „Room of Mr. Schumacher, Klasse 9c“ bricht im Pass in zwei Zeilen (Reihe höher als die anderen). „Xmas“ ist auch richtig, zählt aber als falsch
