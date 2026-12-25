// Alle Titelbilder in einem Durchgang: node tools/titelbilder.mjs <ausgabeordner> <Komposition,...>
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [out, ids] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
for (const id of ids.split(',')) {
  const composition = await selectComposition({serveUrl, id, browserExecutable});
  const file = path.join(out, `${id}.png`);
  await renderStill({serveUrl, composition, frame: 0, output: file, browserExecutable});
  console.log(file);
}
