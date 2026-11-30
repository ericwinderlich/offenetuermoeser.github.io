/* Gemeinsamer Ablauf aller Entwürfe: Start, Übersicht, Scannen, Aufgabe, Ziel.
   Jeder Entwurf liefert nur sein Aussehen (zeichnePlan, belohnung, zeichneEnde, texte). */
(function () {
  const S = window.STATIONEN;
  const $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = t => t.trim().toUpperCase().replace(/\s+/g, '');

  window.Rallye = {
    init(opt) {
      const key = 'rallye-entwurf-' + opt.schluessel;
      const geladen = JSON.parse(localStorage.getItem(key) || 'null');
      const erledigt = new Set(geladen?.erledigt || []);
      let gestartet = !!geladen;
      const speichern = () => localStorage.setItem(key, JSON.stringify({ erledigt: [...erledigt] }));
      const T = opt.texte;

      function zeige(id) {
        document.querySelectorAll('.schirm').forEach(s => s.classList.toggle('aktiv', s.id === id));
        window.scrollTo(0, 0);
      }
      function fortschritt() {
        document.querySelectorAll('[data-fortschritt]').forEach(e => { e.textContent = `${erledigt.size} von ${S.length}`; });
        document.querySelectorAll('[data-zahl]').forEach(e => { e.textContent = erledigt.size; });
        document.querySelectorAll('[data-gesamt]').forEach(e => { e.textContent = S.length; });
      }
      function plan() {
        if (erledigt.size === S.length) return ende();
        opt.zeichnePlan($('#plan'), erledigt);
        fortschritt();
        zeige('s-plan');
      }
      function ende() {
        opt.zeichneEnde($('#ende'), erledigt);
        fortschritt();
        zeige('s-ende');
      }

      // Scannen (im Entwurf simuliert: Station antippen)
      function scan() {
        const liste = $('#scan-liste');
        liste.innerHTML = S.map(st => `<button type="button" data-st="${st.id}">${esc(st.name)}</button>`).join('')
          + `<button type="button" data-alle>Alle erledigen</button>`;
        zeige('s-scan');
      }
      $('#scan-liste').addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.hasAttribute('data-alle')) { S.forEach(st => erledigt.add(st.id)); speichern(); return ende(); }
        oeffne(S.find(st => st.id === b.dataset.st));
      });

      // Aufgabe
      function kopf(st) {
        return `<div class="a-kopf"><div class="a-ort">${st.raum === 'Halle' ? 'Sporthalle' : 'Raum ' + st.raum} · ${esc(st.etage === 'Halle' ? 'Halle' : st.etage)}</div><h2 class="a-name">${esc(st.name)}</h2></div>`;
      }
      function oeffne(st) {
        const el = $('#aufgabe');
        if (erledigt.has(st.id)) {
          el.innerHTML = kopf(st) + `<p class="a-text">${esc(T.schon)}</p><div class="a-lohn"></div>`;
          opt.belohnung(el.querySelector('.a-lohn'), st, false);
          weiterKnopf(el);
          return zeige('s-aufgabe');
        }
        let feld = '';
        if (st.typ === 'frage') {
          feld = `<div class="a-antworten">${st.antworten.map((a, i) => `<button type="button" class="antwort" data-i="${i}">${esc(a)}</button>`).join('')}</div>`;
        } else if (st.typ === 'wort') {
          feld = `<form class="a-wort" autocomplete="off"><input name="w" placeholder="Lösungswort" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done"><button type="submit" class="haupt">Prüfen</button></form>
            <p class="entwurf-tipp">Im Entwurf heißt das Wort ${esc(st.loesung)}.</p>`;
        } else {
          feld = `<label class="knopf haupt">Foto aufnehmen<input type="file" accept="image/*" capture="environment" hidden></label>
            <p class="entwurf-tipp">Im Entwurf zählt jedes Foto. Es bleibt nur auf deinem Handy.</p>`;
        }
        el.innerHTML = kopf(st) + `<p class="a-text">${esc(st.text)}</p>${feld}<p class="a-rueck" aria-live="polite"></p><div class="a-lohn"></div>`;
        const rueck = el.querySelector('.a-rueck');
        const geschafft = () => {
          erledigt.add(st.id); speichern(); fortschritt();
          el.querySelectorAll('.a-antworten, .a-wort, label.knopf, .entwurf-tipp').forEach(x => x.remove());
          rueck.textContent = '';
          opt.belohnung(el.querySelector('.a-lohn'), st, true);
          weiterKnopf(el);
        };
        if (st.typ === 'frage') {
          el.querySelector('.a-antworten').addEventListener('click', e => {
            const b = e.target.closest('.antwort');
            if (!b || b.disabled) return;
            if (+b.dataset.i === st.richtig) return geschafft();
            // Kein Punktabzug, aber kurze Pause gegen Durchprobieren
            b.classList.add('falsch'); b.disabled = true;
            const rest = [...el.querySelectorAll('.antwort:not(.falsch)')];
            rest.forEach(x => { x.disabled = true; });
            let s = 3;
            const tick = () => {
              if (s === 0) { rest.forEach(x => { x.disabled = false; }); rueck.textContent = T.falsch; return; }
              rueck.textContent = `${T.falsch} Noch ${s} Sekunden.`; s--; setTimeout(tick, 1000);
            };
            tick();
          });
        } else if (st.typ === 'wort') {
          el.querySelector('.a-wort').addEventListener('submit', e => {
            e.preventDefault();
            const inp = e.target.w;
            if (!inp.value.trim()) return inp.focus();
            if (norm(inp.value) === norm(st.loesung)) { inp.blur(); return geschafft(); }
            rueck.textContent = T.falschWort;
            inp.classList.remove('wackeln'); void inp.offsetWidth; inp.classList.add('wackeln');
          });
        } else {
          el.querySelector('input[type=file]').addEventListener('change', e => {
            const f = e.target.files[0];
            if (!f) return;
            geschafft();
            const img = document.createElement('img');
            img.className = 'a-foto'; img.alt = 'Dein Foto';
            img.src = URL.createObjectURL(f);
            el.querySelector('.a-lohn').after(img);
          });
        }
        zeige('s-aufgabe');
      }
      function weiterKnopf(el) {
        const fertig = erledigt.size === S.length;
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'haupt weiter';
        b.textContent = fertig ? T.zumZiel : T.weiter;
        b.addEventListener('click', plan);
        el.append(b);
      }

      // Uhr auf dem Ziel-Bildschirm: zeigt, dass es kein Bildschirmfoto ist
      setInterval(() => {
        const t = new Date().toLocaleTimeString('de-DE');
        document.querySelectorAll('[data-uhr]').forEach(e => { e.textContent = t; });
      }, 1000);

      document.querySelectorAll('[data-los]').forEach(b => b.addEventListener('click', () => { gestartet = true; speichern(); plan(); }));
      document.querySelectorAll('[data-scan]').forEach(b => b.addEventListener('click', scan));
      document.querySelectorAll('[data-zurueck]').forEach(b => b.addEventListener('click', plan));
      document.querySelectorAll('[data-neu]').forEach(b => b.addEventListener('click', () => {
        localStorage.removeItem(key); location.reload();
      }));

      fortschritt();
      if (gestartet) plan(); else zeige('s-start');
    },
  };
})();
