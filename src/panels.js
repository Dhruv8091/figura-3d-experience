import * as THREE from 'three';
import { C, SERIF, SANS, makeCanvas, getAniso, drawLogo, text, rrect, goldGrad, wrapLines } from './util.js';

const animators = [];
export function tickPanels(dt) {
  for (let i = animators.length - 1; i >= 0; i--) { if (animators[i](dt)) animators.splice(i, 1); }
}

function makeCanvasTexture(W, H) {
  const canvas = makeCanvas(W, H); const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = getAniso();
  return { canvas, ctx, tex };
}

/** A wall-mounted / free standing digital display. draw(ctx, W, H, u) where u = W/1000 */
export function makeScreen({ w, h, ppm = 300, draw, bezel = true, bezelColor = 0x0d100f, transparent = false, glow = 1 }) {
  const W = Math.min(4096, Math.round(w * ppm)); const H = Math.round(W * h / w);
  const { ctx, tex } = makeCanvasTexture(W, H);
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent, depthWrite: true, alphaTest: transparent ? 0.01 : 0, side: transparent ? THREE.DoubleSide : THREE.FrontSide });
  mat.color.setScalar(glow);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  const group = new THREE.Group(); group.add(mesh);
  if (bezel) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.07), new THREE.MeshStandardMaterial({ color: bezelColor, roughness: 0.35, metalness: 0.6 }));
    b.position.z = -0.04; b.castShadow = false; b.receiveShadow = true; group.add(b);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.012, 0.075), new THREE.MeshStandardMaterial({ color: 0xC9A44A, metalness: 1, roughness: 0.3 }));
    edge.position.set(0, -h / 2 - 0.056, -0.04); group.add(edge);
    mesh.position.z = 0.002;
  }
  const api = {
    group, mesh, mat, W, H, current: draw,
    render(fn) { ctx.clearRect(0, 0, W, H); fn(ctx, W, H, W / 1000); tex.needsUpdate = true; api.current = fn; },
    setContent(fn, dur = 0.7) {
      if (fn === api.current) return;
      let t = 0; let swapped = false;
      animators.push(dt => {
        t += dt / dur; const k = t < 0.5 ? 1 - t * 2 : (t - 0.5) * 2;
        if (!swapped && t >= 0.5) { api.render(fn); swapped = true; }
        mat.color.setScalar(Math.max(0.04, Math.min(1, k)) * glow);
        if (t >= 1) { mat.color.setScalar(glow); return true; }
        return false;
      });
    },
    fadeTo(target, dur = 0.8) {
      const start = mat.opacity; let t = 0; mat.transparent = true;
      animators.push(dt => { t += dt / dur; const k = Math.min(1, t); mat.opacity = start + (target - start) * (k * k * (3 - 2 * k)); group.visible = mat.opacity > 0.01; return k >= 1; });
    }
  };
  if (draw) api.render(draw);
  return api;
}

/** Decal: transparent plane with canvas art; material is gold metal (shapes drawn white) or flat print */
export function makeDecal({ w, h, ppm = 300, draw, kind = 'gold', color, emissive = 0 }) {
  const W = Math.min(4096, Math.round(w * ppm)); const H = Math.round(W * h / w);
  const { ctx, tex } = makeCanvasTexture(W, H);
  draw(ctx, W, H, W / 1000); tex.needsUpdate = true;
  let mat;
  if (kind === 'gold') {
    mat = new THREE.MeshStandardMaterial({ map: tex, color: 0xD8B460, metalness: 1, roughness: 0.28, transparent: true, depthWrite: false, alphaTest: 0.02 });
    if (emissive) { mat.emissive = new THREE.Color(0xC9A44A); mat.emissiveMap = tex; mat.emissiveIntensity = emissive; }
  } else {
    mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, color: color ?? 0xffffff });
  }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.renderOrder = 2;
  return mesh;
}

