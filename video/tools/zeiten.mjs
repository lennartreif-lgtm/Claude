// Zeitplan einer Komposition als JSON ausgeben: node tools/zeiten.mjs src/Witz41.tsx WITZ_ZEITEN
import {build} from 'esbuild';
import fs from 'fs';
import path from 'path';
const [, , datei, name] = process.argv, aus = `node_modules/.zeiten-${process.pid}.cjs`;
await build({entryPoints: [datei], bundle: true, platform: 'node', format: 'cjs', outfile: aus, logLevel: 'error', loader: {'.woff2': 'empty', '.png': 'empty'}, jsx: 'automatic', external: ['/fonts/*', 'react', 'react-dom', 'remotion', '@remotion/paths', '@remotion/noise', '@remotion/shapes'], plugins: [{name: 'schrift', setup: (b) => {b.onResolve({filter: /^@remotion\/fonts$/}, () => ({path: 'schrift', namespace: 'leer'})); b.onLoad({filter: /.*/, namespace: 'leer'}, () => ({contents: 'export const loadFont = () => Promise.resolve();'}));}}]});
globalThis.FontFace ??= class {load() {return Promise.resolve(this);}};
globalThis.document ??= {fonts: {add() {}}, createElement: () => ({getContext: () => null, style: {}})};
const {createRequire} = await import('module');
console.log(JSON.stringify(createRequire(import.meta.url)(path.resolve(aus))[name], (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v)));
fs.unlinkSync(aus);
