# Schulhaus-Rallye: Projektwissen für Claude

> Diese Datei zuerst lesen. Sie ist das Gedächtnis des Projekts über alle Sitzungen hinweg.
> Offene Wünsche und Fehler stehen in [BUGS.md](BUGS.md). Neue Wünsche dort zuerst eintragen, dann bauen.

## Zusammenarbeit (Grundregeln)

- Immer auf Deutsch antworten, in einfacher Sprache, Fachbegriffe kurz erklären.
- Vor jeder Aufgabe die Aufwand-Stufe nennen (Normal, Hoch, Ultracode). Bei Hoch/Ultracode nicht anfangen, sondern auf „los“ warten.
- Neue Wünsche erst klären: in `BUGS.md` eintragen, nummerierte Fragen mit Vorschlag und Empfehlung, dann bauen.
- Bei Gestaltung mehrere Entwürfe zeigen (als Link, kein Download). Erst den Vorschlag ausschreiben, dann fragen.
- Nur ändern, was verlangt ist. „Nur ansehen“ heißt nichts ändern.
- Selbst prüfen (Bildschirmfotos bei Handy-, iPad- und Laptop-Breite), bevor etwas gezeigt wird.
- Geprüfte Schritte selbst lokal committen (deutsche Nachricht). Pushen nur, wenn Eric „push“ sagt; nie danach fragen.
- Höchstens ein Agent gleichzeitig mit Tests oder Browser (Mac mit 16 GB).
- Zugangsdaten tippt Eric selbst ein.

## Worum es geht

Rallye durch das Schulgebäude der Sekundarschule Möser am Tag der offenen Tür, ähnlich wie Actionbound, aber als Web-App ohne Installation. Mehrere hundert Besucher (vor allem Kinder der 4. Klasse mit ihren Eltern) machen freiwillig mit, jeweils auf dem eigenen Handy. Hauptgerät: Handy hochkant, iPhone und Android. Anrede: „du“ (an das Kind).

Ablauf: QR-Code am Eingang öffnet die Rallye, alles wird beim ersten Öffnen geladen, danach läuft sie ohne Internet. An jeder Station hängt ein QR-Code, der die Aufgabe der Station öffnet. Am Ende zeigt man den Abschluss-Bildschirm am Infostand vor.

## Architektur

Reines HTML, CSS und JavaScript ohne Build, als PWA. Kein Server, keine Konten.

**Online:** https://ericwinderlich.github.io/offenetuermoeser.github.io/ (öffentliches Repo `ericwinderlich/offenetuermoeser.github.io`, GitHub Pages aus `main`, lokal Zweig `app-stempelpass` → `git push origin app-stempelpass:main`). Commits nur mit der anonymen GitHub-Adresse `107134242+ericwinderlich@users.noreply.github.com` (in `.git/config` gesetzt), nie mit der privaten.

| Datei | Inhalt |
|---|---|
| `stationen.js` | **Einzige Inhaltsdatei**: Rallye-id, Titel, Schule, Stationen (Code, Raum, Aufgabe). Nach Änderung `npm run check` und `npm run bump` |
| `logik.js` | Reine Logik ohne Bildschirm (Codes lesen, Antworten prüfen, `migriere`). Läuft auch in den Tests |
| `app.js` | Bildschirme: Start, Stempelpass, Scannen, Aufgabe, Ziel, Info-Blatt |
| `scanner.js` | Kamera + jsQR (Baustein aus dem Unterrichtsplaner), lädt `lib/jsQR.js` erst beim ersten Scannen |
| `stempel.js` | Der rote Stempel als SVG (App und Druckseite) |
| `einreichen.html` | Formular für Lehrkräfte: Station und Aufgabe eintragen, Live-Vorschau im App-Look, Hinweise zu guten Aufgaben, „Per Mail abschicken“ (mailto) oder „Text kopieren“. Entwurf bleibt im localStorage des Geräts |
| `scripts/einlesen.js` | `node scripts/einlesen.js <datei>`: liest alle Zeilen `RALLYE-STATION {…}` aus eingefügten Mails, vergibt id und Code, gibt Einträge für `stationen.js` aus |
| `druck.html` | Druckvorlagen: Startplakat, ein Plakat pro Station (QR + Code zum Eintippen), Papierpass (2 pro A4) |
| `sw.js` | Offline: lädt beim ersten Öffnen alles in den Cache. Startseite network-first mit `cache: 'no-cache'` |
| `entwuerfe/` | Die drei Gestaltungsentwürfe vom Anfang (A wurde gewählt). Gehören nicht zur App |

- Fortschritt in `localStorage` unter `rallye-<id>`: `{ version, gestartet, erledigt: [ids], fertigUm }`. Neue `id` in `stationen.js` = neuer leerer Pass für alle.
- QR-Code einer Station = `<Adresse>#s=<CODE>`. Geht mit dem Scanner in der App und mit der normalen Handykamera. Ohne Kamera: Code eintippen.
- Zurück-Geste: Scannen und Aufgabe liegen eine Ebene tiefer (`history.pushState`), Zurück führt zum Pass.
- Tests: `npm test` (Prüfskript für `stationen.js` + Vitest). Testserver: `.claude/launch.json` im Sitzungsordner, Port 8473, im WLAN erreichbar.

## Gestaltung

