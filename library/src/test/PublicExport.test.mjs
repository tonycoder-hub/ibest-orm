/**
 * Host unit check: public Index / ets-next must not export library tests.
 * Run: node library/src/test/PublicExport.test.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const libraryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const PUBLIC_ENTRIES = [
  path.join(libraryRoot, 'Index.ets'),
  path.join(libraryRoot, 'src/main/ets-next/index.ts')
];

const FORBIDDEN_EXPORT_NAMES = [
  'runAllTests',
  'getTestStats',
  'runAllIntegrationTests',
  'runIntegrationTests',
  'runPerformanceTests',
  'runRelationTests',
  'getRelationTestStats',
  'runUtilsTests',
  'TestSuite',
  'TestStats',
  'TestResult',
  'RelationTestSuite',
  'RelationTestStats',
  'RelationTestResult',
  'IntegrationTestStats',
  'PerformanceResult'
];

const FORBIDDEN_SOURCE_PATTERNS = [
  /from\s+['"]\.\/__tests__/,
  /from\s+['"]\.\/__tests__\//,
  /from\s+['"][^'"]*__tests__[^'"]*['"]/,
  /export\s+\*\s+from\s+['"][^'"]*__tests__/,
  /export\s+\{[^}]*\brunAllTests\b/
];

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

function collectExportNames(source) {
  const names = new Set();
  const exportStar = /export\s+\*\s+from\s+['"]([^'"]+)['"]/g;
  const exportList = /export\s+(?:type\s+)?\{([^}]+)\}/g;
  const exportDecl = /export\s+(?:async\s+)?(?:function|class|const|let|var|enum|type|interface)\s+([A-Za-z_][A-Za-z0-9_]*)/g;

  let match;
  while ((match = exportList.exec(source)) !== null) {
    for (const part of match[1].split(',')) {
      const tokens = part.trim().split(/\s+as\s+/);
      const exported = (tokens[1] || tokens[0] || '').trim();
      if (exported) {
        names.add(exported);
      }
    }
  }
  while ((match = exportDecl.exec(source)) !== null) {
    names.add(match[1]);
  }
  while ((match = exportStar.exec(source)) !== null) {
    names.add(`* from ${match[1]}`);
  }
  return names;
}

const errors = [];

for (const file of PUBLIC_ENTRIES) {
  if (!fs.existsSync(file)) {
    errors.push(`missing public entry: ${file}`);
    continue;
  }
  const raw = fs.readFileSync(file, 'utf8');
  const source = stripComments(raw);
  const rel = path.relative(libraryRoot, file);

  for (const pattern of FORBIDDEN_SOURCE_PATTERNS) {
    if (pattern.test(source)) {
      errors.push(`${rel} matches forbidden pattern ${pattern}`);
    }
  }

  const exported = collectExportNames(source);
  for (const name of FORBIDDEN_EXPORT_NAMES) {
    if (exported.has(name)) {
      errors.push(`${rel} exports ${name}`);
    }
    const ident = new RegExp(`\\b${name}\\b`);
    if (ident.test(source)) {
      errors.push(`${rel} mentions ${name} in the public entry`);
    }
  }
}

const leakedMainTests = path.join(libraryRoot, 'src/main/ets-next/__tests__');
if (fs.existsSync(leakedMainTests)) {
  errors.push('src/main/ets-next/__tests__ must not exist in the public source tree');
}

if (errors.length > 0) {
  console.error('Public entry export check failed:');
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log('PASS public Index / ets-next entry does not export runAllTests or test suites');
