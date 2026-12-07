import { BASE_PATH } from '../../lib/api.js';
import { useCallback, useEffect, useRef, useState } from 'react';

export const TIME_LIMIT = 4000;
const IDLE = { status: 'idle', mode: null, results: [], passed: 0, total: 0, fatal: null, ms: 0 };

/**
 * Runs a DSA solution against test cases in a fresh Web Worker (public/dsa-worker.js).
 * A worker is used so an infinite loop can be killed after TIME_LIMIT without freezing the page.
 */
export function useTestRunner(question, onConsole) {
  const [state, setState] = useState(IDLE);
  const workerRef = useRef(null);
  const timerRef = useRef(null);

  const stop = useCallback(() => {
    clearTimeout(timerRef.current);
    workerRef.current?.terminate();
    workerRef.current = null;
  }, []);

  useEffect(() => stop, [stop]); // kill the worker on unmount

  /** mode: 'examples' (Run) | 'all' (Submit). Resolves with the final state. */
  const run = useCallback(
    (code, mode = 'examples') =>
      new Promise((resolve) => {
        stop();
        const tests = mode === 'all' ? [...question.examples, ...question.tests] : question.examples;
        const results = [];
        const started = performance.now();

        const finish = (patch) => {
          stop();
          const s = {
            ...IDLE,
            mode,
            total: tests.length,
            results: [...results],
            passed: results.filter((r) => r?.pass).length,
            ms: Math.round(performance.now() - started),
            ...patch,
          };
          setState(s);
          resolve(s);
        };

        let worker;
        try {
          worker = new Worker(`${BASE_PATH}/dsa-worker.js`);
        } catch (e) {
          return finish({ status: 'fatal', fatal: `Could not start the test runner: ${e.message}` });
        }
        workerRef.current = worker;
        setState({ ...IDLE, status: 'running', mode, total: tests.length });

        worker.onmessage = ({ data: m }) => {
          if (m.type === 'log') onConsole?.(m.level, [m.text]);
          else if (m.type === 'result') {
            results[m.index] = { ...m, test: tests[m.index] };
            setState((s) => ({ ...s, results: [...results], passed: results.filter((r) => r?.pass).length }));
          } else if (m.type === 'fatal') finish({ status: 'fatal', fatal: m.message });
          else if (m.type === 'done') finish({ status: 'done' });
        };
        worker.onerror = (e) => {
          e.preventDefault?.();
          finish({ status: 'fatal', fatal: e.message || 'The test runner crashed.' });
        };

        timerRef.current = setTimeout(() => {
          for (let i = 0; i < tests.length; i++) {
            if (!results[i]) {
              results[i] = { index: i, pass: false, timeout: true, test: tests[i], error: 'Time limit exceeded. Is there an infinite loop?' };
            }
          }
          finish({ status: 'timeout' });
        }, TIME_LIMIT);

        worker.postMessage({
          code,
          functionName: question.functionName,
          inPlace: !!question.inPlace,
          compare: question.compare || 'exact',
          tests: tests.map(({ args, expected }) => ({ args, expected })),
        });
      }),
    [question, onConsole, stop]
  );

  const clear = useCallback(() => setState(IDLE), []);
  return { ...state, run, clear };
}
