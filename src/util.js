import * as THREE from 'three';

export const C = {
  green: '#0B2F24', green2: '#06201A', green3: '#14402F', gold: '#C9A44A', gold2: '#E6CB86',
  goldDim: 'rgba(201,164,74,0.55)', ivory: '#F4F0E6', ivoryDim: 'rgba(244,240,230,0.78)', ivoryMute: 'rgba(244,240,230,0.55)'
};
export const SERIF = 'Georgia, "Times New Roman", serif';
export const SANS = '"Aptos", "Segoe UI", "Helvetica Neue", Arial, sans-serif';

let maxAniso = 8;
export function setAniso(a) { maxAniso = a; }
export function getAniso() { return maxAniso; }

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

export function canvasTex(w, h, draw, { repeat, srgb = true } = {}) {
  const c = makeCanvas(w, h); const ctx = c.getContext('2d'); draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

// draw something 9 times so it tiles seamlessly
function wrapped(ctx, W, H, fn) { for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) { ctx.save(); ctx.translate(dx, dy); fn(); ctx.restore(); } }

function noise(ctx, W, H, r, n, alpha, light = true) {
  for (let i = 0; i < n; i++) {
    const v = light ? 255 : 0; ctx.fillStyle = `rgba(${v},${v},${v},${alpha * r()})`;
    ctx.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2);
  }
}

export function marbleTex({ base = '#ECE7DC', vein = 'rgba(110,100,88,', gold = true, seed = 3, size = 1024, repeat = [2, 2], dark = false } = {}) {
  return canvasTex(size, size, (ctx, W, H) => {
    const r = rng(seed);
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    // soft clouds
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y = r() * H, rad = 80 + r() * 260;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, dark ? 'rgba(255,255,255,0.035)' : 'rgba(120,110,95,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      wrapped(ctx, W, H, () => { ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); });
    }
    // veins
    for (let i = 0; i < 22; i++) {
      let x = r() * W, y = r() * H; const ang = -0.6 + r() * 0.5; const len = 300 + r() * 700;
      const pts = [[x, y]];
      for (let s = 0; s < 40; s++) { x += Math.cos(ang) * len / 40 + (r() - 0.5) * 18; y += Math.sin(ang) * len / 40 + (r() - 0.5) * 18; pts.push([x, y]); }
      const isGold = gold && r() < 0.18;
      const a = isGold ? 0.35 : (0.08 + r() * 0.22);
      const lw = isGold ? 1.4 : 0.6 + r() * 2.4;
      wrapped(ctx, W, H, () => {
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts) ctx.lineTo(p[0], p[1]);
        ctx.strokeStyle = isGold ? `rgba(201,164,74,${a})` : `${vein}${a})`; ctx.lineWidth = lw; ctx.stroke();
      });
    }
    noise(ctx, W, H, r, 9000, dark ? 0.05 : 0.04, !dark);
  }, { repeat });
}

export function woodTex({ seed = 7, repeat = [3, 3] } = {}) {
  return canvasTex(1024, 1024, (ctx, W, H) => {
    const r = rng(seed); const rows = 8; const ph = H / rows;
    for (let i = 0; i < rows; i++) {
      const off = r() * W; const L = 44 + r() * 10;
      for (let k = 0; k < 2; k++) {
        const x0 = (off + k * W / 2) % W;
        ctx.fillStyle = `hsl(${24 + r() * 6}, ${38 + r() * 10}%, ${L * 0.5 - 2 + r() * 6}%)`;
        ctx.fillRect(x0, i * ph, W / 2, ph); ctx.fillRect(x0 - W, i * ph, W / 2, ph);
      }
      for (let g = 0; g < 26; g++) {
        const y = i * ph + r() * ph; ctx.strokeStyle = `rgba(30,15,8,${0.05 + r() * 0.12})`; ctx.lineWidth = 0.6 + r() * 1.6;
        ctx.beginPath(); ctx.moveTo(0, y);
        for (let x = 0; x <= W; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.01 + g) * 2.2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, i * ph, W, 1.5);
      ctx.fillRect(off % W, i * ph, 1.5, ph); ctx.fillRect((off + W / 2) % W, i * ph, 1.5, ph);
    }
  }, { repeat });
}

