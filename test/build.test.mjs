import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite } from '../src/build.mjs';
import { createPreviewServer } from '../bin/serve.mjs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('buildSite', () => {
  it('writes standalone HTML files into the output directory using data-template', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'job-transfer-build-'));
    try {
      const result = buildSite({
        projectRoot,
        dataDir: path.join(projectRoot, 'data-template'),
        outDir: tmpDir,
        now: '2026-04-05',
      });

      assert.ok(fs.existsSync(result.outputs.index));
      assert.ok(fs.existsSync(result.outputs.resume));
      assert.ok(fs.existsSync(result.outputs.decisionAcceptance));

      const resumeHtml = fs.readFileSync(result.outputs.resume, 'utf8');
      assert.match(resumeHtml, /就活 太郎/);
      assert.match(resumeHtml, /2026年 4月 5日現在/);

      const decisionHtml = fs.readFileSync(result.outputs.decisionAcceptance, 'utf8');
      assert.match(decisionHtml, /株式会社サンプル/);
      assert.match(decisionHtml, /内定承諾書/);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('createPreviewServer', () => {
  it('serves /, /resume, /decision-acceptance, and 404 for unknown paths', async () => {
    const server = createPreviewServer({
      dataDir: path.join(projectRoot, 'data-template'),
      now: '2026-04-05',
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    const base = `http://127.0.0.1:${port}`;

    try {
      const indexRes = await fetch(`${base}/`);
      assert.equal(indexRes.status, 200);
      assert.match(await indexRes.text(), /履歴書（厚生労働省様式例）/);

      const resumeRes = await fetch(`${base}/resume`);
      assert.equal(resumeRes.status, 200);
      assert.match(await resumeRes.text(), /就活 太郎/);

      const decisionRes = await fetch(`${base}/decision-acceptance`);
      assert.equal(decisionRes.status, 200);
      assert.match(await decisionRes.text(), /内定承諾書/);

      const notFoundRes = await fetch(`${base}/does-not-exist`);
      assert.equal(notFoundRes.status, 404);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