// ---------------------------------------------------------------------------
// Shared visual language for every display
export function screenBG(ctx, W, H, u, { eyebrow = '', section = '', transparent = false } = {}) {
  if (transparent) {
    ctx.fillStyle = 'rgba(6,32,26,0.78)'; rrect(ctx, 0, 0, W, H, 14 * u); ctx.fill();
  } else {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0E3A2D'); g.addColorStop(1, '#051A14');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const rg = ctx.createRadialGradient(W * 0.85, H * 0.05, 0, W * 0.85, H * 0.05, W * 0.6);
    rg.addColorStop(0, 'rgba(201,164,74,0.13)'); rg.addColorStop(1, 'rgba(201,164,74,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  }
  // hairline frame
  ctx.strokeStyle = 'rgba(201,164,74,0.55)'; ctx.lineWidth = 1.6 * u;
  rrect(ctx, 16 * u, 16 * u, W - 32 * u, H - 32 * u, 6 * u); ctx.stroke();
  // header bar
  const pad = 52 * u;
  drawLogo(ctx, pad, pad - 4 * u, 30 * u);
  text(ctx, 'FIGURA', pad + 40 * u, pad + 2 * u, { size: 19 * u, family: SERIF, color: C.gold2, spacing: 6 * u });
  if (eyebrow) text(ctx, eyebrow.toUpperCase(), W - pad, pad + 4 * u, { size: 15 * u, color: C.gold, spacing: 4 * u, align: 'right' });
  return pad;
}

export function goldRule(ctx, x, y, w, u) {
  const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(201,164,74,0.9)'); g.addColorStop(1, 'rgba(201,164,74,0)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, 2 * u);
}

/** largest type scale (<= 1) at which a card's content fits inside w x h */
export function cardScale(ctx, w, h, u, { label, title, body, titleSize = 30, bodySize = 22 }) {
  const mw = w - 52 * u;
  const lines = (str, size, fam) => { ctx.font = `${Math.round(size)}px ${fam}`; return wrapLines(ctx, str, mw).length; };
  let k = 1;
  for (; k > 0.5; k -= 0.02) {
    let hh = 22 * u + (label ? 14 * u * 1.35 + 6 * u : 0);
    if (title) hh += lines(title, titleSize * u * k, SERIF) * titleSize * u * k * 1.2 + 10 * u;
    if (body) hh += lines(body, bodySize * u * k, SANS) * bodySize * u * k * 1.4;
    if (hh + 30 * u <= h) break;
  }
  return k;
}
/** draw a row of cards with one shared type scale so they read as a set */
export function cardRow(ctx, x, y, w, h, gap, u, items) {
  const cw = (w - gap * (items.length - 1)) / items.length;
  const k = Math.min(...items.map(it => cardScale(ctx, cw, h, u, it)));
  items.forEach((it, i) => card(ctx, x + i * (cw + gap), y, cw, h, u, { ...it, k }));
}

export function card(ctx, x, y, w, h, u, opts) {
  const { label, title, body, accent = false, titleSize = 30, bodySize = 22 } = opts;
  ctx.save();
  ctx.fillStyle = accent ? 'rgba(201,164,74,0.12)' : 'rgba(244,240,230,0.045)';
  rrect(ctx, x, y, w, h, 10 * u); ctx.fill();
  ctx.strokeStyle = accent ? 'rgba(201,164,74,0.8)' : 'rgba(201,164,74,0.38)'; ctx.lineWidth = 1.5 * u; rrect(ctx, x, y, w, h, 10 * u); ctx.stroke();
  ctx.fillStyle = C.gold; ctx.fillRect(x, y + 22 * u, 4 * u, 34 * u);
  const px = x + 26 * u; const mw = w - 52 * u;
  const k = opts.k ?? cardScale(ctx, w, h, u, opts);
  let yy = y + 22 * u;
  if (label) yy = text(ctx, label.toUpperCase(), px, yy, { size: 14 * u, color: C.gold, spacing: 3 * u }) + 6 * u;
  if (title) yy = text(ctx, title, px, yy, { size: titleSize * u * k, family: SERIF, color: C.ivory, maxW: mw, lh: 1.2 }) + 10 * u;
  if (body) yy = text(ctx, body, px, yy, { size: bodySize * u * k, color: C.ivoryDim, maxW: mw, lh: 1.4 });
  ctx.restore();
  return yy;
}

export { goldGrad, SERIF, SANS, C, text, drawLogo, rrect };
