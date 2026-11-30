/* Der rote Stempel als SVG. Wird in der App und auf der Druckseite benutzt. */
(function () {
  const DREH = [-12, 8, -5, 11, -9, 6, -14, 4];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let n = 0;
  // oben/unten: Text im Ring. Ohne Tinten-Filter (z. B. beim Drucken) mit tinte = false.
  window.stempel = function (wort, i = 0, { oben = 'SCHULHAUS-RALLYE', unten = 'SEK MÖSER', tinte = true } = {}) {
    const name = String(wort).toUpperCase();
    const fs = name.length > 10 ? 12 : name.length > 8 ? 14 : 17;
    const k = 'st' + (n++);
    return `<svg class="stempel" viewBox="0 0 120 120" style="--dreh:${DREH[i % DREH.length]}deg" aria-hidden="true">
      <defs><path id="${k}o" d="M 21 60 A 39 39 0 0 1 99 60"/><path id="${k}u" d="M 14 60 A 46 46 0 0 0 106 60"/></defs>
      <g${tinte ? ' filter="url(#tinte)"' : ''}>
        <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="4"/>
        <circle cx="60" cy="60" r="49" fill="none" stroke="currentColor" stroke-width="1.5"/>
        <text font-size="10" letter-spacing="1.5"><textPath href="#${k}o" startOffset="50%" text-anchor="middle">${esc(oben)}</textPath></text>
        <line x1="26" y1="48" x2="94" y2="48" stroke="currentColor" stroke-width="1.5"/>
        <text x="60" y="${(60 + fs * 0.36).toFixed(1)}" text-anchor="middle" font-size="${fs}">${esc(name)}</text>
        <line x1="26" y1="72" x2="94" y2="72" stroke="currentColor" stroke-width="1.5"/>
        <text font-size="10" letter-spacing="1.5"><textPath href="#${k}u" startOffset="50%" text-anchor="middle">${esc(unten)}</textPath></text>
      </g></svg>`;
  };
})();
