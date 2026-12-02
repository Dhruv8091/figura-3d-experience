import * as esbuild from 'esbuild';
import fs from 'fs';

const r = await esbuild.build({
  entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020',
  loader: { '.jpg': 'dataurl', '.png': 'dataurl' }, legalComments: 'none', logLevel: 'warning'
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = fs.readFileSync('src/index.html', 'utf8').replace('<!--APP-->', () => `<script>${js}</script>`);
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/FIGURA_3D_Experience.html', html);
console.log('built dist/FIGURA_3D_Experience.html', (html.length / 1024).toFixed(0) + ' KB');
