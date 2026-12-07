import { useEffect, useRef, useState } from 'react';
import { compile } from './compile.js';
import { BASE_PATH } from '../lib/api.js';

const BASE_CSS = `
*,*::before,*::after{box-sizing:border-box}
body{margin:0;padding:16px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#1f2937;background:#fff;line-height:1.45}
button{font:inherit;cursor:pointer;padding:6px 12px;border:1px solid #d1d5db;border-radius:6px;background:#f9fafb;color:#111827}
button:hover:not(:disabled){background:#f3f4f6}
button:disabled{opacity:.5;cursor:not-allowed}
input,select,textarea{font:inherit;padding:6px 10px;border:1px solid #d1d5db;border-radius:6px;color:#111827;background:#fff}
input:focus,select:focus,textarea:focus{outline:2px solid #6366f1;outline-offset:1px;border-color:transparent}
input[type=checkbox],input[type=radio]{padding:0}
`;

// Each run gets its own copy of React (development build, served from public/vendor),
// so React's dev warnings fire on every run and land in the iframe's console → console panel.
const VENDOR = ['react', 'react-dom', 'remix-router', 'react-router', 'react-router-dom'];
// React Native track: react-native-web fills the phone-sized iframe (see scripts/rn-vendor-entry.js).
const NATIVE_CSS = `
html,body{height:100%;margin:0;padding:0;overflow:hidden;background:#fff}
body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#111827}
#root{display:flex;flex-direction:column;height:100%}
`;
const NATIVE_VENDOR = ['react', 'react-dom', 'react-native'];
const srcDoc = (origin, native) =>
  `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
  `<style>${native ? NATIVE_CSS : BASE_CSS}</style><style id="user-css"></style>` +
  `<script>window.__early=[];['log','info','warn','error'].forEach(function(l){var o=console[l];console[l]=function(){window.__early.push([l,[].slice.call(arguments)]);o.apply(console,arguments)}});</script>` +
  (native ? NATIVE_VENDOR : VENDOR).map((f) => `<script src="${origin}/vendor/${f}.js"></script>`).join('') +
  `</head><body><div id="root"></div></body></html>`;

// Turns console arguments into display strings. Handles React's printf-style warnings:
// console.error('Warning: The tag <%s> is unrecognized...%s', 'textArea', '\n    at textArea\n    at App')
export function formatArgs(args) {
  if (typeof args[0] === 'string' && /%[sdifoOc]/.test(args[0])) {
    let i = 1;
    let msg = args[0].replace(/%[sdifoOc]/g, (t) => (t === '%c' ? (i++, '') : i < args.length ? format(args[i++]) : t));
    const rest = args.slice(i).map(format);
    msg = [msg, ...rest].join(' ');
    return [tidyStack(msg)];
  }
  return args.map((a) => tidyStack(format(a)));
}

// Keep only the first few "at Component" frames of React component stacks.
const tidyStack = (s) => {
  if (typeof s !== 'string' || !s.includes('\n    at ')) return s;
  const [head, ...frames] = s.split('\n    at ');
  const named = frames.map((f) => f.split(' (')[0]).filter((f) => !/^(div|span|ErrorBoundary)$/.test(f));
  return `${head.trimEnd()}\n    in ${named.slice(0, 4).join(' ← ')}`;
};

export function format(arg) {
  if (typeof arg === 'string') return arg;
  if (arg && typeof arg === 'object' && typeof arg.message === 'string' && typeof arg.stack === 'string') {
    return `${arg.name || 'Error'}: ${arg.message}`;
  }
  if (typeof arg === 'function') return `ƒ ${arg.name || 'anonymous'}()`;
  if (arg && typeof arg === 'object' && arg.nodeType) return `<${(arg.nodeName || 'node').toLowerCase()}>`;
  try {
    const seen = new WeakSet();
    const out = JSON.stringify(
      arg,
      (k, v) => {
        if (typeof v === 'object' && v !== null) {
          if (v.nodeType) return `<${(v.nodeName || 'node').toLowerCase()}>`;
          if (v.nativeEvent && v.type) return `[SyntheticEvent ${v.type}]`;
          if (seen.has(v)) return '[Circular]';
          seen.add(v);
        }
        if (typeof v === 'function') return `ƒ ${v.name || 'anonymous'}()`;
        if (v === undefined) return 'undefined';
        return v;
      },
      2
    );
    return out === undefined ? String(arg) : out;
  } catch {
    return String(arg);
  }
}

/**
 * Renders `js` (+ `css`) into a fresh iframe every time `runKey` changes.
 * Everything (React, window, document, timers, fetch, console) belongs to the iframe,
 * so each run is isolated and fully torn down.
 */
export default function Preview({ js, css = '', runKey, onConsole, native = false }) {
  const iframeRef = useRef(null);
  const [error, setError] = useState(null);
  const [origin, setOrigin] = useState('');
  const log = useRef(onConsole);
  log.current = onConsole;
  const latest = useRef({ js, css });
  latest.current = { js, css };

  useEffect(() => setOrigin(window.location.origin + BASE_PATH), []);
  useEffect(() => setError(null), [runKey]);

  // Live CSS updates without re-running JS.
  useEffect(() => {
    const el = iframeRef.current?.contentDocument?.getElementById('user-css');
    if (el) el.textContent = css;
  }, [css]);

  const handleLoad = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win || win.__ran || !win.document.getElementById('root')) return;
    win.__ran = true;
    const doc = win.document;
    const { js: source, css: styles } = latest.current;
    doc.getElementById('user-css').textContent = styles;
    const emit = (level, args) => log.current?.(level, args);

    const { React, ReactDOM, ReactRouterDOM, RNVendor } = win;
    if (!React || !ReactDOM || (native && !RNVendor)) {
      setError({ title: 'Preview failed to start', message: 'Could not load React into the preview. Restart `npm run dev` (it copies public/vendor).' });
      return;
    }

    ['log', 'info', 'warn', 'error', 'debug', 'table'].forEach((level) => {
      const original = win.console[level]?.bind(win.console);
      win.console[level] = (...args) => {
        const lvl = level === 'table' || level === 'debug' ? 'log' : level;
        // React reports dev warnings via console.error("Warning: ...") – show them as warnings.
        const isReactWarning = lvl === 'error' && typeof args[0] === 'string' && args[0].startsWith('Warning:');
        // React 18 also logs errors it already reported via the error boundary – skip duplicates.
        if (lvl === 'error' && typeof args[0] === 'string' && args[0].startsWith('The above error occurred')) return original?.(...args);
        emit(isReactWarning ? 'warn' : lvl, formatArgs(args));
        original?.(...args);
      };
    });
    (win.__early || []).forEach(([l, a]) => emit(l === 'error' ? 'warn' : l, formatArgs(a)));
    win.console.clear = () => emit('clear', []);
    win.addEventListener('error', (e) => {
      e.preventDefault();
      emit('error', [e.error ? format(e.error) : e.message]);
    });
    win.addEventListener('unhandledrejection', (e) => emit('error', ['Uncaught (in promise) ' + format(e.reason)]));

    const esm = (ns, def = ns) => ({ ...ns, default: def, __esModule: true });
    const MODULES = native
      ? {
          react: esm(React),
          'react-native': esm(RNVendor.ReactNative),
          '@react-native-async-storage/async-storage': esm(RNVendor.AsyncStorage),
          'expo-image-picker': esm(RNVendor.ImagePicker),
          '@react-native-community/netinfo': { ...RNVendor.NetInfoModule, __esModule: true },
          '@reduxjs/toolkit': esm(RNVendor.RTK),
          'react-redux': esm(RNVendor.ReactRedux),
        }
      : {
          react: esm(React),
          'react-dom': esm(ReactDOM),
          'react-dom/client': esm(ReactDOM),
          'react-router-dom': esm(ReactRouterDOM),
        };
    const jsxRuntime = {
      jsx: (type, props, key) => React.createElement(type, key === undefined ? props : { ...props, key }),
      Fragment: React.Fragment,
    };
    jsxRuntime.jsxs = jsxRuntime.jsx;

    try {
      const code = compile(source);
      const module = { exports: {} };
      const require = (name) => {
        if (name.endsWith('.css')) return {}; // styles.css is injected automatically
        if (name === 'react/jsx-runtime') return jsxRuntime;
        const mod = MODULES[name];
        if (!mod) throw new Error(`Cannot import "${name}". Available modules: ${Object.keys(MODULES).join(', ')}`);
        return mod;
      };
      new win.Function('require', 'module', 'exports', 'React', code)(require, module, module.exports, React);
      const App = module.exports.default ?? module.exports.App;
      if (typeof App !== 'function' && typeof App !== 'object') {
        throw new Error('Nothing to render. Add `export default function App() { ... }`');
      }

      const onError = (err) => {
        setError({ title: 'Runtime error', message: format(err) });
        emit('error', [format(err)]);
      };
      class ErrorBoundary extends React.Component {
        constructor(props) {
          super(props);
          this.state = { error: null };
        }
        static getDerivedStateFromError(error) {
          return { error };
        }
        componentDidCatch(err) {
          onError(err);
        }
        render() {
          return this.state.error ? null : this.props.children;
        }
      }
      // React Native apps fill the screen: give them a flex:1 root View, like AppRegistry does.
      const tree = native
        ? React.createElement(RNVendor.ReactNative.View, { style: { flex: 1 } }, React.createElement(App))
        : React.createElement(App);
      ReactDOM.createRoot(doc.getElementById('root')).render(React.createElement(ErrorBoundary, null, tree));
    } catch (err) {
      const isSyntax = err?.code === 'BABEL_PARSE_ERROR' || err instanceof SyntaxError;
      setError({ title: isSyntax ? 'Syntax error' : 'Error', message: err?.message || String(err) });
      emit('error', [err?.message || String(err)]);
    }
  };

  return (
    <div className={`preview ${native ? 'native' : ''}`}>
      {origin && (
        <iframe
          key={runKey}
          ref={iframeRef}
          title="Output preview"
          srcDoc={srcDoc(origin, native)}
          onLoad={handleLoad}
          className={`preview-frame ${native ? 'phone' : ''}`}
        />
      )}
      {error && (
        <div className="preview-error" role="alert">
          <strong>{error.title}</strong>
          <pre>{error.message}</pre>
        </div>
      )}
    </div>
  );
}
