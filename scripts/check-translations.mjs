#!/usr/bin/env node
/**
 * Fails when UI text has no Turkish translation, when a translation's `{0}` slots don't match the
 * English, or when a screen has text that isn't wrapped in t() / tx(). The web and mobile apps
 * share this script and translations.tr.ts: keep both copies identical.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import ts from 'typescript';

const root = resolve(import.meta.dirname, '..');
/** Names, and text shown in both languages on purpose. */
const UNTRANSLATED = new Set(['KNO', 'KNO.', 'Privacy · Gizlilik', 'Language / Dil', 'ABC234']);
const SPOKEN = new Set(['aria-label', 'accessibilityLabel', 'placeholder', 'title', 'label', 'hint', 'alt']);
const hasWords = (text) => /\p{L}{2}/u.test(text);

const files = (await readdir(join(root, 'src'), { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name) && !entry.name.includes('.test.'))
  .map((entry) => join(entry.parentPath, entry.name));
const parse = async (path) => ts.createSourceFile(path, await readFile(path, 'utf8'), ts.ScriptTarget.Latest, true, path.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);

const problems = [];
const dictionary = new Map();
const dictionaryPath = files.find((path) => path.endsWith('translations.tr.ts'));
(function visit(node) {
  if (ts.isPropertyAssignment(node) && ts.isStringLiteralLike(node.initializer)) dictionary.set(node.name.text, node.initializer.text);
  ts.forEachChild(node, visit);
})(await parse(dictionaryPath));

const slots = (text) => [...new Set(text.match(/\{\d+\}/g) ?? [])].sort().join(' ');
for (const [english, turkish] of dictionary) {
  if (!turkish.trim()) problems.push(`empty translation: ${JSON.stringify(english)}`);
  if (slots(english) !== slots(turkish)) problems.push(`different {0} slots: ${JSON.stringify(english)} → ${JSON.stringify(turkish)}`);
}

const used = new Set();
for (const path of files) {
  const source = await parse(path);
  // Only screens on this translation system; the web's old flag game has its own.
  if (!/from '[^']*\/translate'/.test(source.text)) continue;
  const at = (node) => `${relative(root, path)}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
  (function visit(node) {
    if (ts.isCallExpression(node) && /^(t|tx)$/.test(node.expression.getText())) {
      const key = node.arguments[0];
      if (key && ts.isStringLiteralLike(key)) {
        used.add(key.text);
        if (!dictionary.has(key.text)) problems.push(`${at(node)} no Turkish for ${JSON.stringify(key.text)}`);
      }
    }
    if (ts.isJsxText(node) && hasWords(node.text) && !UNTRANSLATED.has(node.text.trim())) problems.push(`${at(node)} not wrapped in t(): ${JSON.stringify(node.text.trim())}`);
    if (ts.isJsxAttribute(node) && SPOKEN.has(node.name.getText()) && node.initializer && ts.isStringLiteral(node.initializer)) {
      if (hasWords(node.initializer.text) && !UNTRANSLATED.has(node.initializer.text)) problems.push(`${at(node)} ${node.name.getText()} not wrapped in t(): ${JSON.stringify(node.initializer.text)}`);
    }
    ts.forEachChild(node, visit);
  })(source);
}

if (problems.length) {
  console.error(`Translation problems:\n${problems.map((problem) => `  - ${problem}`).join('\n')}`);
  process.exit(1);
}
console.log(`Turkish is complete: ${used.size} texts used here, ${dictionary.size} in the shared dictionary.`);
