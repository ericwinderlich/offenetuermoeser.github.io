/* Beispielstationen für die Entwürfe. Räume und Aufgaben sind erfunden und werden durch die echte Liste ersetzt. */
window.STATIONEN = [
  { id: 'musik', name: 'Musikraum', kurz: 'Musik', etage: 'EG', raum: '012', typ: 'wort', loesung: 'TAKT',
    text: 'Trommel mit auf der Cajón. Danach verrät dir die Lehrkraft ein Lösungswort.' },
  { id: 'bibliothek', name: 'Bibliothek', kurz: 'Bibliothek', etage: 'EG', raum: '020', typ: 'frage',
    text: 'Auf dem Lesetisch liegt ein Buch mit rotem Punkt. Um welches Tier geht es darin?',
    antworten: ['Fuchs', 'Eule', 'Wal'], richtig: 1 },
  { id: 'mensa', name: 'Mensa', kurz: 'Mensa', etage: 'EG', raum: '030', typ: 'foto',
    text: 'Mach ein Foto von dir oder deiner Familie an der Fotowand.' },
  { id: 'bio', name: 'Biologie', kurz: 'Biologie', etage: '1. OG', raum: '104', typ: 'frage',
    text: 'Schau durch das Mikroskop. Was liegt darunter?',
    antworten: ['Zwiebelhaut', 'Fliegenflügel', 'Sandkorn'], richtig: 1 },
  { id: 'kunst', name: 'Kunstraum', kurz: 'Kunst', etage: '1. OG', raum: '112', typ: 'foto',
    text: 'Such dir in der Ausstellung dein Lieblingsbild aus und fotografiere es.' },
  { id: 'chemie', name: 'Chemie', kurz: 'Chemie', etage: '2. OG', raum: '201', typ: 'frage',
    text: 'Sieh dir den Versuch an. Welche Farbe hat die Flüssigkeit am Ende?',
    antworten: ['Blau', 'Rot', 'Grün'], richtig: 1 },
  { id: 'computer', name: 'Computerraum', kurz: 'Computer', etage: '2. OG', raum: '207', typ: 'wort', loesung: 'ROBO',
    text: 'Steuere den kleinen Roboter durch das Labyrinth. Am Ziel steht das Lösungswort.' },
  { id: 'sport', name: 'Sporthalle', kurz: 'Sport', etage: 'Halle', raum: 'Halle', typ: 'frage',
    text: 'Wie viele Basketballkörbe hängen in der Halle?',
    antworten: ['2', '4', '6'], richtig: 2 },
];
window.ETAGEN = [
  { id: 'EG', name: 'Erdgeschoss' },
  { id: '1. OG', name: '1. Obergeschoss' },
  { id: '2. OG', name: '2. Obergeschoss' },
  { id: 'Halle', name: 'Sporthalle' },
];
