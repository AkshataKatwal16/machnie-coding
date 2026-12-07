// Validates every question folder: meta.json shape + starter/solution compile with Babel.
import fs from 'node:fs';
import path from 'node:path';
import Babel from '@babel/standalone';

const root = path.resolve('src/questions');
const only = process.argv.slice(2); // optional: q01 q02 ...
const dirs = fs.readdirSync(root).filter((d) => /^q\d{2}$/.test(d) && (!only.length || only.includes(d))).sort();
const ALLOWED = ['react', 'react-dom', 'react-dom/client', 'react-router-dom'];
let errors = 0;
const fail = (d, msg) => { errors++; console.log(`✗ ${d}: ${msg}`); };

for (const d of dirs) {
  const dir = path.join(root, d);
  const metaPath = path.join(dir, 'meta.json');
  if (!fs.existsSync(metaPath)) { fail(d, 'missing meta.json'); continue; }
  let meta;
  try { meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')); } catch (e) { fail(d, 'bad JSON ' + e.message); continue; }
  for (const k of ['id', 'title', 'level', 'concepts', 'description', 'requirements', 'edgeCases', 'hints']) {
    if (meta[k] === undefined) fail(d, `meta missing "${k}"`);
  }
  if (meta.id !== Number(d.slice(1))) fail(d, `meta.id ${meta.id} != folder`);
  if (!['basic', 'intermediate', 'advanced'].includes(meta.level)) fail(d, 'bad level');
  for (const f of ['starter.jsx', 'solution.jsx']) {
    const p = path.join(dir, f);
    if (!fs.existsSync(p)) { fail(d, `missing ${f}`); continue; }
    const src = fs.readFileSync(p, 'utf8');
    try {
      const out = Babel.transform(src, { filename: f, presets: ['react'], plugins: ['transform-modules-commonjs'] }).code;
      if (!/exports\.default\s*=/.test(out)) fail(d, `${f} has no default export`);
      for (const m of out.matchAll(/require\("([^"]+)"\)/g)) {
        if (!ALLOWED.includes(m[1]) && !m[1].endsWith('.css')) fail(d, `${f} imports unsupported module "${m[1]}"`);
      }
    } catch (e) { fail(d, `${f} compile error: ${e.message.split('\n')[0]}`); }
  }
  if (!fs.existsSync(path.join(dir, 'styles.css'))) fail(d, 'missing styles.css');
}
console.log(errors ? `\n${errors} problem(s) in ${dirs.length} folders` : `✓ ${dirs.length} question folders OK`);
process.exit(errors ? 1 : 0);
