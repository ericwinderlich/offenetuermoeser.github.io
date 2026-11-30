// Liest eingereichte Stationen aus Mails (alle in eine Textdatei kopiert) und gibt sie fertig für stationen.js aus.
// Aufruf: node scripts/einlesen.js eingang.txt
// Jede Station bekommt eine id und einen neuen Code, der noch nicht vergeben ist. Prüfen und einfügen macht Claude.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const quelle = process.argv[2];
if (!quelle) { console.error('Aufruf: node scripts/einlesen.js <Datei mit den Mails>'); process.exit(1); }
const roh = fs.readFileSync(quelle, 'utf8')
  .split(/\r?\n/).map(z => z.replace(/^(\s*>)+\s?/, '')).join('\n');   // Zitatzeichen aus weitergeleiteten Mails weg

// Vorhandene ids und Codes, damit nichts doppelt vergeben wird
const kiste = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'stationen.js'), 'utf8'), kiste);
const vorhanden = kiste.window.RALLYE.stationen;
const ids = new Set(vorhanden.map(s => s.id));
const codes = new Set(vorhanden.map(s => s.code));

const ZEICHEN = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function neuerCode() {
  for (;;) {
    let c = '';
    for (let i = 0; i < 4; i++) c += ZEICHEN[Math.floor(Math.random() * ZEICHEN.length)];
    if (!codes.has(c) && /[A-Z]/.test(c) && /\d/.test(c)) { codes.add(c); return c; }
  }
}
function neueId(name) {
  const basis = name.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'station';
  let id = basis, n = 2;
  while (ids.has(id)) id = `${basis}-${n++}`;
  ids.add(id);
  return id;
}

// Block hinter „RALLYE-STATION“ bis zur passenden schließenden Klammer, auch wenn das Mailprogramm umgebrochen hat
function bloecke(text) {
  const erg = [];
  let i = 0;
  while ((i = text.indexOf('RALLYE-STATION', i)) !== -1) {
    const start = text.indexOf('{', i);
    if (start === -1) break;
    let tiefe = 0, inText = false, ende = -1;
    for (let j = start; j < text.length; j++) {
      const c = text[j];
      if (inText) { if (c === '\\') j++; else if (c === '"') inText = false; continue; }
      if (c === '"') inText = true;
      else if (c === '{') tiefe++;
      else if (c === '}' && --tiefe === 0) { ende = j; break; }
    }
    if (ende === -1) break;
    const stueck = text.slice(start, ende + 1);
    let obj = null;
    for (const v of [stueck, stueck.replace(/\n/g, ''), stueck.replace(/\n/g, ' ')]) {
      try { obj = JSON.parse(v); break; } catch { /* nächster Versuch */ }
    }
    erg.push(obj || { fehler: stueck.slice(0, 80) });
    i = ende + 1;
  }
  return erg;
}

const gefunden = bloecke(roh);
if (!gefunden.length) { console.error('Keine Zeile „RALLYE-STATION“ gefunden.'); process.exit(1); }

// Gleiche Station mehrfach geschickt (z. B. korrigiert): die letzte gilt
const nachName = new Map();
for (const s of gefunden) if (!s.fehler) nachName.set(`${s.name}|${s.raum}`.toLowerCase(), s);

const ausgabe = [];
const liste = [];
for (const s of nachName.values()) {
  const st = { id: neueId(s.name), code: neuerCode(), name: s.name, kurz: s.kurz, etage: s.etage, raum: s.raum || '', typ: s.typ };
  if (s.typ === 'frage') { st.antworten = s.antworten; st.richtig = s.richtig; }
  if (s.typ === 'wort') st.loesung = s.loesung;
  st.text = s.text;
  ausgabe.push('    ' + JSON.stringify(st).replace(/"(\w+)":/g, '$1: ').replace(/,(?=\w+: )/g, ', ') + ',');
  liste.push(`${s.name} (${s.etage}${s.raum ? ' ' + s.raum : ''}), von ${s.von || '?'}, besetzt: ${s.besetzt ? 'ja' : 'nein'}${s.notiz ? ', Bemerkung: ' + s.notiz : ''}`);
}

console.log(`${gefunden.length} Einreichungen, ${nachName.size} Stationen:\n`);
liste.forEach(z => console.log('- ' + z));
const kaputt = gefunden.filter(s => s.fehler);
if (kaputt.length) console.log(`\n${kaputt.length} Einreichung(en) nicht lesbar, bitte von Hand ansehen:\n` + kaputt.map(k => '  ' + k.fehler).join('\n'));
console.log('\nFür stationen.js:\n' + ausgabe.join('\n'));
