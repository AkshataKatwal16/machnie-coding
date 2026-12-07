// Copies React / ReactDOM / React Router UMD *development* builds into public/vendor,
// and bundles react-native-web (+ shims, Redux Toolkit, React Redux) into public/vendor/react-native.js.
// The preview iframe loads its own fresh copy on every run, so React warnings
// (unknown tags, missing keys, controlled inputs...) show up every time in the console panel.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const files = {
  'react.js': 'react/umd/react.development.js',
  'react-dom.js': 'react-dom/umd/react-dom.development.js',
  'remix-router.js': '@remix-run/router/dist/router.umd.js',
  'react-router.js': 'react-router/dist/umd/react-router.development.js',
  'react-router-dom.js': 'react-router-dom/dist/umd/react-router-dom.development.js',
};
const out = path.resolve('public/vendor');
fs.mkdirSync(out, { recursive: true });
for (const [name, src] of Object.entries(files)) {
  fs.copyFileSync(path.resolve('node_modules', src), path.join(out, name));
}

// `react` / `react-dom` → the iframe's UMD globals, so React Native components share the same React.
const JSX_SHIM = `var R = window.React;
var jsx = function (t, p, k) { return R.createElement(t, k === undefined ? p : Object.assign({}, p, { key: k })); };
module.exports = { Fragment: R.Fragment, jsx: jsx, jsxs: jsx, jsxDEV: jsx };`;
const globalsPlugin = {
  name: 'iframe-globals',
  setup(b) {
    b.onResolve({ filter: /^react(-dom)?(\/client|\/jsx-runtime|\/jsx-dev-runtime)?$/ }, (a) => ({ path: a.path, namespace: 'iframe-global' }));
    b.onLoad({ filter: /.*/, namespace: 'iframe-global' }, (a) => ({
      contents: a.path.includes('jsx') ? JSX_SHIM : `module.exports = window.${a.path.startsWith('react-dom') ? 'ReactDOM' : 'React'};`,
      loader: 'js',
    }));
  },
};
await build({
  entryPoints: [path.resolve('scripts/rn-vendor-entry.js')],
  outfile: path.join(out, 'react-native.js'),
  bundle: true,
  format: 'iife',
  globalName: 'RNVendor',
  target: 'es2019',
  define: { 'process.env.NODE_ENV': '"development"' },
  plugins: [globalsPlugin],
  logLevel: 'warning',
});
console.log(`copied ${Object.keys(files).length} vendor files + built react-native.js in public/vendor`);
