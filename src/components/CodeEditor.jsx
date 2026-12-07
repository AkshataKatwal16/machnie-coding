import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { css as cssLang } from '@codemirror/lang-css';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView, keymap } from '@codemirror/view';
import { linter, lintGutter } from '@codemirror/lint';
import { useMemo } from 'react';
import { lintJs, lintReact } from '../runner/lint.js';

const reactLinter = linter((view) => lintReact(view.state.doc.toString()), { delay: 400 });
const jsLinter = linter((view) => lintJs(view.state.doc.toString()), { delay: 400 });

export default function CodeEditor({ value, onChange, language = 'jsx', readOnly = false, onRun, onSubmit }) {
  const extensions = useMemo(() => {
    // language: 'jsx' (React track) | 'js' (DSA track, plain JavaScript) | 'css'
    const ext = [language === 'css' ? cssLang() : javascript({ jsx: language === 'jsx' }), EditorView.lineWrapping];
    if (language !== 'css' && !readOnly) ext.push(lintGutter(), language === 'js' ? jsLinter : reactLinter);
    if (onSubmit) ext.push(keymap.of([{ key: 'Mod-Shift-Enter', preventDefault: true, run: () => (onSubmit(), true) }]));
    if (onRun) {
      ext.push(
        keymap.of([
          { key: 'Mod-Enter', preventDefault: true, run: () => (onRun(), true) },
          { key: 'Mod-s', preventDefault: true, run: () => (onRun(), true) },
        ])
      );
    }
    return ext;
  }, [language, onRun, onSubmit, readOnly]);

  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      theme={oneDark}
      height="100%"
      className="code-editor"
      readOnly={readOnly}
      editable={!readOnly}
      extensions={extensions}
      basicSetup={{ tabSize: 2, foldGutter: true, highlightActiveLine: !readOnly }}
    />
  );
}
