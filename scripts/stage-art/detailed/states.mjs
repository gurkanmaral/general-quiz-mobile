// What each scene of stages.tsx answers at every step, for paint.html.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const app = new URL('../../../', import.meta.url); const ts = createRequire(new URL('package.json', app))('typescript');
const src = readFileSync(new URL('src/components/reveal/stages.tsx', app), 'utf8');
const js = ts.transpile(src.slice(src.indexOf('const number ='), src.indexOf('export function StageScene')), { target: 'es2022' });
const scenes = new Function('t', 'LOCALE', js + ';return SCENES')((k) => k, 'en'); const out = {};
for (const [name, make] of Object.entries(scenes)) { const { control: c, values } = make(); const lo = c.min ?? 0, hi = c.max ?? c.labels.length - 1, step = hi - lo > 500 ? 300 : 1; out[name] = []; for (let v = lo; v < hi; v += step) out[name].push(values(v)); out[name].push(values(hi)); }
process.stdout.write(JSON.stringify(out));
