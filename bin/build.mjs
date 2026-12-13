#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite, parseCliArgs } from '../src/build.mjs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = parseCliArgs(process.argv.slice(2));

const { dataDir, outputs } = buildSite({
  projectRoot,
  dataDir: args.dataDir,
  outDir: args.outDir,
  now: args.date ?? new Date(),
});

console.log(`Built HTML from ${path.relative(projectRoot, dataDir) || dataDir}:`);
console.log(`  - ${path.relative(projectRoot, outputs.index)}`);
console.log(`  - ${path.relative(projectRoot, outputs.resume)}`);
console.log(`  - ${path.relative(projectRoot, outputs.decisionAcceptance)}`);
