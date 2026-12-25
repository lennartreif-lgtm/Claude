// Vorschau-Einzelbilder: einmal bündeln, dann viele Frames klein rendern.
// Aufruf: node tools/vorschau.mjs <Komposition> <ausgabeordner> <sekunden,kommagetrennt> [scale]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [id, out, zeiten, scale = '0.4'] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({serveUrl, id, browserExecutable});
const liste = zeiten.split(',');
const arbeiter = async () => {
  for (let s = liste.shift(); s !== undefined; s = liste.shift()) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * 30));
    const file = path.join(out, `f${String(frame).padStart(5, '0')}.png`);
    await renderStill({serveUrl, composition, frame, output: file, scale: Number(scale), browserExecutable});
    console.log(file);
  }
};
await Promise.all([0, 1, 2, 3].map(arbeiter));
fs.rmSync(serveUrl, {recursive: true, force: true}); // sonst läuft /tmp voll
