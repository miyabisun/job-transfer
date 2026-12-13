import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const CANDIDATE_COMMANDS = [
  'chrome-headless-shell',
  'chromium',
  'chromium-browser',
  'google-chrome',
  'google-chrome-stable',
];

const CANDIDATE_PATHS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
];

function defaultIsExecutable(filePath) {
  try {
    fs.accessSync(filePath, fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function defaultWhich(command) {
  const pathEnv = process.env.PATH ?? '';
  for (const dir of pathEnv.split(path.delimiter)) {
    if (!dir) continue;
    const full = path.join(dir, command);
    if (defaultIsExecutable(full)) {
      return full;
    }
  }
  return null;
}

/**
 * Detects an available headless Chrome / Chromium executable.
 */
export function detectBrowser({
  env = process.env,
  isExecutable = defaultIsExecutable,
  which = defaultWhich,
} = {}) {
  if (env.CHROME_PATH && isExecutable(env.CHROME_PATH)) {
    return env.CHROME_PATH;
  }

  for (const cmd of CANDIDATE_COMMANDS) {
    const resolved = which(cmd);
    if (resolved) {
      return resolved;
    }
  }

  for (const candidate of CANDIDATE_PATHS) {
    if (isExecutable(candidate)) {
      return candidate;
    }
  }

  return null;
}

/**
 * Builds Chromium CLI flags for deterministic print-to-PDF rendering.
 */
export function buildPdfArgs(inputUrl, outputPdfPath) {
  return [
    '--headless',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--no-pdf-header-footer',
    `--print-to-pdf=${outputPdfPath}`,
    inputUrl,
  ];
}

/**
 * Prints an HTML file to PDF using the detected headless browser.
 */
export function printHtmlToPdf(htmlFilePath, outputPdfPath, { browserPath = detectBrowser() } = {}) {
  if (!browserPath) {
    throw new Error(
      'Headless Chrome/Chromium was not found. Install chrome-headless-shell, chromium, or google-chrome, or set CHROME_PATH.',
    );
  }

  const inputUrl = pathToFileURL(path.resolve(htmlFilePath)).href;
  const resolvedPdf = path.resolve(outputPdfPath);
  fs.mkdirSync(path.dirname(resolvedPdf), { recursive: true });

  execFileSync(browserPath, buildPdfArgs(inputUrl, resolvedPdf), {
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  return resolvedPdf;
}
