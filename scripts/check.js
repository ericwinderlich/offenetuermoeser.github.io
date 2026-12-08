// Prüft stationen.js, bevor etwas gedruckt oder hochgeladen wird: npm run check
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const datei = path.join(__dirname, '..', 'stationen.js');
const kiste = { window: {} };
vm.runInNewContext(fs.readFileSync(datei, 'utf8'), kiste);
const R = kiste.window.RALLYE;
const fehler = [];
const f = (st, text) => fehler.push(`${st ? `Station „${st.name || st.id}“: ` : ''}${text}`);

const ERLAUBT = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}$/;
const ETAGEN = ['EG', '1. OG', '2. OG', '3. OG', 'Halle'];
const STRICH = /[–—]/;

if (!R || !Array.isArray(R.stationen)) { console.error('stationen.js enthält kein window.RALLYE mit stationen'); process.exit(1); }
if (!R.id) f(null, 'id fehlt');
if (!R.stationen.length) f(null, 'keine Stationen');
if (R.stationen.length > 24) f(null, `${R.stationen.length} Stationen sind zu viele für einen Besuch (höchstens 24)`);

const ids = new Set(), codes = new Set();
for (const st of R.stationen) {
  if (!st.id) f(st, 'id fehlt');
  if (ids.has(st.id)) f(st, `id „${st.id}“ doppelt`);
  ids.add(st.id);
  if (!ERLAUBT.test(st.code || '')) f(st, `Code „${st.code}“ muss 4 Zeichen haben, nur Großbuchstaben und Ziffern ohne 0, O, 1, I, L`);
  if (codes.has(st.code)) f(st, `Code „${st.code}“ doppelt`);
  codes.add(st.code);
  if (!st.name) f(st, 'name fehlt');
  if (!st.kurz) f(st, 'kurz fehlt (Wort im Stempel)');
  else if (st.kurz.length > 12) f(st, `kurz „${st.kurz}“ ist zu lang für den Stempel (höchstens 12 Zeichen)`);
  if (!ETAGEN.includes(st.etage)) f(st, `etage „${st.etage}“ unbekannt (${ETAGEN.join(', ')})`);
  if (!st.text) f(st, 'text fehlt');
  if (st.typ === 'frage') {
    if (!Array.isArray(st.antworten) || st.antworten.length < 2) f(st, 'mindestens zwei antworten');
    else if (!(Number.isInteger(st.richtig) && st.richtig >= 0 && st.richtig < st.antworten.length)) f(st, 'richtig zeigt auf keine Antwort');
    else if (new Set(st.antworten).size !== st.antworten.length) f(st, 'zwei Antworten sind gleich');
  } else if (st.typ === 'wort') {
    if (!st.loesung || !String(st.loesung).replace(/[^A-Za-zÄÖÜäöüß0-9]/g, '')) f(st, 'loesung fehlt');
  } else if (st.typ !== 'foto') f(st, `typ „${st.typ}“ unbekannt (frage, wort, foto)`);
  const texte = [st.name, st.kurz, st.text, ...(st.antworten || [])].join(' ');
  if (STRICH.test(texte)) f(st, 'Gedankenstrich im Text');
  if (/!/.test(texte)) f(st, 'Ausrufezeichen im Text');
}

// Hinweise: kein Fehler, aber vor dem Druck klären
const hinweise = [];
const EMOJI = /\p{Extended_Pictographic}/u;
for (const st of R.stationen) {
  if (EMOJI.test([st.name, st.kurz, st.text, ...(st.antworten || [])].join(' '))) hinweise.push(`Station „${st.name}“: Emoji im Text (passt nicht zur Schrift, im Stempel unmöglich)`);
  if (st.raum && st.etage !== 'Halle' && /^\d+$/.test(st.raum)) hinweise.push(`Station „${st.name}“: Raum „${st.raum}“ ohne Hausnummer (Schema Haus/Raum, z. B. 3/105)`);
  if (st.raum && /^[A-ZÄÖÜ]{1,3}$/.test(st.raum)) hinweise.push(`Station „${st.name}“: Ort „${st.raum}“ ist eine Abkürzung, bitte ausschreiben (z. B. Eingang Hauptgebäude)`);
}
if (hinweise.length) console.log(`Hinweise (${hinweise.length}):\n- ` + hinweise.join('\n- '));

if (fehler.length) {
  console.error(`stationen.js hat ${fehler.length} ${fehler.length === 1 ? 'Fehler' : 'Fehler'}:\n- ` + fehler.join('\n- '));
  process.exit(1);
}
console.log(`stationen.js ist in Ordnung: ${R.stationen.length} Stationen.`);
