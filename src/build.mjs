import fs from 'node:fs';
import path from 'node:path';
import { loadDecisionAcceptanceData, loadResumeData, resolveDataDir } from './data.mjs';
import { renderDecisionAcceptanceHtml } from './render-decision-acceptance.mjs';
import { renderIndexHtml } from './render-index.mjs';
import { renderResumeHtml } from './render-resume.mjs';

/**
 * Generates static HTML files (index.html, resume.html, decision-acceptance.html) into outDir.
 */
export function buildSite({
  projectRoot,
  dataDir,
  outDir = path.join(projectRoot, 'dist'),
  now = new Date(),
}) {
  const resolvedDataDir = resolveDataDir(projectRoot, dataDir);
  const resolvedOutDir = path.resolve(outDir);
  fs.mkdirSync(resolvedOutDir, { recursive: true });

  const resumeHtml = renderResumeHtml(loadResumeData(resolvedDataDir), { now });
  const decisionHtml = renderDecisionAcceptanceHtml(
    loadDecisionAcceptanceData(resolvedDataDir),
    { now },
  );
  const indexHtml = renderIndexHtml({
    resumeHref: 'resume.html',
    decisionHref: 'decision-acceptance.html',
    dataLabel: path.relative(projectRoot, resolvedDataDir) || resolvedDataDir,
  });

  const outputs = {
    index: path.join(resolvedOutDir, 'index.html'),
    resume: path.join(resolvedOutDir, 'resume.html'),
    decisionAcceptance: path.join(resolvedOutDir, 'decision-acceptance.html'),
  };

  fs.writeFileSync(outputs.index, indexHtml, 'utf8');
  fs.writeFileSync(outputs.resume, resumeHtml, 'utf8');
  fs.writeFileSync(outputs.decisionAcceptance, decisionHtml, 'utf8');

  return { dataDir: resolvedDataDir, outDir: resolvedOutDir, outputs };
}

/**
 * Parses simple --flag value CLI arguments.
 */
export function parseCliArgs(argv) {
  const result = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--data' && argv[i + 1]) {
      result.dataDir = argv[++i];
    } else if (arg === '--out' && argv[i + 1]) {
      result.outDir = argv[++i];
    } else if (arg === '--date' && argv[i + 1]) {
      result.date = argv[++i];
    } else if (arg === '--port' && argv[i + 1]) {
      result.port = Number(argv[++i]);
    }
  }
  return result;
}
