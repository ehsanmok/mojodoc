/**
 * Tests for llms.txt / llms-full.txt generation.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, mkdtempSync, existsSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parseJson } from '../packages/parser/src/index.js';
import { transform } from '../packages/transform/src/index.js';
import { buildLlmsTxt, buildLlmsFullTxt, render } from '../packages/renderer/src/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const json = readFileSync(resolve(__dirname, 'fixtures/nested.json'), 'utf-8');
const load = (opts: Parameters<typeof transform>[1] = {}) =>
  transform(parseJson(json), { name: 'demolib', description: 'Demo.', ...opts });

describe('llms.txt', () => {
  it('follows the llmstxt.org shape: H1, blockquote summary, link lists', () => {
    const txt = buildLlmsTxt(
      load({ llms: { summary: 'A demo library.', notes: 'Prefer Mojo 1.x.' } })
    );
    const lines = txt.split('\n');
    expect(lines[0]).toBe('# demolib');
    expect(lines[2]).toBe('> A demo library.');
    expect(txt).toContain('Prefer Mojo 1.x.');
    expect(txt).toContain(
      '- [demolib.net.tls.handshake](/demolib/net/tls/handshake/index.html): TLS 1.3'
    );
  });

  it('lists every module of every nested package', () => {
    const site = load();
    const txt = buildLlmsTxt(site);
    for (const mod of site.allModules.filter((m) => m.name !== '__init__')) {
      expect(txt).toContain(`/${mod.urlPath}/index.html`);
    }
  });

  it('uses the configured base URL so links can be absolute', () => {
    const txt = buildLlmsTxt(load({ baseUrl: 'https://example.com/demolib/' }));
    expect(txt).toContain('(https://example.com/demolib/demolib/net/tcp/index.html)');
  });
});

describe('llms-full.txt', () => {
  const txt = buildLlmsFullTxt(load());

  it('contains signatures, args, returns, raises and fields', () => {
    expect(txt).toContain('parse_ip(text: String) -> IpAddr');
    expect(txt).toContain('- `text`: `String` - The address text.');
    expect(txt).toContain('**Returns:** `IpAddr`');
    expect(txt).toContain('**Raises:** If the text is not a valid address.');
    expect(txt).toContain('- `octets`: `List[UInt8]`');
  });

  it('covers structs, traits, aliases and methods', () => {
    expect(txt).toContain('### struct TcpStream');
    expect(txt).toContain('### trait Handler');
    expect(txt).toContain('### alias DEFAULT_PORT');
    expect(txt).toContain('#### connect');
  });

  it('does not leak HTML', () => {
    expect(txt).not.toMatch(/<(p|code|span|div)[ >]/);
  });
});

describe('render', () => {
  it('writes llms files by default and skips them when disabled', async () => {
    const on = mkdtempSync(join(tmpdir(), 'mojodoc-llms-'));
    await render(load(), on);
    expect(existsSync(join(on, 'llms.txt'))).toBe(true);
    expect(existsSync(join(on, 'llms-full.txt'))).toBe(true);

    const off = mkdtempSync(join(tmpdir(), 'mojodoc-llms-'));
    await render(load({ llms: { enabled: false } }), off);
    expect(existsSync(join(off, 'llms.txt'))).toBe(false);
  });
});
