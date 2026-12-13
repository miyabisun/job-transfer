#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite, parseCliArgs } from '../src/build.mjs';
import { detectBrowser, printHtmlToPdf } from '../src/browser.mjs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = parseCliArgs(process.argv.slice(2));

const browserPath = detectBrowser();
if (!browserPath) {
  console.error(
    'Error: Headless Chrome/Chromium not found. Install chrome-headless-shell, chromium, or google-chrome, or set CHROME_PATH.',
  );
  process.exit(1);
}

const { outDir, outputs } = buildSite({
  projectRoot,
  dataDir: args.dataDir,
  outDir: args.outDir,
  now: args.date ?? new Date(),
});

const resumePdf = printHtmlToPdf(outputs.resume, path.join(outDir, 'resume.pdf'), { browserPath });
const decisionPdf = printHtmlToPdf(
  outputs.decisionAcceptance,
  path.join(outDir, 'decision-acceptance.pdf'),
  { browserPath },
);

console.log(`Generated PDFs using ${browserPath}:`);
console.log(`  - ${path.relative(projectRoot, resumePdf)}`);
console.log(`  - ${path.relative(projectRoot, decisionPdf)}`);
