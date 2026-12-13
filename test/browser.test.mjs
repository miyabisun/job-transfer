import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildPdfArgs, detectBrowser } from '../src/browser.mjs';

describe('detectBrowser', () => {
  it('prefers CHROME_PATH environment override when executable exists', () => {
    const found = detectBrowser({
      env: { CHROME_PATH: '/custom/chrome' },
      isExecutable: (p) => p === '/custom/chrome',
      which: () => null,
    });
    assert.equal(found, '/custom/chrome');
  });

  it('detects chrome-headless-shell before chromium or google-chrome', () => {
    const found = detectBrowser({
      env: {},
      isExecutable: () => false,
      which: (cmd) => (cmd === 'chrome-headless-shell' ? '/usr/local/bin/chrome-headless-shell' : '/usr/bin/chromium'),
    });
    assert.equal(found, '/usr/local/bin/chrome-headless-shell');
  });

  it('falls back to chromium when chrome-headless-shell is unavailable', () => {
    const found = detectBrowser({
      env: {},
      isExecutable: () => false,
      which: (cmd) => (cmd === 'chromium' ? '/usr/bin/chromium' : null),
    });
    assert.equal(found, '/usr/bin/chromium');
  });

  it('returns null when no supported browser is found', () => {
    const found = detectBrowser({
      env: {},
      isExecutable: () => false,
      which: () => null,
    });
    assert.equal(found, null);
  });
});

describe('buildPdfArgs', () => {
  it('builds headless print-to-pdf arguments without header/footer', () => {
    const args = buildPdfArgs('file:///tmp/resume.html', '/tmp/resume.pdf');
    assert.ok(args.includes('--headless'));
    assert.ok(args.includes('--no-pdf-header-footer'));
    assert.ok(args.includes('--print-to-pdf=/tmp/resume.pdf'));
    assert.equal(args.at(-1), 'file:///tmp/resume.html');
  });
});