Entwurf A „Stempelpass“: Laufzettel aus Papier, roter Stempel pro Station.
- Schrift Andika (Text), Archivo schmal nur im Stempel und für Zahlen. Beide lokal in `fonts/`.
- Farben: Papier `#f3ecdf`, Karte `#fffaf1`, Linie `#d9cdb8`, Tinte `#2a2620`, leise `#786e60`, Stempelrot `#c23b2a` (nur Stempel und Fehlermeldungen), Blau `#27457f` (Textknöpfe).
- Ein Radius 6 px, Knopfhöhe 52 px, Abstände 4/8/12/16/24/32. Nur hell (Papier), kein Dunkelmodus.
- Auf iPad und Laptop bleibt die App 520 px breit in der Mitte.

## Feste Regeln

1. Die App verhält sich wie eine native App: kein Zoom, kein Gummiband, Safe Area, Eingabefelder ab 16 px (`ruhig.js`).
2. Zahlen immer mit `tabular-nums`.
3. Keine Gedankenstriche, kein Komma vor „und“/„oder“, keine Ausrufezeichen in Texten.
4. Keine Schriften oder Bibliotheken von fremden Servern; alles liegt in `lib/` und `fonts/`.
5. Anrede „du“ (an das Kind).
6. Freie Reihenfolge der Stationen, keine feste Route.
7. Stationen werden per QR-Code erkannt, nicht per GPS (im Gebäude ungenau). Jede Station hat zusätzlich eine Aufgabe, die man nur vor Ort lösen kann.
8. Keine Daten verlassen das Handy: kein Server, keine Namen, keine Statistik, keine Rangliste. Fotos bleiben auf dem Gerät.
9. Inhalte pflegt zunächst Claude in einer Datei; eine Bearbeiten-Seite für Kollegen kommt erst später, wenn sich die Rallye bewährt hat.
10. Kein Punktabzug bei falschen Antworten.
11. Muss komplett offline laufen, sobald sie einmal geöffnet wurde. Fortschritt übersteht Schließen des Browsers.
12. Gestaltung „Stempelpass“ (Entwurf A), Werte siehe Abschnitt Gestaltung.
13. Falsche Antwort bei Auswahlfragen: 3 Sekunden Pause, dann wieder wählbar. Kein Punktabzug, keine Punkte überhaupt.
14. Ziel-Bildschirm zeigt eine laufende Uhr, damit am Infostand kein Bildschirmfoto durchgeht.
15. Jede Station hat zusätzlich zum QR-Code einen Code zum Eintippen (4 Zeichen ohne 0, O, 1, I, L). Codes nach dem Drucken nie mehr ändern.
16. Fotos werden nirgends gespeichert. „Foto behalten“ teilt das Bild ins Fotoalbum (Teilen-Menü) bzw. lädt es herunter.
17. Löschen des Passes nur im Info-Blatt mit zweitem Tippen zur Bestätigung.
18. Stationen reichen **alle Lehrkräfte** selbst über `einreichen.html` ein (keine Bearbeiten-Seite, nur Einreichen; eingetragen wird weiter von Claude in `stationen.js`, Regel 9 gilt).
19. Einreichungen gehen per Mail an Erics Gmail-Adresse. Sie steht im Quelltext nur rückwärts zerlegt (gegen Adress-Sammler), nie im Klartext und nie in Commits.
20. Einreich-Seite spricht neutral (keine Anrede), Überschriften sind Wörter, keine Fragen.
21. Probestation „Lehrerzimmer“ (Code T3PZ) nur für die Vorstellung in der Dienstberatung. Vor dem Tag der offenen Tür entfernen.
22. Lange Namen werden mit deutscher Silbentrennung umbrochen (`hyphens: auto`), nie mitten im Wort ohne Strich.
23. Räume heißen wie an der Tür **Haus/Raum** (z. B. `3/105`, die Schule hat Haus 1, 2 und 3). Der Hinweis im Pass nennt das Haus extra („in Haus 3 im 1. Obergeschoss“). `npm run check` meldet Räume ohne Hausnummer und Emojis als Hinweis.
24. Musikraum ist Erics Raum: 3/105, 1. OG, immer besetzt, Lösungswort „Takt“.
25. Keine Emojis in Stationen (Name, Text, Antworten). Kommen welche mit, entfernt Claude sie beim Eintragen.
26. Ob eine Aufgabe nur vor Ort lösbar ist (Regel 7), ist eine Empfehlung. Die Aufgabe selbst entscheidet die Lehrkraft der Station, Claude ändert sie nicht inhaltlich (Beispiel: „Paris“ bei Französisch bleibt).
27. Beim Lösungswort zählen Zahlwort und Ziffer gleich („drei“ = „3“, null bis zwölf), zusätzlich zu Groß/klein, Leerzeichen und Umlauten.
28. Mehrere Tabs dürfen sich nie Stempel überschreiben: vor jedem Stempel den Stand aus dem Speicher neu lesen, andere Tabs über das `storage`-Ereignis mitziehen.
29. Ab 9 Stationen zeigt der Ziel-Bildschirm drei Spalten, damit er am Infostand ohne Scrollen passt. Höchstens 24 Stationen (`npm run check`).
30. Stationen ohne Raum bekommen einen ausgeschriebenen, kurzen Ort statt einer Nummer (z. B. „Haupteingang“), ohne „Raum“ davor. Keine Abkürzungen wie „HG“. Kurz halten, damit die Ortszeile im Pass einzeilig bleibt.
