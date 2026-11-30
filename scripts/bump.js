// Erhöht die Versionsnummer (?v=N) aller eigenen Dateien in index.html und sw.js
// und den Cache-Namen im Service Worker. Ohne neue Nummer laden installierte
// Geräte (iPad, Homescreen) weiter den alten Stand aus dem Cache.
const fs = require('fs');
const path = require('path');

const wurzel = path.join(__dirname, '..');
const dateien = ['index.html', 'sw.js', 'scanner.js', 'druck.html', 'einreichen.html'].map(d => path.join(wurzel, d)).filter(fs.existsSync);

const alle = dateien.map(d => fs.readFileSync(d, 'utf8')).join('\n');
const nummern = [...alle.matchAll(/\?v=(\d+)/g), ...alle.matchAll(/rallye-v(\d+)/g)].map(m => +m[1]);
const neu = Math.max(0, ...nummern) + 1;

for (const d of dateien) {
  const text = fs.readFileSync(d, 'utf8')
    .replace(/\?v=\d+/g, '?v=' + neu)
    .replace(/rallye-v\d+/g, 'rallye-v' + neu);
  fs.writeFileSync(d, text);
}
console.log('Version ' + neu);
