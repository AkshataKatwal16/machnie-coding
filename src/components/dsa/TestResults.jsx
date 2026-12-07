import { fmt, fmtArgs } from './format.jsx';
import { TIME_LIMIT } from './useTestRunner.js';

const COMPARE_NOTE = {
  unordered: 'The order of the result does not matter.',
  unorderedDeep: 'The order of the groups, and of the values inside each group, does not matter.',
  approx: 'Numbers are compared with a 1e-5 tolerance.',
};

export default function TestResults({ question: q, runner, onRun, onSubmit, source }) {
  const { status, mode, results, passed, total, fatal, ms } = runner;
  const running = status === 'running';
  const finished = status === 'done' || status === 'timeout';
  const allPassed = finished && passed === total && total > 0;

  return (
    <div className="tests">
      <div className="tests-bar">
        <button className="small" onClick={onRun} disabled={running} title="Run the examples (Ctrl+Enter)">
          ▶ Run examples
        </button>
        <button className="primary small" onClick={onSubmit} disabled={running} title="Run every test (Ctrl+Shift+Enter)">
          ✔ Submit all tests
        </button>
        <div className="tabs-spacer" />
        {running && <span className="muted small-text">Running…</span>}
        {finished && (
          <span className={`tests-summary ${allPassed ? 'ok' : 'fail'}`}>
            {allPassed ? '✓' : '✗'} {passed}/{total} passed · {ms} ms
          </span>
        )}
      </div>

      <div className="tests-body">
        {source === 'solution' && status !== 'idle' && <div className="test-banner">Showing results for the reference solution.</div>}

        {status === 'idle' && (
          <div className="tests-empty">
            <p>
              <strong>Run examples</strong> checks the {q.examples.length} examples from the problem.
              <br />
              <strong>Submit all tests</strong> also runs {q.tests.length} more tests with edge cases.
            </p>
            <p className="muted small-text">
              Your function: <code>{q.functionName}({q.params.join(', ')})</code>
              {q.inPlace && '. You can change the input in place; no return value is needed.'}
              {COMPARE_NOTE[q.compare] && ` ${COMPARE_NOTE[q.compare]}`}
            </p>
          </div>
        )}

        {status === 'fatal' && (
          <div className="test-fatal">
            <strong>Could not run your code</strong>
            <pre>{fatal}</pre>
          </div>
        )}

        {allPassed && mode === 'all' && source !== 'solution' && (
          <div className="test-banner ok">🎉 All {total} tests passed and the question is marked as solved. Open the solution tab to compare approaches.</div>
        )}
        {allPassed && mode === 'examples' && (
          <div className="test-banner">
            The examples pass. Press <strong>Submit all tests</strong> to check the edge cases.
          </div>
        )}
        {status === 'timeout' && (
          <div className="test-banner fail">⏱ Stopped after {TIME_LIMIT / 1000} seconds. Check your loop conditions.</div>
        )}

        {results.map((r, i) =>
          r ? (
            <details key={i} className={`test-case ${r.pass ? 'pass' : 'fail'}`} open={!r.pass}>
              <summary>
                <span className="test-icon">{r.pass ? '✓' : '✗'}</span>
                {i < q.examples.length ? `Example ${i + 1}` : `Test ${i + 1 - q.examples.length}`}
                {typeof r.ms === 'number' && <span className="muted small-text"> · {r.ms} ms</span>}
              </summary>
              <dl>
                <dt>Input</dt>
                <dd>
                  <code>{fmtArgs(q.params, r.test.args)}</code>
                </dd>
                <dt>Expected</dt>
                <dd>
                  <code>{fmt(r.test.expected)}</code>
                </dd>
                <dt>{r.error ? 'Error' : 'Output'}</dt>
                <dd>
                  <code className={r.error ? 'err' : r.pass ? '' : 'diff'}>{r.error ?? r.actual}</code>
                </dd>
              </dl>
            </details>
          ) : null
        )}
      </div>
    </div>
  );
}
