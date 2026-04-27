import {readFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const caseDir = path.join(projectRoot, 'case');
const inputPath = path.join(caseDir, 'mixcut.input.json');
const outDir = path.join(projectRoot, 'out');
const outputArg = process.argv.find((arg) => arg.startsWith('--output='));
const outputName = outputArg ? outputArg.slice('--output='.length) : 'preview.mp4';
const outputPath = path.join(outDir, outputName);

await mkdir(outDir, {recursive: true});
const payload = JSON.parse(await readFile(inputPath, 'utf8'));

const args = [
  'remotion',
  'render',
  'src/root.jsx',
  'MixcutPreview',
  outputPath,
  `--props=${JSON.stringify({data: payload})}`,
];

await new Promise((resolve, reject) => {
  const child = spawn('npx', args, {
    cwd: projectRoot,
    stdio: 'inherit',
    shell: false,
  });

  child.on('exit', (code) => {
    if (code === 0) {
      resolve();
      return;
    }
    reject(new Error(`remotion render exited with code ${code}`));
  });
  child.on('error', reject);
});

console.log(JSON.stringify({ok: true, outputPath}, null, 2));
