import http from 'http';
import fs from 'fs';
import path from 'path';
// Local preview server. POST /shot?name=x saves a PNG (dev-only frame capture) to SHOT_DIR.
const file = new URL('./dist/FIGURA_3D_Experience.html', import.meta.url);
const SHOT_DIR = process.env.SHOT_DIR || path.join(process.env.TEMP || '.', 'figura-shots');
http.createServer((req, res) => {
  if (req.method === 'POST' && req.url.startsWith('/shot')) {
    const name = (new URL(req.url, 'http://x').searchParams.get('name') || 'shot').replace(/[^\w-]/g, '');
    const chunks = []; req.on('data', c => chunks.push(c));
    req.on('end', () => {
      fs.mkdirSync(SHOT_DIR, { recursive: true });
      const b64 = Buffer.concat(chunks).toString().replace(/^data:image\/\w+;base64,/, '');
      const out = path.join(SHOT_DIR, name + '.jpg'); fs.writeFileSync(out, Buffer.from(b64, 'base64'));
      res.end(out);
    });
    return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  res.end(fs.readFileSync(file));
}).listen(5173, () => console.log('http://localhost:5173'));
