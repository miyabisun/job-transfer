import fs from 'node:fs';
import path from 'node:path';

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

/**
 * Resolves the active data directory.
 * Priority: explicit argument > DATA_DIR env > ./data (if exists) > ./data-template.
 */
export function resolveDataDir(projectRoot, explicitDir) {
  if (explicitDir) {
    return path.resolve(explicitDir);
  }
  if (process.env.DATA_DIR) {
    return path.resolve(process.env.DATA_DIR);
  }
  const userDataDir = path.join(projectRoot, 'data');
  if (fs.existsSync(userDataDir)) {
    return userDataDir;
  }
  return path.join(projectRoot, 'data-template');
}

function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) {
    if (fallback !== undefined) {
      return fallback;
    }
    throw new Error(`Required data file not found: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function loadPhotoDataUri(dataDir) {
  for (const name of ['photo.jpg', 'photo.jpeg', 'photo.png', 'photo.webp']) {
    const filePath = path.join(dataDir, name);
    if (fs.existsSync(filePath)) {
      const ext = path.extname(name).toLowerCase();
      const mime = MIME_BY_EXT[ext] ?? 'image/jpeg';
      const base64 = fs.readFileSync(filePath).toString('base64');
      return `data:${mime};base64,${base64}`;
    }
  }
  return '';
}

/**
 * Loads all JSON data files and optional portrait photo for resume generation.
 */
export function loadResumeData(dataDir) {
  return {
    personal: readJson(path.join(dataDir, 'personal.json')),
    histories: readJson(path.join(dataDir, 'histories.json'), []),
    licenses: readJson(path.join(dataDir, 'licenses.json'), []),
    requests: readJson(path.join(dataDir, 'requests.json'), {}),
    photoDataUri: loadPhotoDataUri(dataDir),
  };
}

/**
 * Loads all JSON data files for decision acceptance letter generation.
 */
export function loadDecisionAcceptanceData(dataDir) {
  return {
    personal: readJson(path.join(dataDir, 'personal.json')),
    target: readJson(path.join(dataDir, 'target.json')),
    seasonalGreetings: readJson(path.join(dataDir, 'seasonal_greetings.json'), {}),
  };
}
