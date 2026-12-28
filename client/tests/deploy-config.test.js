import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { describe, it } from 'node:test';

const read = (relative) => fs.readFileSync(new URL(relative, import.meta.url), 'utf8');

describe('vercel.json deployment config', () => {
  const config = JSON.parse(read('../vercel.json'));
  const csp = config.headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value;

  it('allows exactly the inline theme script in index.html (hash must match; browsers hash with LF newlines)', () => {
    const html = read('../index.html');
    const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)];
    assert.equal(inline.length, 1, 'index.html must contain a single inline script');
    const hash = `sha256-${crypto.createHash('sha256').update(inline[0][1].replace(/\r\n/g, '\n')).digest('base64')}`;
    assert.ok(csp.includes(`'${hash}'`), `Update the script-src hash in vercel.json to '${hash}'`);
    assert.equal(csp.includes("'unsafe-inline'", csp.indexOf('script-src')) && /script-src[^;]*'unsafe-inline'/.test(csp), false);
  });

  it('proxies /api and the sitemap to the backend before the SPA fallback', () => {
    const sources = config.rewrites.map((r) => r.source);
    assert.deepEqual(sources, ['/api/:path*', '/sitemap.xml', '/(.*)']);
    assert.match(config.rewrites[0].destination, /^https:\/\/.+\/api\/:path\*$/);
  });
});
