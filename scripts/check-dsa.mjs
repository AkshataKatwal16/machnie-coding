// Validates every DSA question folder: meta.json shape, starter compiles, and the reference
// solution passes every example + test (using the same runner the browser uses: public/dsa-worker.js).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve('src/dsa');
const only = process.argv.slice(2); // optional: p001 p002 ...
const dirs = fs.readdirSync(root).filter((d) => /^p\d{3}$/.test(d) && (!only.length || only.includes(d))).sort();

const CATEGORIES = ['arrays', 'two-pointers', 'sliding-window', 'hashing', 'prefix-kadane', 'strings', 'binary-search', 'sorting', 'matrix', 'stack'];
const LEVELS = ['easy', 'medium', 'hard'];
const COMPARE = ['exact', 'unordered', 'unorderedDeep', 'approx'];
const REQUIRED = ['id', 'title', 'category', 'level', 'concepts', 'functionName', 'params', 'description', 'examples', 'tests', 'constraints', 'hints', 'approach', 'complexity'];

// Load the browser runner into a sandbox.
const sandbox = { self: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.resolve('public/dsa-worker.js'), 'utf8'), sandbox);
const { runTests } = sandbox.self.DSA;

let errors = 0;
const fail = (d, msg) => {
  errors++;
  console.log(`✗ ${d}: ${msg}`);
};

function run(code, meta, tests) {
  const out = { fatal: null, results: [], logs: [] };
  runTests(
    { code, functionName: meta.functionName, inPlace: !!meta.inPlace, compare: meta.compare || 'exact', tests },
    (m) => {
      if (m.type === 'fatal') out.fatal = m.message;
      if (m.type === 'result') out.results.push(m);
      if (m.type === 'log') out.logs.push(m.text);
    }
  );
  return out;
}

for (const d of dirs) {
  const dir = path.join(root, d);
  const read = (f) => (fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), 'utf8') : null);
  const raw = read('meta.json');
  if (!raw) {
    fail(d, 'missing meta.json');
    continue;
  }
  let meta;
  try {
    meta = JSON.parse(raw);
  } catch (e) {
    fail(d, 'bad JSON ' + e.message);
    continue;
  }
  for (const k of REQUIRED) if (meta[k] === undefined) fail(d, `meta missing "${k}"`);
  if (meta.id !== Number(d.slice(1))) fail(d, `meta.id ${meta.id} != folder`);
  if (!CATEGORIES.includes(meta.category)) fail(d, `bad category "${meta.category}"`);
  if (!LEVELS.includes(meta.level)) fail(d, `bad level "${meta.level}"`);
  if (meta.compare && !COMPARE.includes(meta.compare)) fail(d, `bad compare "${meta.compare}"`);
  if (!Array.isArray(meta.examples) || meta.examples.length < 1) fail(d, 'needs at least 1 example');
  if (!Array.isArray(meta.tests) || meta.tests.length < 3) fail(d, 'needs at least 3 tests');
  const all = [...(meta.examples ?? []), ...(meta.tests ?? [])];
  all.forEach((t, i) => {
    if (!Array.isArray(t.args)) fail(d, `test ${i + 1}: args must be an array`);
    else if (meta.params && t.args.length !== meta.params.length) fail(d, `test ${i + 1}: ${t.args.length} args but ${meta.params.length} params`);
    if (!('expected' in t)) fail(d, `test ${i + 1}: missing expected`);
  });

  const starter = read('starter.js');
  const solution = read('solution.js');
  if (!starter) fail(d, 'missing starter.js');
  if (!solution) fail(d, 'missing solution.js');
  if (!starter || !solution || !meta.functionName) continue;

  const s = run(starter, meta, all.slice(0, 1));
  if (s.fatal) fail(d, `starter: ${s.fatal}`);

  const r = run(solution, meta, all);
  if (r.fatal) {
    fail(d, `solution: ${r.fatal}`);
    continue;
  }
  r.results.forEach((res) => {
    if (!res.pass) {
      const t = all[res.index];
      fail(d, `solution fails test ${res.index + 1}: args=${JSON.stringify(t.args).slice(0, 120)} expected=${JSON.stringify(t.expected).slice(0, 80)} got=${res.error ?? res.actual}`);
    }
  });
}
console.log(errors ? `\n${errors} problem(s) in ${dirs.length} folders` : `✓ ${dirs.length} DSA question folders OK`);
process.exit(errors ? 1 : 0);
