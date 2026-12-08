/*
  Inhalt der Rallye. Nur diese Datei ändern, wenn sich Stationen ändern.

  id      neue id = neuer, leerer Stempelpass auf allen Handys (z. B. jedes Jahr neu)
  code    4 Zeichen, steht im QR-Code und groß auf dem Plakat zum Eintippen.
          Nur Großbuchstaben und Ziffern ohne 0, O, 1, I, L (verwechselbar). Nach dem Drucken nicht mehr ändern.
  typ     'frage' (antworten + richtig = Nummer der richtigen Antwort, ab 0),
          'wort'  (loesung = Lösungswort, Groß/klein und Leerzeichen egal),
          'foto'  (jedes Foto zählt, es bleibt auf dem Handy)
  etage   'EG', '1. OG', '2. OG' oder 'Halle'

  Nach jeder Änderung: npm run check (prüft alles) und npm run bump (neue Version).
  Räume wie an der Tür: Hausnummer / Raumnummer, z. B. '3/105' (die Schule hat Haus 1, 2 und 3).
  Ohne Raum einen Ort ausschreiben, z. B. 'Haupteingang' (dann ohne „Raum“ davor).
  Nur echte Stationen. Die Beispielstationen vom Anfang sind seit 2.12.2026 raus.
*/
window.RALLYE = {
  id: 'tdot-beispiel',
  titel: 'Schulhaus-Rallye',
  schule: 'Sekundarschule Möser',
  stempelRing: 'SEK MÖSER',   // unterer Text im Stempelring, kurz halten
  stationen: [
    // Echt (Eric Winderlich, immer da)
    { id: 'musik', code: 'M4TK', name: 'Musikraum', kurz: 'Musik', etage: '1. OG', raum: '3/105', typ: 'wort', loesung: 'Takt',
      text: 'Trommel mit auf der Cajón. Danach verrät dir die Lehrkraft ein Lösungswort.' },
    // Eingereicht 30.11.2026 (Frau Schwaß, besetzt)
    // Emojis entfernt, „zeig uns“ zu „mach ein Foto“ (das Foto sieht niemand), 1.12.2026
    { id: 'kinderschminken', code: 'U93F', name: 'Kinderschminken', kurz: 'Schminken', etage: '1. OG', raum: '3/103', typ: 'foto',
      text: 'Du warst beim Kinderschminken? Dann mach ein Foto vom Ergebnis.' },
    // Eingereicht 30.11.2026 (Frau Spieß, besetzt). „Paris“ bleibt: Entscheidung der Lehrkraft.
    { id: 'franzoesisch', code: '75AY', name: 'Französisch', kurz: 'Französisch', etage: '1. OG', raum: '1/107', typ: 'wort', loesung: 'Paris',
      text: 'Wie heißt die Hauptstadt von Frankreich?' },
    // Eingereicht 1.12.2026 (Frau Kießling, besetzt). „HG“ = Hauptgebäude, Code hängt am Haupteingang (Eingang des Hauptgebäudes).
    { id: 'schulrundgang', code: 'W9SE', name: 'Schulrundgang', kurz: 'Schule', etage: 'EG', raum: 'Haupteingang', typ: 'wort', loesung: 'drei',
      text: 'Wie viele Ein-/ Ausgänge hat die Mensa?' },
    // Eingereicht 1.12.2026 (Frau Winkler, besetzt). Bemerkung: Material wird noch gebraucht.
    { id: 'schulsozialarbeit', code: '6DQ8', name: 'Schulsozialarbeit', kurz: 'Schulsozi', etage: '1. OG', raum: '1/216', typ: 'wort', loesung: 'Stressabbau',
      text: 'Für was ist der gebastelte Gegenstand gut?' },
    // Eingereicht (Frau Scheller, besetzt)
    { id: 'kaffee-und-suesses', code: 'F83X', name: 'Kaffee und Süßes', kurz: 'Süßes', etage: 'EG', raum: '3/Mensa', typ: 'foto',
      text: 'Mach hier ein süßes Foto.' },
    // Eingereicht (Herr Minke, besetzt)
    { id: 'werkenraum', code: 'KG5Q', name: 'Werkenraum', kurz: 'Werkenraum', etage: 'EG', raum: '1/109', typ: 'frage',
      text: 'Wie viele Schraubstöcke befinden sich im Raum?',
      antworten: ['10', '12', '14'], richtig: 2 },
    // Eingereicht (Herr Schumacher, besetzt). Name „Room of Mr. Schumacher, Klasse 9c“ war zu lang für den Pass, Eric: „Englisch“ (auch im Stempel)
    { id: 'schumacher-9c', code: '6M55', name: 'Englisch', kurz: 'Englisch', etage: '1. OG', raum: '1/203', typ: 'frage',
      text: 'What is "Weihnachten" in English?',
      antworten: ['Christmas', 'Chisnight', 'Xmas'], richtig: 0 },
    // Probestation für die Vorstellung in der Dienstberatung. Vor dem Tag der offenen Tür entfernen.
    { id: 'lehrerzimmer', code: 'T3PZ', name: 'Lehrerzimmer', kurz: 'Kollegium', etage: 'EG', raum: '', typ: 'frage',
      text: 'Wo bist du gerade?',
      antworten: ['In der Dienstberatung', 'Im Urlaub', 'Auf dem Mond'], richtig: 0 },
  ],
};
