/**
 * Tests for site-wide navigation and nested package pages.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parseJson } from '../packages/parser/src/index.js';
import { transform, isOnPath } from '../packages/transform/src/index.js';
import {
  layoutTemplate,
  navTreeHtml,
  packageIndexTemplate,
} from '../packages/renderer/src/templates.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const load = () =>
  transform(parseJson(readFileSync(resolve(__dirname, 'fixtures/nested.json'), 'utf-8')), {
    baseUrl: '/',
  });

describe('nav tree', () => {
  it('nests subpackages under their parent, sorted by name', () => {
    const site = load();
    const root = site.navTree[0];
    expect(root.children.map((c) => c.name)).toEqual(['errors', 'http', 'net']);
    const net = root.children.find((c) => c.name === 'net')!;
    expect(net.children.map((c) => c.name)).toEqual(['address', 'tcp', 'tls']);
    expect(net.children.find((c) => c.name === 'tls')!.children[0].urlPath).toBe(
      'demolib/net/tls/handshake'
    );
  });

  it('isOnPath matches self and ancestors only', () => {
    const node = { urlPath: 'demolib/net' } as never;
    expect(isOnPath(node, 'demolib/net')).toBe(true);
    expect(isOnPath(node, 'demolib/net/tcp')).toBe(true);
    expect(isOnPath(node, 'demolib/network')).toBe(false);
    expect(isOnPath(node, 'demolib/http')).toBe(false);
  });

  it('expands ancestors of the current page and marks it current', () => {
    const site = load();
    const html = navTreeHtml(site.navTree, 'demolib/net/tls/handshake', '/');
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(html).toContain('<details open data-nav="demolib/net/tls">');
    expect(html).toContain('<details open data-nav="demolib/net">');
    expect(html).toContain('<details data-nav="demolib/http">');
  });

  it('is rendered in the page layout', () => {
    const site = load();
    const html = layoutTemplate('<p>x</p>', site, 'demolib/net');
    expect(html).toContain('class="site-nav"');
    expect(html).toContain('href="/demolib/net/tcp/index.html"');
  });
});

describe('package pages', () => {
  it('list modules and subpackages even when a public API exists', () => {
    const site = load();
    const net = site.rootPackage.subpackages.find((p) => p.name === 'net')!;
    net.publicApi = [
      {
        title: 'Public API',
        items: [
          {
            kind: 'struct',
            name: 'IpAddr',
            sourceModule: 'address',
            urlPath: 'demolib/net/address',
            anchor: 'ipaddr',
            summary: '',
          },
        ],
      },
    ];
    const html = packageIndexTemplate(net, '/', 'demolib');
    expect(html).toContain('href="address/index.html"');
    expect(html).toContain('href="tls/index.html"');
  });

  it('renders a breadcrumb for nested packages', () => {
    const site = load();
    const tls = site.rootPackage.subpackages.find((p) => p.name === 'net')!.subpackages[0];
    const html = packageIndexTemplate(tls, '/', 'demolib/net');
    expect(html).toContain('<a href="/demolib/index.html">demolib</a>');
    expect(html).toContain('<a href="/demolib/net/index.html">net</a>');
    expect(html).toContain('breadcrumb-current">tls');
  });
});
