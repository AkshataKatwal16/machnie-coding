/* DSA test runner. Runs inside a Web Worker in the browser, and inside a Node `vm` context in
 * scripts/check-dsa.mjs, so it must stay plain browser JS (no imports, no bundling).
 *
 * Message in:  { code, functionName, inPlace, compare, tests: [{ args, expected }] }
 * Messages out: { type: 'log', level, text }
 *               { type: 'result', index, pass, actual, error, ms }
 *               { type: 'done', passed, total }
 *               { type: 'fatal', message }   – code did not compile / function not found
 */
(function (self) {
  'use strict';

  // ---------- formatting ----------
  function format(v, depth) {
    depth = depth || 0;
    if (v === undefined) return 'undefined';
    if (v === null) return 'null';
    if (typeof v === 'string') return depth ? JSON.stringify(v) : v;
    if (typeof v === 'number') return Object.is(v, -0) ? '0' : String(v);
    if (typeof v === 'bigint') return v + 'n';
    if (typeof v === 'function') return '[Function ' + (v.name || 'anonymous') + ']';
    if (typeof v !== 'object') return String(v);
    if (depth > 4) return Array.isArray(v) ? '[…]' : '{…}';
    if (Array.isArray(v)) return '[' + v.map(function (x) { return format(x, depth + 1); }).join(', ') + ']';
    if (v instanceof Map) return 'Map(' + format(Array.from(v.entries()), depth + 1) + ')';
    if (v instanceof Set) return 'Set(' + format(Array.from(v), depth + 1) + ')';
    if (v instanceof Error) return v.name + ': ' + v.message;
    var keys = Object.keys(v);
    if (!keys.length) return '{}';
    return '{ ' + keys.map(function (k) { return (/^[\w$]+$/.test(k) ? k : JSON.stringify(k)) + ': ' + format(v[k], depth + 1); }).join(', ') + ' }';
  }
  // Always quote strings (used for test input / expected / actual).
  function show(v) { return typeof v === 'string' ? JSON.stringify(v) : format(v, 1); }

  // ---------- comparison ----------
  function deepEqual(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return a === b || (a !== a && b !== b);
    if (a === b) return true;
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) if (!deepEqual(a[i], b[i])) return false;
      return true;
    }
    if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
      var ka = Object.keys(a), kb = Object.keys(b);
      if (ka.length !== kb.length) return false;
      return ka.every(function (k) { return deepEqual(a[k], b[k]); });
    }
    return false;
  }
  function key(v) { return JSON.stringify(v); }
  function sortArr(arr) { return arr.slice().sort(function (x, y) { var a = key(x), b = key(y); return a < b ? -1 : a > b ? 1 : 0; }); }
  function approxEqual(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-5 * Math.max(1, Math.abs(b));
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every(function (x, i) { return approxEqual(x, b[i]); });
    return deepEqual(a, b);
  }
  function compare(actual, expected, mode) {
    if (mode === 'approx') return approxEqual(actual, expected);
    if (mode === 'unordered' || mode === 'unorderedDeep') {
      if (!Array.isArray(actual) || !Array.isArray(expected) || actual.length !== expected.length) return false;
      var norm = function (arr) {
        return sortArr(mode === 'unorderedDeep' ? arr.map(function (x) { return Array.isArray(x) ? sortArr(x) : x; }) : arr);
      };
      return deepEqual(norm(actual), norm(expected));
    }
    return deepEqual(actual, expected);
  }

  // ---------- compile ----------
  function compile(code, functionName, fakeConsole) {
    // Let people paste `export default function foo` / `export function foo` – strip the export keyword.
    var src = String(code).replace(/^\s*export\s+(default\s+)?(?=(async\s+)?(function|class|const|let|var)\b)/gm, '');
    var body = src + '\n;return typeof ' + functionName + ' === "function" ? ' + functionName + ' : undefined;';
    var factory = new Function('console', body); // throws SyntaxError on bad code
    return factory(fakeConsole);
  }

  function clone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }

  /** Runs every test synchronously. `emit` receives the messages described at the top. */
  function runTests(msg, emit) {
    var logCount = 0;
    var fakeConsole = {};
    ['log', 'info', 'warn', 'error', 'debug', 'table'].forEach(function (level) {
      fakeConsole[level] = function () {
        if (++logCount > 500) return; // protect the UI from log floods
        var args = Array.prototype.slice.call(arguments).map(function (a) { return format(a, 0); });
        emit({ type: 'log', level: level === 'debug' || level === 'table' ? 'log' : level, text: args.join(' ') });
      };
    });

    var fn;
    try {
      fn = compile(msg.code, msg.functionName, fakeConsole);
    } catch (e) {
      emit({ type: 'fatal', message: (e && e.name ? e.name + ': ' : '') + (e && e.message ? e.message : String(e)) });
      return;
    }
    if (typeof fn !== 'function') {
      emit({ type: 'fatal', message: 'Could not find a function named "' + msg.functionName + '". Keep the function name from the starter code.' });
      return;
    }

    var passed = 0;
    msg.tests.forEach(function (t, index) {
      var args = clone(t.args);
      var start = Date.now();
      try {
        var ret = fn.apply(null, args);
        var actual = ret === undefined && msg.inPlace ? args[0] : ret;
        var ms = Date.now() - start;
        var pass = compare(actual, t.expected, msg.compare);
        if (pass) passed++;
        emit({ type: 'result', index: index, pass: pass, actual: show(actual), ms: ms });
      } catch (e) {
        emit({ type: 'result', index: index, pass: false, error: (e && e.name ? e.name + ': ' : '') + (e && e.message ? e.message : String(e)), ms: Date.now() - start });
      }
    });
    emit({ type: 'done', passed: passed, total: msg.tests.length });
  }

  self.DSA = { runTests: runTests, compare: compare, format: format, show: show };

  // Web Worker entry point
  if (typeof self.postMessage === 'function' && typeof importScripts === 'function') {
    self.onmessage = function (e) {
      runTests(e.data, function (m) { self.postMessage(m); });
    };
  }
})(typeof self !== 'undefined' ? self : this);
