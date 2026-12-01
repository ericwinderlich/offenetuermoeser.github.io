/*
  QR-Codes mit der Kamera lesen (Baustein aus dem Unterrichtsplaner, js/scanner.js).
  Die Kamera läuft nur, solange der Scan-Bildschirm offen ist. Jedes Bild wird nur nach einem Code durchsucht,
  nichts gespeichert, nichts gesendet. lib/jsQR.js wird erst beim ersten Scannen geladen (offline aus dem Cache).
*/
(function () {
  const ALLE_MS = 200;
  let laeuft = null;   // { stream, timer, canvas } des gerade offenen Scanners
  let ladeJsQR = null;

  function jsQRLaden() {
    if (typeof jsQR === 'function') return Promise.resolve(true);
    if (!ladeJsQR) {
      ladeJsQR = new Promise(fertig => {
        const tag = document.createElement('script');
        tag.src = 'lib/jsQR.js?v=18';
        tag.onload = () => fertig(typeof jsQR === 'function');
        tag.onerror = () => { ladeJsQR = null; fertig(false); };
        document.head.appendChild(tag);
      });
    }
    return ladeJsQR;
  }

  function bildLesen(video, ich) {
    if (!video || video.readyState < 2 || !video.videoWidth || typeof jsQR !== 'function') return null;
    const f = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
    const w = Math.round(video.videoWidth * f), h = Math.round(video.videoHeight * f);
    const c = ich.canvas || (ich.canvas = document.createElement('canvas'));
    if (c.width !== w) c.width = w;
    if (c.height !== h) c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, w, h);
    const treffer = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' });
    return treffer && treffer.data ? treffer.data : null;
  }

  window.Scanner = {
    // gefunden(text) liefert true, wenn der Code passt (dann hält der Scanner an), sonst sucht er weiter.
    // Ergebnis: 'laeuft' | 'keine-kamera' | 'verboten' | 'fehler'
    async start(video, gefunden) {
      this.stop();
      const ich = laeuft = { stream: null, timer: null, canvas: null };
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') return 'keine-kamera';
      const bereit = await jsQRLaden();
      if (laeuft !== ich) return 'fehler';
      if (!bereit) return 'fehler';
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (laeuft !== ich) { stream.getTracks().forEach(t => t.stop()); return 'fehler'; }
        ich.stream = stream;
        video.srcObject = stream;
        video.hidden = false;
        await video.play().catch(() => {});
        if (laeuft !== ich) return 'fehler';
        const runde = () => {
          if (laeuft !== ich) return;
          ich.timer = setTimeout(() => {
            if (laeuft !== ich) return;
            const text = bildLesen(video, ich);
            if (text && gefunden(text)) return;
            runde();
          }, ALLE_MS);
        };
        runde();
        return 'laeuft';
      } catch (e) {
        if (laeuft === ich) laeuft = null;
        return e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'verboten' : 'keine-kamera';
      }
    },
    stop() {
      if (!laeuft) return;
      clearTimeout(laeuft.timer);
      if (laeuft.stream) laeuft.stream.getTracks().forEach(t => t.stop());
      laeuft = null;
      const video = document.getElementById('video');
      if (video) { try { video.pause(); } catch (e) { /* ältere Browser */ } video.srcObject = null; video.hidden = true; }
    },
  };
})();