export function concreteTex({ base = '#9a9893', seed = 11, repeat = [4, 4], speck = 0.06 } = {}) {
  return canvasTex(1024, 1024, (ctx, W, H) => {
    const r = rng(seed); ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) {
      const x = r() * W, y = r() * H, rad = 60 + r() * 220; const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      const d = r() < 0.5; g.addColorStop(0, d ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      wrapped(ctx, W, H, () => { ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); });
    }
    noise(ctx, W, H, r, 14000, speck, false); noise(ctx, W, H, r, 6000, speck, true);
  }, { repeat });
}

export function paverTex({ repeat = [12, 6] } = {}) {
  return canvasTex(512, 512, (ctx, W, H) => {
    const r = rng(5); ctx.fillStyle = '#4a4943'; ctx.fillRect(0, 0, W, H);
    const tiles = [[0, 0, W, H / 2], [0, H / 2, W / 2, H / 2], [W / 2, H / 2, W / 2, H / 2]];
    for (const [x, y, w, h] of tiles) {
      const l = 30 + r() * 5; ctx.fillStyle = `hsl(40, 6%, ${l}%)`; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    }
    noise(ctx, W, H, r, 5000, 0.08, false);
  }, { repeat });
}

export function paperTex({ base = '#0E3428', seed = 9, size = 256, repeat = [1, 1], amt = 0.06 } = {}) {
  return canvasTex(size, size, (ctx, W, H) => {
    const r = rng(seed); ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    noise(ctx, W, H, r, W * H * 0.25, amt, true); noise(ctx, W, H, r, W * H * 0.25, amt, false);
  }, { repeat });
}

// --- vector logo -----------------------------------------------------------
export function logoPaths(ctx, x, y, s) {
  // stylised FIGURA "F" monogram (stem + top flag + detached middle flag)
  ctx.beginPath();
  ctx.moveTo(x + 0.16 * s, y + 1.0 * s);
  ctx.lineTo(x + 0.16 * s, y + 0.24 * s);
  ctx.quadraticCurveTo(x + 0.16 * s, y + 0.0 * s, x + 0.42 * s, y + 0.0 * s);
  ctx.lineTo(x + 0.98 * s, y + 0.0 * s);
  ctx.lineTo(x + 0.80 * s, y + 0.19 * s);
  ctx.lineTo(x + 0.42 * s, y + 0.19 * s);
  ctx.quadraticCurveTo(x + 0.36 * s, y + 0.19 * s, x + 0.36 * s, y + 0.27 * s);
  ctx.lineTo(x + 0.36 * s, y + 1.0 * s);
  ctx.closePath();
  ctx.moveTo(x + 0.46 * s, y + 0.37 * s);
  ctx.lineTo(x + 0.86 * s, y + 0.37 * s);
  ctx.lineTo(x + 0.70 * s, y + 0.55 * s);
  ctx.lineTo(x + 0.46 * s, y + 0.55 * s);
  ctx.closePath();
}
export function goldGrad(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#B8913A'); g.addColorStop(0.45, '#E9CF8C'); g.addColorStop(0.7, '#C9A44A'); g.addColorStop(1, '#A47F2E');
  return g;
}
export function drawLogo(ctx, x, y, s, fill) {
  ctx.save(); logoPaths(ctx, x, y, s); ctx.fillStyle = fill || goldGrad(ctx, x, y, x + s, y + s); ctx.fill(); ctx.restore();
}

// --- text helpers -----------------------------------------------------------
export function font(size, family = SANS, weight = '400', style = '') { return `${style} ${weight} ${Math.round(size)}px ${family}`; }
export function wrapLines(ctx, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    const words = para.split(' '); let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test;
    }
    out.push(line);
  }
  return out;
}
export function text(ctx, str, x, y, { size = 30, family = SANS, weight = '400', style = '', color = C.ivory, maxW = 1e9, lh = 1.35, align = 'left', spacing = 0, baseline = 'top' } = {}) {
  ctx.save();
  ctx.font = font(size, family, weight, style); ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = baseline;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  const lines = wrapLines(ctx, str, maxW);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * lh));
  ctx.restore();
  return y + lines.length * size * lh;
}
export function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export const ease = {
  inOutCubic: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  inOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  outCubic: t => 1 - Math.pow(1 - t, 3),
  smooth: (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); }
};
