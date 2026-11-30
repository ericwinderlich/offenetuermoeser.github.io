// Spielt den Service Worker mit nachgestelltem Netz durch (langsam, offline, andere Seiten).
// Schützt vor „WebKitInternal:0“: nie eine Fehlerseite, nur weil das Netz langsam ist.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'fs';
import vm from 'vm';

const code = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

function seite({ gespeichert, ms, offline = false, pfad }) {
  const handler = {};
  const speicher = new Map(gespeichert ? [['index.html', 'GESPEICHERT']] : []);
  const kiste = {
    self: { addEventListener: (n, f) => { handler[n] = f; }, skipWaiting() {}, clients: { claim() {} } },
    location: { origin: 'https://x.de' }, URL, Promise, setTimeout: (...a) => setTimeout(...a),
    Response: { error: () => 'FEHLERSEITE' },
    caches: {
      match: async k => speicher.get(typeof k === 'string' ? k : new URL(k.url).pathname.slice(1)),
      open: async () => ({ put: async k => speicher.set(k, 'GESPEICHERT'), addAll: async () => {} }),
      keys: async () => [],
    },
    fetch: () => new Promise((ja, nein) => setTimeout(() => (offline ? nein(new Error('offline')) : ja({ ok: true, clone() { return this; }, wert: 'NETZ' })), ms)),
  };
  vm.runInNewContext(code, kiste);
  let ergebnis;
  handler.fetch({ request: { method: 'GET', mode: 'navigate', url: 'https://x.de' + pfad }, respondWith: p => { ergebnis = Promise.resolve(p).then(r => (typeof r === 'object' ? r.wert : r), () => 'ABGELEHNT'); } });
  return ergebnis;
}

describe('Service Worker', () => {
  afterEach(() => vi.useRealTimers());
  const nach = async (p, ms) => { await vi.advanceTimersByTimeAsync(ms); return p; };

  it('wartet beim ersten Öffnen auf langsames Netz statt eine Fehlerseite zu zeigen', async () => {
    vi.useFakeTimers();
    expect(await nach(seite({ gespeichert: false, ms: 5000, pfad: '/' }), 6000)).toBe('NETZ');
  });
  it('nimmt nach 3 s die gespeicherte App, wenn das Netz langsam ist', async () => {
    vi.useFakeTimers();
    expect(await nach(seite({ gespeichert: true, ms: 5000, pfad: '/' }), 3100)).toBe('GESPEICHERT');
  });
  it('nimmt bei schnellem Netz die frische Seite', async () => {
    vi.useFakeTimers();
    expect(await nach(seite({ gespeichert: true, ms: 100, pfad: '/index.html' }), 200)).toBe('NETZ');
  });
  it('läuft offline aus dem Speicher', async () => {
    vi.useFakeTimers();
    expect(await nach(seite({ gespeichert: true, ms: 100, offline: true, pfad: '/' }), 200)).toBe('GESPEICHERT');
  });
  it('zeigt bei anderen Seiten nie die gespeicherte Startseite', async () => {
    vi.useFakeTimers();
    expect(await nach(seite({ gespeichert: true, ms: 5000, pfad: '/formular.html' }), 6000)).toBe('NETZ');
  });
});
