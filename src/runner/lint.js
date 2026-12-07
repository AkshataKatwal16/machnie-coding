import * as Babel from '@babel/standalone';

// camelCase tags that ARE valid (SVG); anything else like <textArea> / <onClick> is a typo.
const SVG_CAMEL = new Set([
  'clipPath', 'foreignObject', 'linearGradient', 'radialGradient', 'textPath', 'feGaussianBlur', 'feOffset',
  'feBlend', 'feColorMatrix', 'feComposite', 'feFlood', 'feMerge', 'feMergeNode', 'feMorphology', 'animateTransform',
  'animateMotion', 'fePointLight', 'feDropShadow', 'feTurbulence', 'feDisplacementMap', 'feImage', 'feTile',
]);
const MUTATORS = 'push|pop|shift|unshift|splice|sort|reverse|fill';

/**
 * Returns CodeMirror diagnostics: syntax errors (Babel) + a few common React mistakes.
 * Learner-friendly hints, not a full ESLint.
 */
export function lintReact(code) {
  const out = [];
  const lineStarts = [0];
  for (let i = 0; i < code.length; i++) if (code[i] === '\n') lineStarts.push(i + 1);
  const pos = (line, col) => Math.min(code.length, (lineStarts[line - 1] ?? 0) + col);

  // 1) Syntax errors
  try {
    Babel.transform(code, { filename: 'App.jsx', presets: ['react'], code: false, ast: false });
  } catch (e) {
    if (e.loc) {
      const from = pos(e.loc.line, e.loc.column);
      out.push({
        from,
        to: Math.min(code.length, from + 1),
        severity: 'error',
        message: e.message.replace(/^[^:]*App\.jsx: /, '').split('\n')[0],
      });
    }
    return out; // other checks are unreliable on broken code
  }

  // Blank out comments (keep offsets) so commented-out code isn't flagged.
  const src = code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (m) => m.replace(/[^\n]/g, ' '));
  const add = (index, length, message, severity = 'warning') =>
    out.push({ from: index, to: index + length, severity, message });

  // 2) <textArea>, <Button> written lowercase-camel → unknown HTML tag
  for (const m of src.matchAll(/<\/?([a-z][a-z0-9]*[A-Z][A-Za-z0-9]*)(?=[\s>/])/g)) {
    if (SVG_CAMEL.has(m[1])) continue;
    add(m.index + m[0].indexOf(m[1]), m[1].length,
      `<${m[1]}> is not an HTML tag. HTML tags are lowercase (e.g. <${m[1].toLowerCase()}>); components must start with a capital letter.`);
  }

  // 3) onChange={setValue} → stores the event object instead of the text
  for (const m of src.matchAll(/on(Change|Input)=\{\s*(set[A-Z]\w*)\s*\}/g)) {
    add(m.index, m[0].length,
      `${m[2]} will receive the event object, not the text. Use onChange={(e) => ${m[2]}(e.target.value)}`);
  }

  // 4) Mutating state directly: todos.push(...) / prev.push(...) inside a setter
  const stateNames = [...src.matchAll(/const\s*\[\s*(\w+)\s*,\s*set\w+\s*\]\s*=\s*useState/g)].map((m) => m[1]);
  for (const name of stateNames) {
    for (const m of src.matchAll(new RegExp(`\\b${name}\\.(${MUTATORS})\\(`, 'g'))) {
      add(m.index, name.length + 1 + m[1].length,
        `Don't mutate state with .${m[1]}(). Create a new array instead, e.g. set…([...${name}, item]).`);
    }
  }
  for (const m of src.matchAll(new RegExp(`set\\w+\\(\\s*\\(?\\s*(\\w+)\\s*\\)?\\s*=>[^;]*?\\b(\\w+)\\.(${MUTATORS})\\(`, 'g'))) {
    if (m[1] !== m[2]) continue;
    const at = m.index + m[0].lastIndexOf(`${m[2]}.${m[3]}(`);
    add(at, m[2].length + 1 + m[3].length,
      `Don't mutate "${m[1]}" – return a new array, e.g. (${m[1]}) => [...${m[1]}, item]`);
  }

  // 5) Missing default export
  if (!/export\s+default\b/.test(src)) {
    add(0, 0, 'Add `export default function App()` so the preview knows what to render.', 'error');
  }
  return out;
}

/** Syntax errors only, for plain JavaScript (the DSA track). */
export function lintJs(code) {
  try {
    Babel.transform(code, { filename: 'solution.js', presets: [], code: false, ast: false, sourceType: 'unambiguous' });
    return [];
  } catch (e) {
    if (!e.loc) return [];
    const lineStarts = [0];
    for (let i = 0; i < code.length; i++) if (code[i] === '\n') lineStarts.push(i + 1);
    const from = Math.min(code.length, (lineStarts[e.loc.line - 1] ?? 0) + e.loc.column);
    return [{ from, to: Math.min(code.length, from + 1), severity: 'error', message: e.message.replace(/^[^:]*solution\.js: /, '').split('\n')[0] }];
  }
}
