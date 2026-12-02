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
  Stationen ohne Kommentar „Echt“ oder „Eingereicht“ sind noch Beispiele und fliegen raus, wenn die Liste steht.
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
    { id: 'bibliothek', code: 'B7RS', name: 'Bibliothek', kurz: 'Bibliothek', etage: 'EG', raum: '020', typ: 'frage',
      text: 'Auf dem Lesetisch liegt ein Buch mit rotem Punkt. Um welches Tier geht es darin?',
      antworten: ['Fuchs', 'Eule', 'Wal'], richtig: 1 },
    { id: 'mensa', code: 'F3WN', name: 'Mensa', kurz: 'Mensa', etage: 'EG', raum: '030', typ: 'foto',
      text: 'Mach ein Foto von dir oder deiner Familie an der Fotowand.' },
    { id: 'bio', code: 'Z8HM', name: 'Biologie', kurz: 'Biologie', etage: '1. OG', raum: '104', typ: 'frage',
      text: 'Schau durch das Mikroskop. Was liegt darunter?',
      antworten: ['Zwiebelhaut', 'Fliegenflügel', 'Sandkorn'], richtig: 1 },
    { id: 'kunst', code: 'K6PV', name: 'Kunstraum', kurz: 'Kunst', etage: '1. OG', raum: '112', typ: 'foto',
      text: 'Such dir in der Ausstellung dein Lieblingsbild aus und fotografiere es.' },
    { id: 'chemie', code: 'C9XE', name: 'Chemie', kurz: 'Chemie', etage: '2. OG', raum: '201', typ: 'frage',
      text: 'Sieh dir den Versuch an. Welche Farbe hat die Flüssigkeit am Ende?',
      antworten: ['Blau', 'Rot', 'Grün'], richtig: 1 },
    { id: 'computer', code: 'R2DQ', name: 'Computerraum', kurz: 'Computer', etage: '2. OG', raum: '207', typ: 'wort', loesung: 'Robo',
      text: 'Steuere den kleinen Roboter durch das Labyrinth. Am Ziel steht das Lösungswort.' },
    { id: 'sport', code: 'S5JU', name: 'Sporthalle', kurz: 'Sport', etage: 'Halle', raum: '', typ: 'frage',
      text: 'Wie viele Basketballkörbe hängen in der Halle?',
      antworten: ['2', '4', '6'], richtig: 2 },
    // Eingereicht 30.11.2026 (Frau Schwaß, besetzt)
    // Emojis entfernt, „zeig uns“ zu „mach ein Foto“ (das Foto sieht niemand), 1.12.2026
    { id: 'kinderschminken', code: 'U93F', name: 'Kinderschminken', kurz: 'Schminken', etage: '1. OG', raum: '3/103', typ: 'foto',
      text: 'Du warst beim Kinderschminken? Dann mach ein Foto vom Ergebnis.' },
    // Eingereicht 30.11.2026 (Frau Spieß, besetzt). „Paris“ bleibt: Entscheidung der Lehrkraft. Hausnummer zu 107 fehlt noch.
    { id: 'franzoesisch', code: '75AY', name: 'Französisch', kurz: 'Französisch', etage: '1. OG', raum: '107', typ: 'wort', loesung: 'Paris',
      text: 'Wie heißt die Hauptstadt von Frankreich?' },
    // Eingereicht 1.12.2026 (Frau Kießling, besetzt). Raum „HG“ unklar, Hausnummer fehlt.
    { id: 'schulrundgang', code: 'W9SE', name: 'Schulrundgang', kurz: 'Schule', etage: 'EG', raum: 'HG', typ: 'wort', loesung: 'drei',
      text: 'Wie viele Ein-/ Ausgänge hat die Mensa?' },
    // Eingereicht 1.12.2026 (Frau Winkler, besetzt). Bemerkung: Material wird noch gebraucht.
    { id: 'schulsozialarbeit', code: '6DQ8', name: 'Schulsozialarbeit', kurz: 'Schulsozi', etage: '1. OG', raum: '1/216', typ: 'wort', loesung: 'Stressabbau',
      text: 'Für was ist der gebastelte Gegenstand gut?' },
    // Probestation für die Vorstellung in der Dienstberatung. Vor dem Tag der offenen Tür entfernen.
    { id: 'lehrerzimmer', code: 'T3PZ', name: 'Lehrerzimmer', kurz: 'Kollegium', etage: 'EG', raum: '', typ: 'frage',
      text: 'Wo bist du gerade?',
      antworten: ['In der Dienstberatung', 'Im Urlaub', 'Auf dem Mond'], richtig: 0 },
  ],
};
