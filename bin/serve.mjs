#!/usr/bin/env node
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCliArgs } from '../src/build.mjs';
import { loadDecisionAcceptanceData, loadResumeData, resolveDataDir } from '../src/data.mjs';
import { renderDecisionAcceptanceHtml } from '../src/render-decision-acceptance.mjs';
import { renderIndexHtml } from '../src/render-index.mjs';
import { renderResumeHtml } from '../src/render-resume.mjs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = parseCliArgs(process.argv.slice(2));
const port = args.port ?? Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';

export function createPreviewServer({ dataDir, now } = {}) {
  return http.createServer((req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      const resolvedDataDir = resolveDataDir(projectRoot, dataDir);
      const currentDate = now ?? new Date();

      if (url.pathname === '/' || url.pathname === '/index.html') {
        const html = renderIndexHtml({
          resumeHref: '/resume',
          decisionHref: '/decision-acceptance',
          dataLabel: path.relative(projectRoot, resolvedDataDir) || resolvedDataDir,
        });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
        return;
      }

      if (url.pathname === '/resume' || url.pathname === '/resume.html') {
        const html = renderResumeHtml(loadResumeData(resolvedDataDir), { now: currentDate });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
        return;
      }

      if (
        url.pathname === '/decision-acceptance' ||
        url.pathname === '/decision-acceptance.html' ||
        url.pathname === '/decision'
      ) {
        const html = renderDecisionAcceptanceHtml(
          loadDecisionAcceptanceData(resolvedDataDir),
          { now: currentDate },
        );
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
        return;
      }

      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`Internal Server Error: ${error.message}`);
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createPreviewServer({ dataDir: args.dataDir, now: args.date });
  server.listen(port, host, () => {
    const dataLabel = path.relative(projectRoot, resolveDataDir(projectRoot, args.dataDir));
    console.log(`Preview server running at http://${host}:${port}/ (data: ${dataLabel})`);
  });
}
