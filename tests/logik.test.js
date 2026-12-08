import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';
const L = createRequire(import.meta.url)('../logik.js');

const R = {
  id: 'test',
  stationen: [
    { id: 'a', code: 'K6PV', name: 'Kunstraum', etage: '1. OG', raum: '112', typ: 'foto' },
    { id: 'b', code: 'M4TK', name: 'Musikraum', etage: 'EG', raum: '012', typ: 'wort', loesung: 'Grüße' },
    { id: 'c', code: 'S5JU', name: 'Sporthalle', etage: 'Halle', raum: '', typ: 'frage', antworten: ['2', '4', '6'], richtig: 2 },
  ],
};

describe('Codes lesen', () => {
  it('liest die Adresse vom Plakat', () => {
    expect(L.leseCode('https://beispiel.de/rallye/#s=K6PV')).toBe('K6PV');
    expect(L.leseCode('#s=k6pv')).toBe('K6PV');
  });
  it('liest getippte Codes auch klein und mit Leerzeichen', () => {
    expect(L.leseCode(' k6 pv ')).toBe('K6PV');
  });
  it('lehnt fremde Adressen und Unsinn ab', () => {
    expect(L.leseCode('https://beispiel.de/')).toBe(null);
    expect(L.leseCode('hallo welt')).toBe(null);
    expect(L.leseCode('')).toBe(null);
    expect(L.leseCode(null)).toBe(null);
  });
  it('findet die Station zum Code', () => {
    expect(L.stationZuCode(R, 'M4TK').id).toBe('b');
    expect(L.stationZuCode(R, 'XXXX')).toBe(null);
  });
});

describe('Antworten', () => {
  it('Lösungswort: Groß/klein, Leerzeichen und Umlaute egal', () => {
    expect(L.richtig(R.stationen[1], 'grüße')).toBe(true);
    expect(L.richtig(R.stationen[1], ' GRUESSE ')).toBe(true);
    expect(L.richtig(R.stationen[1], 'Grüsse')).toBe(true);
    expect(L.richtig(R.stationen[1], 'Gruß')).toBe(false);
    expect(L.richtig(R.stationen[1], '')).toBe(false);
  });
  it('Lösungswort: Zahlwort und Ziffer gelten beide', () => {
    const st = { typ: 'wort', loesung: 'drei' };
    expect(L.richtig(st, '3')).toBe(true);
    expect(L.richtig(st, 'Drei')).toBe(true);
    expect(L.richtig(st, '4')).toBe(false);
    expect(L.richtig({ typ: 'wort', loesung: '12' }, 'zwölf')).toBe(true);
    expect(L.richtig({ typ: 'wort', loesung: 'Dreieck' }, '3eck')).toBe(false);
  });
  it('Auswahlfrage', () => {
    expect(L.richtig(R.stationen[2], '2')).toBe(true);
    expect(L.richtig(R.stationen[2], 0)).toBe(false);
  });
  it('Foto zählt immer', () => {
    expect(L.richtig(R.stationen[0])).toBe(true);
  });
});

describe('Gespeicherte Daten', () => {
  it('leere oder kaputte Daten werden zu einem leeren Pass', () => {
    expect(L.migriere(null, R)).toEqual(L.leereDaten());
    expect(L.migriere('quatsch', R)).toEqual(L.leereDaten());
  });
  it('alte, unbekannte und doppelte Stationen fallen raus', () => {
    const d = L.migriere({ erledigt: ['a', 'a', 'weg', 'c'] }, R);
    expect(d.erledigt).toEqual(['a', 'c']);
    expect(d.gestartet).toBe(true);
  });
  it('darf beliebig oft laufen', () => {
    const einmal = L.migriere({ erledigt: ['b'], gestartet: true, fertigUm: 5 }, R);
    expect(L.migriere(JSON.parse(JSON.stringify(einmal)), R)).toEqual(einmal);
  });
  it('fertig erst mit allen Stempeln', () => {
    expect(L.istFertig({ erledigt: ['a', 'b'] }, R)).toBe(false);
    expect(L.istFertig({ erledigt: ['c', 'a', 'b'] }, R)).toBe(true);
  });
});

describe('Ortsangaben', () => {
  it('kurz für Pass und Plakat', () => {
    expect(L.ort(R.stationen[0])).toBe('1. OG · Raum 112');
    expect(L.ort(R.stationen[2])).toBe('Sporthalle');
  });
  it('als Satz für den Hinweis', () => {
    expect(L.wo(R.stationen[1])).toBe('Musikraum findest du im Erdgeschoss, Raum 012.');
  });
  it('Orte ohne Raumnummer ohne „Raum“ davor', () => {
    const st = { name: 'Schulrundgang', etage: 'EG', raum: 'Eingang Hauptgebäude' };
    expect(L.ort(st)).toBe('EG · Eingang Hauptgebäude');
    expect(L.wo(st)).toBe('Schulrundgang findest du im Erdgeschoss, Eingang Hauptgebäude.');
  });
  it('nennt das Haus, wenn der Raum Haus/Raum heißt', () => {
    expect(L.wo({ name: 'Musikraum', etage: '1. OG', raum: '3/105' })).toBe('Musikraum findest du in Haus 3 im 1. Obergeschoss, Raum 3/105.');
    expect(L.haus('3 / 105')).toBe('3');
    expect(L.haus('107')).toBe(null);
  });
});
