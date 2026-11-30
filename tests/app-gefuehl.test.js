// Sichert das App-Gefühl ab, damit es bei Umbauten nicht wieder verloren geht.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');

describe('App-Gefühl', () => {
  it('verbietet Zoomen im Viewport', () => {
    expect(html).toMatch(/user-scalable=no/);
    expect(html).toMatch(/maximum-scale=1/);
    expect(html).toMatch(/viewport-fit=cover/);
  });
  it('lädt die Gestensperre', () => {
    expect(html).toMatch(/ruhig\.js/);
  });
  it('setzt overscroll-behavior nur auf html, nie auf body', () => {
    const body = css.match(/(^|\n)body\s*\{[^}]*\}/)?.[0] ?? '';
    expect(body).not.toMatch(/overscroll-behavior/);
    expect(css).toMatch(/html\s*\{[^}]*overscroll-behavior:\s*none/);
  });
  it('nutzt Ziffern mit fester Breite', () => {
    expect(css).toMatch(/tabular-nums/);
  });
  it('lädt nichts von fremden Servern', () => {
    expect(html).not.toMatch(/fonts\.googleapis|cdn\.|unpkg|jsdelivr/);
  });
  it('enthält keine Gedankenstriche im sichtbaren Text', () => {
    const sichtbar = html.replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->|<[^>]+>/g, ' ');
    expect(sichtbar).not.toMatch(/[–—]/);
  });
});
