import * as Babel from '@babel/standalone';

/** Compile JSX + ES modules into CommonJS that the preview iframe can evaluate. */
export function compile(source) {
  return Babel.transform(source, {
    filename: 'App.jsx',
    presets: ['react'],
    plugins: ['transform-modules-commonjs'],
    sourceType: 'module',
    retainLines: true, // keep line numbers aligned with the editor for runtime errors
  }).code;
}
