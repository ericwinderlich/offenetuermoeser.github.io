/*
  Ruhige Oberfläche: Die Web-App verhält sich wie eine native App.
  Kein Zoomen (Safari ignoriert user-scalable=no), kein Kontextmenü außer in Feldern,
  kein Fokusrahmen nach Fingertipp. Vorbild: Klangheft (src/ruhig.ts) und Spiel (Block 110).
*/
(function () {
  const istFeld = t => t instanceof Element && !!t.closest('input, textarea, select, [contenteditable="true"], .markierbar');
  const nein = e => e.preventDefault();

  // Zwei-Finger-Zoom in Safari
  for (const g of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(g, nein, { passive: false });
  // Ältere Safari-Versionen ohne gesture-Ereignisse
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  // Mac: Strg/⌘ + Mausrad oder Trackpad, ⌘ +/−/0
  addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].includes(e.key)) e.preventDefault(); });

  // Langes Halten / Rechtsklick: kein Menü, außer in Eingabefeldern und markierbarem Text
  addEventListener('contextmenu', e => { if (!istFeld(e.target)) e.preventDefault(); });

  // Ist die Seite trotzdem vergrößert, zurücksetzen
  const unzoom = () => {
    if ((window.visualViewport?.scale ?? 1) <= 1.01) return;
    const meta = document.querySelector('meta[name="viewport"]');
    if (!meta) return;
    const c = meta.content;
    meta.content = 'width=device-width, initial-scale=1, maximum-scale=1';
    requestAnimationFrame(() => { meta.content = c; });
  };
  window.visualViewport?.addEventListener('resize', unzoom);
  unzoom();

  // Nach Klick mit Finger/Maus den Fokus abgeben (kein Rahmen, Leertaste trifft nicht wieder den Knopf)
  addEventListener('click', e => {
    if (e.detail === 0) return; // per Tastatur ausgelöst: Fokus behalten
    const el = e.target instanceof Element && e.target.closest('button, a[href], summary, [role="button"], [role="tab"], [role="switch"], [tabindex]');
    if (!el || istFeld(el)) return;
    setTimeout(() => { if (document.activeElement === el) el.blur(); });
  });
})();
