// Validates every React Native question folder (src/rn/rNN):
//   1. meta.json shape   2. starter + solution compile, export default, only use available modules
//   3. smoke test: server-render each file with react-native-web and fail on render errors / React warnings.
// Usage: npm run check:rn   or   node scripts/check-rn.mjs r01 r02
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import Babel from '@babel/standalone';
import { build } from 'esbuild';

const root = path.resolve('src/rn');
const only = process.argv.slice(2);
const dirs = fs.existsSync(root) ? fs.readdirSync(root).filter((d) => /^r\d{2}$/.test(d) && (!only.length || only.includes(d))).sort() : [];
let errors = 0;
const fail = (d, msg) => { errors++; console.log(`✗ ${d}: ${msg}`); };

// Bundle the same shims the browser preview uses, for Node (react / react-dom stay external).
const cacheDir = path.resolve('node_modules/.cache');
fs.mkdirSync(cacheDir, { recursive: true });
const bundle = path.join(cacheDir, 'rn-check-vendor.cjs');
await build({
  entryPoints: [path.resolve('scripts/rn-vendor-entry.js')],
  outfile: bundle,
  bundle: true,
  platform: 'node',
  format: 'cjs',
  external: ['react', 'react-dom'],
  define: { 'process.env.NODE_ENV': '"development"' },
  logLevel: 'error',
});
const require = createRequire(import.meta.url);
const React = require('react');
const { renderToString } = require('react-dom/server');
const V = require(bundle);
const esm = (ns) => ({ ...ns, default: ns, __esModule: true });
const MODULES = {
  react: esm(React),
  'react-native': esm(V.ReactNative),
  '@react-native-async-storage/async-storage': esm(V.AsyncStorage),
  'expo-image-picker': esm(V.ImagePicker),
  '@react-native-community/netinfo': { ...V.NetInfoModule, __esModule: true },
  '@reduxjs/toolkit': esm(V.RTK),
  'react-redux': esm(V.ReactRedux),
};

function smoke(d, f, code) {
  const logged = [];
  const orig = { error: console.error, warn: console.warn };
  console.error = (...a) => logged.push(a.map(String).join(' '));
  console.warn = () => {};
  try {
    const module = { exports: {} };
    const req = (name) => {
      if (!MODULES[name]) throw new Error(`Cannot import "${name}"`);
      return MODULES[name];
    };
    new Function('require', 'module', 'exports', 'React', code)(req, module, module.exports, React);
    const App = module.exports.default;
    renderToString(React.createElement(V.ReactNative.View, { style: { flex: 1 } }, React.createElement(App)));
  } catch (e) {
    fail(d, `${f} render error: ${e.message.split('\n')[0]}`);
  } finally {
    Object.assign(console, orig);
  }
  // useLayoutEffect does nothing on the server – not a real problem.
  const real = logged.filter((l) => !/useLayoutEffect does nothing on the server/.test(l));
  for (const l of real.slice(0, 3)) fail(d, `${f} warning: ${l.split('\n')[0].slice(0, 200)}`);
}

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
    let out;
    try {
      out = Babel.transform(src, { filename: f, presets: ['react'], plugins: ['transform-modules-commonjs'] }).code;
    } catch (e) { fail(d, `${f} compile error: ${e.message.split('\n')[0]}`); continue; }
    if (!/exports\.default\s*=/.test(out)) fail(d, `${f} has no default export`);
    let ok = true;
    for (const m of out.matchAll(/require\("([^"]+)"\)/g)) {
      if (!MODULES[m[1]]) { ok = false; fail(d, `${f} imports unsupported module "${m[1]}"`); }
    }
    if (ok) smoke(d, f, out);
  }
}
console.log(errors ? `\n${errors} problem(s) in ${dirs.length} folders` : `✓ ${dirs.length} React Native question folders OK`);
process.exit(errors ? 1 : 0);
