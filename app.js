/* Schulhaus-Rallye: Bildschirme und Ablauf. Daten bleiben auf dem Handy (localStorage). */
(function () {
  const R = window.RALLYE, L = window.Logik;
  const S = R.stationen;
  const SCHLUESSEL = 'rallye-' + R.id;
  const $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ring = { unten: R.stempelRing || 'SEK MÖSER' };

  // ---------- Speicher ----------
  function laden() {
    const roh = localStorage.getItem(SCHLUESSEL);
    if (!roh) return L.leereDaten();
    try { return L.migriere(JSON.parse(roh), R); } catch {
      // Unlesbare Daten nie überschreiben: sichern und leer starten
      localStorage.setItem(SCHLUESSEL + '-unlesbar-' + Date.now(), roh);
      return L.leereDaten();
    }
  }
  let daten = laden();
  function speichern() {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(daten)); } catch { hinweis('Speichern geht gerade nicht. Der Stempel bleibt, bis die Seite neu lädt.'); }
  }
  const erledigt = id => daten.erledigt.includes(id);

  // ---------- Rückmeldung ----------
  let hinweisZeit, hinweisDanach = null;
  function hinweis(text, danach = null) {
    const el = $('#hinweis');
    if (hinweisDanach) hinweisDanach();
    hinweisDanach = danach;
    el.textContent = text; el.classList.add('zeigen');
    clearTimeout(hinweisZeit);
    hinweisZeit = setTimeout(() => {
      el.classList.remove('zeigen');
      if (hinweisDanach) { hinweisDanach(); hinweisDanach = null; }
    }, 3500);
  }

  // ---------- Bildschirme und Zurück ----------
  // Pass und Start sind „oben“. Scannen und Aufgabe liegen eine Ebene tiefer, damit die Zurück-Geste zum Pass führt.
  let uhrZeit = null;
  function zeige(id) {
    document.querySelectorAll('.schirm').forEach(s => s.classList.toggle('aktiv', s.id === id));
    if (id !== 's-scan') Scanner.stop();
    // Ein Hinweis gehört zum Bildschirm, auf dem er kam
    clearTimeout(hinweisZeit); $('#hinweis').classList.remove('zeigen');
    if (hinweisDanach) { hinweisDanach(); hinweisDanach = null; }
    clearInterval(uhrZeit); uhrZeit = null;
    if (id === 's-ende') { uhr(); uhrZeit = setInterval(uhr, 1000); }
    window.scrollTo(0, 0);
  }
  function tief(id) {
    if (!(history.state && history.state.tief)) history.pushState({ tief: true }, '');
    zeige(id);
  }
  function zurueck() {
    if (history.state && history.state.tief) history.back();   // popstate zeigt den Pass
    else oben();
  }
  addEventListener('popstate', () => oben());
  function oben() {
    if (!daten.gestartet) return zeige('s-start');
    if (L.istFertig(daten, R)) return ende();
    pass();
  }

  // ---------- Stempelpass ----------
  function fortschritt() {
    document.querySelectorAll('[data-fortschritt]').forEach(e => { e.textContent = `${daten.erledigt.length} von ${S.length}`; });
  }
  function felder({ frisch = null, klickbar = false } = {}) {
    return S.map((st, i) => {
      const da = erledigt(st.id);
      const tag = klickbar ? 'button type="button"' : 'div';
      return `<${tag} class="feld ${frisch === st.id ? 'neu' : ''}" data-id="${st.id}">
        <div class="ring">${da ? stempel(st.kurz, i, ring) : `<span>${i + 1}</span>`}</div>
        <div class="feld-name">${esc(st.name)}</div><div class="feld-ort">${L.ort(st) === st.name ? '&nbsp;' : esc(L.ort(st))}</div></${klickbar ? 'button' : 'div'}>`;
    }).join('');
  }
  function pass() {
    $('#pass').innerHTML = felder({ klickbar: true });
    fortschritt();
    zeige('s-pass');
  }
  // Feld antippen: kurz sagen, wo die Station ist
  $('#pass').addEventListener('click', e => {
    const f = e.target.closest('.feld');
    if (!f) return;
    const st = S.find(s => s.id === f.dataset.id);
    document.querySelectorAll('#pass .feld').forEach(x => x.classList.toggle('gewaehlt', x === f));
    hinweis(erledigt(st.id) ? `${st.name}: Den Stempel hast du schon.` : L.wo(st),
      () => f.classList.remove('gewaehlt'));
  });

  // ---------- Scannen ----------
  const status = t => { $('#scan-status').textContent = t; };
  async function scan() {
    $('#code-feld').value = ''; $('#code-fehler').textContent = '';
    status('Kamera startet …');
    tief('s-scan');
    let zuletzt = '';
    const ergebnis = await Scanner.start($('#video'), text => {
      const st = L.stationZuCode(R, L.leseCode(text));
      if (st) { Scanner.stop(); oeffne(st); return true; }
      if (text !== zuletzt) { zuletzt = text; status('Das ist kein Code dieser Rallye.'); }
      return false;
    });
    if (!$('#s-scan').classList.contains('aktiv')) return;
    if (ergebnis === 'laeuft') status('Halte die Kamera auf den Code an der Station.');
    else if (ergebnis === 'verboten') status('Die Kamera ist nicht erlaubt. Tipp den Code unten ein oder scanne ihn mit der Kamera-App.');
    else status('Die Kamera startet hier nicht. Tipp den Code unten ein.');
  }
  $('#eintippen').addEventListener('submit', e => {
    e.preventDefault();
    const feld = $('#code-feld');
    if (!feld.value.trim()) return feld.focus();
    const st = L.stationZuCode(R, L.leseCode(feld.value));
    if (st) { feld.blur(); Scanner.stop(); return oeffne(st); }
    $('#code-fehler').textContent = 'Diesen Code gibt es nicht. Schau nochmal aufs Plakat.';
    feld.classList.remove('wackeln'); void feld.offsetWidth; feld.classList.add('wackeln');
  });

  // ---------- Aufgabe ----------
  function oeffne(st) {
    daten = laden();   // ein anderer Tab kann inzwischen Stempel gesetzt haben
    if (!daten.gestartet) { daten.gestartet = true; speichern(); }
    const el = $('#aufgabe');
    const kopf = `<div class="a-kopf"><div class="a-ort">${esc(L.ort(st))}</div><h2 class="a-name">${esc(st.name)}</h2></div>`;
    if (erledigt(st.id)) {
      el.innerHTML = kopf + `<p class="a-text">Hier hast du deinen Stempel schon.</p><div class="a-lohn">${lohn(st, false)}</div>`;
      weiter(el);
      return tief('s-aufgabe');
    }
    let feld = '';
    if (st.typ === 'frage') {
      feld = `<div class="a-antworten">${st.antworten.map((a, i) => `<button type="button" class="antwort" data-i="${i}">${esc(a)}</button>`).join('')}</div>`;
    } else if (st.typ === 'wort') {
      feld = `<form class="a-wort" autocomplete="off"><input name="w" placeholder="Lösungswort" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done"><button type="submit" class="haupt">Prüfen</button></form>`;
    } else {
      feld = `<label class="knopf haupt">Foto aufnehmen<input type="file" accept="image/*" capture="environment" hidden></label>`;
    }
    el.innerHTML = kopf + `<p class="a-text">${esc(st.text)}</p>${feld}<p class="a-rueck" aria-live="polite"></p><div class="a-lohn"></div>`;
    const rueck = el.querySelector('.a-rueck');

    function geschafft() {
      daten = laden();   // nie einen älteren Stand aus diesem Tab über Stempel aus einem anderen Tab schreiben
      if (!erledigt(st.id)) daten.erledigt.push(st.id);
      if (L.istFertig(daten, R) && !daten.fertigUm) daten.fertigUm = Date.now();
      speichern(); fortschritt();
      el.querySelectorAll('.a-antworten, .a-wort, label.knopf').forEach(x => x.remove());
      rueck.textContent = '';
      el.querySelector('.a-lohn').innerHTML = lohn(st, true);
      weiter(el);
    }

    if (st.typ === 'frage') {
      el.querySelector('.a-antworten').addEventListener('click', e => {
        const b = e.target.closest('.antwort');
        if (!b || b.disabled) return;
        if (L.richtig(st, b.dataset.i)) return geschafft();
        // Kein Punktabzug, aber eine kurze Pause, damit niemand einfach alles durchprobiert
        b.classList.add('falsch'); b.disabled = true;
        const rest = [...el.querySelectorAll('.antwort:not(.falsch)')];
        rest.forEach(x => { x.disabled = true; });
        let s = 3;
        const tick = () => {
          if (!el.contains(b)) return;
          if (s === 0) { rest.forEach(x => { x.disabled = false; }); rueck.textContent = 'Das stimmt noch nicht. Schau dich nochmal genau um.'; return; }
          rueck.textContent = `Das stimmt noch nicht. Schau dich nochmal genau um. Noch ${s} ${s === 1 ? 'Sekunde' : 'Sekunden'}.`;
          s--; setTimeout(tick, 1000);
        };
        tick();
      });
    } else if (st.typ === 'wort') {
      el.querySelector('.a-wort').addEventListener('submit', e => {
        e.preventDefault();
        const inp = e.target.w;
        if (!inp.value.trim()) return inp.focus();
        if (L.richtig(st, inp.value)) { inp.blur(); return geschafft(); }
        rueck.textContent = 'Das ist nicht das Lösungswort. Frag an der Station nach.';
        inp.classList.remove('wackeln'); void inp.offsetWidth; inp.classList.add('wackeln');
      });
    } else {
      el.querySelector('input[type=file]').addEventListener('change', e => {
        const datei = e.target.files && e.target.files[0];
        if (!datei) return;
        geschafft();
        fotoZeigen(el, datei, st);
      });
    }
    tief('s-aufgabe');
  }

  function lohn(st, frisch) {
    const i = S.indexOf(st);
    return `<div class="ring ${frisch ? 'neu' : ''}">${stempel(st.kurz, i, ring)}</div>${frisch ? '<p>Stempel bekommen</p>' : ''}`;
  }
  function weiter(el) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'haupt weiter';
    b.textContent = L.istFertig(daten, R) ? 'Zum Ziel' : 'Zum Stempelpass';
    b.addEventListener('click', zurueck);
    el.append(b);
  }

  // Ein Foto aus der Kamera landet auf iPhones nicht von selbst in den Fotos. Darum „Foto behalten“.
  function fotoZeigen(el, datei, st) {
    const url = URL.createObjectURL(datei);
    // Der Stempel landet auf dem Foto
    const lohnBox = el.querySelector('.a-lohn');
    const fotoBox = document.createElement('div');
    fotoBox.className = 'a-fotobox';
    fotoBox.innerHTML = `<img class="a-foto" alt="Dein Foto" src="${url}">`;
    fotoBox.append(lohnBox.querySelector('.ring'));
    lohnBox.prepend(fotoBox);
    const box = document.createElement('div');
    box.className = 'a-foto-knoepfe';
    box.innerHTML = `<button type="button" class="behalten">Foto behalten</button><p class="a-foto-hinweis">Das Foto bleibt nur auf deinem Handy.</p>`;
    lohnBox.after(box);
    box.querySelector('.behalten').addEventListener('click', async () => {
      const name = `Rallye ${st.name}.${(datei.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg')}`;
      const f = new File([datei], name, { type: datei.type || 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f] }); } catch { /* abgebrochen */ }
        return;
      }
      const a = document.createElement('a');
      a.href = url; a.download = name; a.click();
    });
  }

  // ---------- Ziel ----------
  function ende() {
    $('#ende-pass').innerHTML = felder();
    $('#ende-pass').classList.toggle('drei', S.length > 8);
    zeige('s-ende');
  }
  function uhr() {
    document.querySelectorAll('[data-uhr]').forEach(e => { e.textContent = new Date().toLocaleTimeString('de-DE'); });
  }

  // ---------- Info und Löschen ----------
  const info = $('#info');
  document.querySelectorAll('[data-info]').forEach(b => b.addEventListener('click', () => info.showModal()));
  info.querySelector('[data-schliessen]').addEventListener('click', () => info.close());
  info.addEventListener('click', e => { if (e.target === info) info.close(); });   // daneben tippen
  const loeschen = $('#loeschen');
  let loeschenZeit = null;
  info.addEventListener('close', () => { clearTimeout(loeschenZeit); loeschenZeit = null; loeschen.textContent = 'Stempelpass auf diesem Handy löschen'; });
  loeschen.addEventListener('click', () => {
    if (!loeschenZeit) {
      loeschen.textContent = 'Wirklich alle Stempel löschen? Nochmal tippen.';
      loeschenZeit = setTimeout(() => { loeschenZeit = null; loeschen.textContent = 'Stempelpass auf diesem Handy löschen'; }, 4000);
      return;
    }
    daten = L.leereDaten();
    localStorage.removeItem(SCHLUESSEL);
    info.close();
    if (history.state && history.state.tief) history.back();
    zeige('s-start');
    hinweis('Stempelpass gelöscht');
  });

  // ---------- Start ----------
  document.querySelectorAll('[data-schule]').forEach(e => { e.textContent = R.schule; });
  document.querySelectorAll('[data-titel]').forEach(e => { e.textContent = R.titel; });
  document.querySelectorAll('[data-gesamt]').forEach(e => { e.textContent = S.length; });
  $('#start-stempel').innerHTML = stempel('Willkommen', 0, ring);
  document.querySelectorAll('[data-los]').forEach(b => b.addEventListener('click', () => {
    daten.gestartet = true; speichern();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    pass();
  }));
  document.querySelectorAll('[data-scan]').forEach(b => b.addEventListener('click', scan));
  document.querySelectorAll('[data-zurueck]').forEach(b => b.addEventListener('click', zurueck));
  // App im Hintergrund: Kamera aus. Zurück im Vordergrund: Scan neu starten.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) Scanner.stop();
    else if ($('#s-scan').classList.contains('aktiv')) scan();
  });

  // Stempel aus einem anderen Tab sofort übernehmen (die Handykamera öffnet Stationen oft in einem neuen Tab)
  addEventListener('storage', e => {
    if (e.key !== SCHLUESSEL) return;
    daten = laden();
    fortschritt();
    if ($('#s-pass').classList.contains('aktiv') || $('#s-ende').classList.contains('aktiv') || $('#s-start').classList.contains('aktiv')) oben();
  });
  // Zurück in den Tab: Stand neu lesen
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    daten = laden();
    fortschritt();
    if ($('#s-pass').classList.contains('aktiv')) pass();
  });

  fortschritt();
  // Mit der Handykamera gescannt: Adresse endet auf #s=CODE
  const code = L.leseCode(location.hash);
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  const station = L.stationZuCode(R, code);
  if (station) {
    daten.gestartet = true; speichern();
    oben();
    oeffne(station);
  } else {
    oben();
  }
  // Schon geöffnet und dann eine andere Station mit der Handykamera gescannt
  addEventListener('hashchange', () => {
    const st = L.stationZuCode(R, L.leseCode(location.hash));
    history.replaceState(history.state, '', location.pathname + location.search);
    if (st) oeffne(st);
  });

  // ---------- Offline ----------
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.ready.then(() => {
      $('#bereit').textContent = 'Die Rallye ist geladen und läuft jetzt auch ohne Internet.';
    });
  }
})();
