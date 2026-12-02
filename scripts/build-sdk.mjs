import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcEntry = path.join(rootDir, 'src', 'index.ts');
const typesFile = path.join(rootDir, 'types', 'config-studio.d.ts');
const distDir = path.join(rootDir, 'dist');

fs.mkdirSync(distDir, { recursive: true });

await Promise.all([
  build({
    entryPoints: [srcEntry],
    outfile: path.join(distDir, 'index.js'),
    bundle: false,
    format: 'cjs',
    platform: 'neutral',
    target: 'es2020',
  }),
  build({
    entryPoints: [srcEntry],
    outfile: path.join(distDir, 'index.mjs'),
    bundle: false,
    format: 'esm',
    platform: 'neutral',
    target: 'es2020',
  }),
]);

// Emit declaration for src/index.ts and append it after types/config-studio.d.ts
// so dist/index.d.ts is 100% self-contained under both CommonJS and NodeNext resolution.
const srcCode = fs.readFileSync(srcEntry, 'utf8');
const emitted = ts.transpileDeclaration(srcCode, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.ESNext,
    declaration: true,
    strict: true,
  },
});

const apiDts = emitted.outputText
  .replace(/^\/\/\/\s*<reference[^>]*>\r?\n/gm, '')
  .replace(/^import type \{[^}]+\} from ['"]\.\.\/types\/config-studio['"];\r?\n?/gm, '')
  .trim();

const baseTypes = fs.readFileSync(typesFile, 'utf8').trim();
const combinedDts = `${baseTypes}\n\n${apiDts}\n`;
fs.writeFileSync(path.join(distDir, 'index.d.ts'), combinedDts, 'utf8');

console.log('[SDK] Built dist/index.js, dist/index.mjs, and dist/index.d.ts cleanly.');
