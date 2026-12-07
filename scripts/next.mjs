// Runs the Next.js CLI with an upper-case drive letter on Windows.
// (Next 14 fails with "Cannot find module for page: /_document" when cwd starts with "c:\" instead of "C:\".)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const cwd = process.cwd().replace(/^[a-z]:/, (d) => d.toUpperCase());
const bin = createRequire(import.meta.url).resolve('next/dist/bin/next');
const child = spawn(process.execPath, [bin, ...process.argv.slice(2)], { cwd, stdio: 'inherit' });
child.on('exit', (code) => process.exit(code ?? 0));
