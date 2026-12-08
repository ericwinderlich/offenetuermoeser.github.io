/*
  Reine Logik ohne Bildschirm: Codes lesen, Antworten vergleichen, gespeicherte Daten prüfen.
  Läuft im Browser (window.Logik) und in den Tests (require).
*/
(function (wurzel) {
  const DATEN_VERSION = 1;
  const CODE_ZEICHEN = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

  // Groß/klein, Leerzeichen und Umlaut-Schreibweisen sind egal
  // Zahlwörter zählen wie Ziffern: „drei“ = „3“ (Kinder tippen beides)
  const ZAHLEN = ['NULL', 'EINS', 'ZWEI', 'DREI', 'VIER', 'FUENF', 'SECHS', 'SIEBEN', 'ACHT', 'NEUN', 'ZEHN', 'ELF', 'ZWOELF'];
  function normWort(t) {
    const w = String(t || '').toUpperCase()
      .replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/ß/g, 'SS')
      .replace(/[^A-Z0-9]/g, '');
    const i = w === 'EIN' || w === 'EINE' ? 1 : ZAHLEN.indexOf(w);
    return i >= 0 ? String(i) : w;
  }

  // Aus gescanntem Text oder getipptem Code den Stationscode holen.
  // Erlaubt: ganze Adresse mit #s=CODE, ?s=CODE oder nur CODE (auch klein oder mit Leerzeichen).
  function leseCode(text) {
    let t = String(text || '').trim();
    const m = t.match(/[#?&]s=([A-Za-z0-9 ]+)/);
    if (m) t = m[1];
    else if (/^https?:\/\//i.test(t)) return null;   // fremde Adresse ohne Station
    t = t.toUpperCase().replace(/\s+/g, '');
    return /^[A-Z0-9]{4}$/.test(t) ? t : null;
  }

  function stationZuCode(rallye, code) {
    if (!code) return null;
    return rallye.stationen.find(s => s.code === code) || null;
  }

  function richtig(station, antwort) {
    if (station.typ === 'frage') return Number(antwort) === station.richtig;
    if (station.typ === 'wort') return normWort(antwort) !== '' && normWort(antwort) === normWort(station.loesung);
    if (station.typ === 'foto') return true;
    return false;
  }

  function leereDaten() {
    return { version: DATEN_VERSION, gestartet: false, erledigt: [], fertigUm: null };
  }

  // Bringt Daten jeder älteren Version auf den aktuellen Stand. Darf beliebig oft laufen.
  // Unbekannte Stationen (aus einer alten Liste) fliegen raus, doppelte auch.
  function migriere(d, rallye) {
    if (!d || typeof d !== 'object') return leereDaten();
    const ids = new Set(rallye.stationen.map(s => s.id));
    const erledigt = Array.isArray(d.erledigt) ? d.erledigt.filter(id => ids.has(id)) : [];
    return {
      version: DATEN_VERSION,
      gestartet: !!d.gestartet || erledigt.length > 0,
      erledigt: [...new Set(erledigt)],
      fertigUm: typeof d.fertigUm === 'number' ? d.fertigUm : null,
    };
  }

  function istFertig(daten, rallye) {
    return rallye.stationen.every(s => daten.erledigt.includes(s.id));
  }

  // Ort einer Station für Pass und Plakat
  // Raumnummern beginnen mit einer Ziffer („3/105“) und bekommen „Raum“ davor, Orte wie „Eingang Hauptgebäude“ nicht
  function raumText(raum) {
    return /^\d/.test(String(raum || '').trim()) ? `Raum ${raum}` : String(raum || '');
  }
  function ort(s) {
    if (s.etage === 'Halle') return 'Sporthalle';
    return s.raum ? `${s.etage} · ${raumText(s.raum)}` : s.etage;
  }

  // Ein ganzer Satz, wo die Station ist (Hinweis beim Antippen im Pass)
  const ETAGE_LANG = { 'EG': 'Erdgeschoss', '1. OG': '1. Obergeschoss', '2. OG': '2. Obergeschoss', '3. OG': '3. Obergeschoss' };
  // Räume heißen wie an der Tür „Haus/Raum“, z. B. 3/105. Das Haus steht dann extra im Satz.
  function haus(raum) {
    const m = String(raum || '').match(/^\s*(\d+)\s*\/\s*\S/);
    return m ? m[1] : null;
  }
  function wo(s) {
    if (s.etage === 'Halle') return `${s.name}: Der Code hängt in der Sporthalle.`;
    const etage = ETAGE_LANG[s.etage] || s.etage;
    const h = haus(s.raum);
    const wo = h ? `in Haus ${h} im ${etage}` : `im ${etage}`;
    return s.raum ? `${s.name} findest du ${wo}, ${raumText(s.raum)}.` : `${s.name} findest du ${wo}.`;
  }

  const Logik = { DATEN_VERSION, CODE_ZEICHEN, normWort, leseCode, stationZuCode, richtig, leereDaten, migriere, istFertig, ort, wo, haus };
  if (typeof module === 'object' && module.exports) module.exports = Logik;
  else wurzel.Logik = Logik;
})(typeof window !== 'undefined' ? window : globalThis);
