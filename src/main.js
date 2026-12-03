import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildWorld } from './world.js';
import { tickPanels } from './panels.js';
import * as K from './content.js';
import { ease, setAniso } from './util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const $ = (s) => document.querySelector(s);

// ------------------------------------------------------------------ tour definition
const STOPS = [
  { room: 'Entrance', title: 'FIGURA — Investor presentation', pos: V(3.2, 2.1, 38.5), tgt: V(6.0, 2.75, 30.6), via: [] },
  { room: 'Reception', title: 'Who we are', pos: V(0, 1.72, 13.6), tgt: V(0, 2.75, 0.2), via: [V(1.7, 1.95, 31), V(0.3, 1.8, 24), V(0, 1.75, 19.4)] },
  { room: 'Boardroom', title: 'Vision & mission', pos: V(-18.4, 2.3, 10), tgt: V(-29.6, 2.85, 10), via: [V(-3.5, 1.75, 11.2), V(-8, 1.75, 10.1), V(-10, 1.75, 10), V(-13, 1.95, 10)] },
  { room: 'Boardroom', title: 'Organisation & operating model', pos: V(-16, 2.3, 7.6), tgt: V(-16, 2.9, 0.2), via: [V(-17.6, 2.4, 8.6)] },
  { room: 'Design & development lab', title: 'Product conceptualisation', pos: V(-17.2, 2.1, -10.2), tgt: V(-20.4, 2.8, -19.7), via: [V(-22.6, 2.0, 4.4), V(-25, 1.75, 1.5), V(-25, 1.75, -1.6), V(-22, 1.95, -6.4)] },
  { room: 'Design & development lab', title: 'Prototyping', pos: V(-16.3, 2.15, -3.4), tgt: V(-14.7, 1.05, -6.25), via: [V(-15.8, 1.95, -7.6)] },
  { room: 'Manufacturing line', title: 'Production process', pos: V(-9.0, 4.4, -1.6), tgt: V(1.5, 1.5, -12.5), via: [V(-12.6, 1.75, -4.6), V(-10, 1.75, -5), V(-8.6, 2.6, -3.6)], concept: true },
  { room: 'Manufacturing line', title: 'Quality control', pos: V(6.0, 1.95, -6.0), tgt: V(8.0, 1.45, -10.6), via: [V(-1.5, 3.2, -4.6), V(3.4, 2.3, -5.4)], concept: true },
  { room: 'Packaging & dispatch', title: 'Inventory & distribution', pos: V(13.6, 2.3, -3.6), tgt: V(20.5, 1.6, -13.5), via: [V(7.6, 1.75, -5), V(10, 1.75, -5), V(11.8, 1.9, -4.6)], concept: true },
  { room: 'Packaging & dispatch', title: 'Supplier strategy & scalability', pos: V(21.6, 2.25, -8), tgt: V(29.7, 2.9, -8), via: [V(17.4, 2.2, -5.4)] },
  { room: 'Showroom', title: 'Products & services', pos: V(20, 2.55, 3.4), tgt: V(20, 2.5, 19.8), via: [V(23.8, 1.95, -3.4), V(25, 1.75, -0.6), V(25, 1.75, 1.2), V(23, 2.2, 2.6)] },
  { room: 'Showroom', title: 'Signature collection', pos: V(24.35, 1.65, 10.4), tgt: V(24.35, 0.85, 15), via: [V(22.4, 2.1, 7)] },
  { room: 'Showroom', title: 'Bespoke collection', pos: V(15.65, 1.65, 10.4), tgt: V(15.65, 0.85, 15), via: [V(20, 1.95, 10.0)] },
  { room: 'Showroom', title: 'Who buys from FIGURA?', pos: V(15.5, 2.2, 8.6), tgt: V(15.5, 2.85, 0.2), via: [V(17.2, 2.0, 9.4)] },
  { room: 'Boardroom', title: '2027 growth strategy', pos: V(-18.4, 2.3, 10), tgt: V(-29.6, 2.85, 10), via: [V(12.6, 1.8, 9.8), V(10, 1.75, 10), V(4, 1.8, 10.6), V(-4, 1.8, 10.4), V(-10, 1.75, 10), V(-13, 1.95, 10)] },
  { room: 'Boardroom', title: 'Departmental goals', pos: V(-14.6, 2.45, 10), tgt: V(-21, 2.5, 10), via: [] },
  { room: 'Boardroom', title: '2027 financial outlook', pos: V(-18.4, 2.3, 10), tgt: V(-29.6, 2.85, 10), via: [] },
  { room: 'Boardroom', title: 'The investment opportunity', pos: V(-18.9, 2.3, 9.3), tgt: V(-29.6, 2.85, 10), via: [] },
  { room: 'Entrance', title: 'Thank you — Questions & discussion', pos: V(3.2, 2.1, 38.5), tgt: V(6.0, 2.75, 30.6), via: [V(-14, 1.95, 10), V(-10, 1.75, 10), V(-4, 1.75, 12.4), V(-0.4, 1.75, 17), V(0, 1.75, 20.6), V(1.2, 1.85, 25.5), V(1.7, 2.0, 33)] }
];
const ROOMS = [
  { name: 'Entrance', at: V(0, 0, 33), stop: 0 }, { name: 'Reception', at: V(0, 0, 10), stop: 1 },
  { name: 'Boardroom', at: V(-20, 0, 12), stop: 2 }, { name: 'Design lab', at: V(-20, 0, -10), stop: 4 },
  { name: 'Manufacturing', at: V(0, 0, -10), stop: 6 }, { name: 'Packaging & dispatch', at: V(20, 0, -10), stop: 8 },
  { name: 'Showroom', at: V(20, 0, 10), stop: 10 }, { name: 'Strategy & finance', at: V(-20, 0, 6), stop: 14 }
];
const OVERVIEW = { pos: V(0, 56, 36), tgt: V(0, 0, 2) };

// ------------------------------------------------------------------ renderer
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
setAniso(Math.min(16, renderer.capabilities.getMaxAnisotropy()));   // crisper text on screens seen at an angle

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.05, 900);
const world = buildWorld(scene);
const R = world.R;
// materials that tune envMapIntensity need an explicit envMap (scene.environment ignores the per-material value)
scene.traverse(o => {
  const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
  for (const m of mats) if (m.isMeshStandardMaterial && m.envMapIntensity !== 1 && !m.envMap) { m.envMap = scene.environment; m.envMapIntensity *= scene.environmentIntensity; m.needsUpdate = true; }
});

const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const ao = new GTAOPass(scene, camera, innerWidth, innerHeight);
ao.updateGtaoMaterial({ radius: 0.7, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 12 });
ao.blendIntensity = 0.85;
composer.addPass(ao);
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.32, 0.55, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ------------------------------------------------------------------ quality
const QUALITY = {
  // every preset renders at the display's native pixel density (up to 2x) so text and edges stay sharp;
  // speed is gained by dropping effects, not resolution
  // maxDpr caps the display's *current* pixel density (read live, so zoom / monitor changes stay sharp)
  high: { maxDpr: 2, shadow: 4096, bloom: true, ao: true, shadowEvery: 1, label: 'High' },
  balanced: { maxDpr: 2, shadow: 2048, bloom: true, ao: true, shadowEvery: 2, label: 'Balanced' },
  performance: { maxDpr: 1.5, shadow: 2048, bloom: true, ao: false, shadowEvery: 0, label: 'Performance' }
};
let quality = 'balanced', appliedDpr = 0;
const targetDpr = () => Math.min(QUALITY[quality].maxDpr, window.devicePixelRatio || 1);
function applyQuality(q) {
  quality = q; const Q = QUALITY[q];
  appliedDpr = targetDpr();
  renderer.setPixelRatio(appliedDpr); composer.setPixelRatio(appliedDpr);
  bloom.enabled = Q.bloom; ao.enabled = Q.ao;
  if (R.sun.shadow.mapSize.x !== Q.shadow) { R.sun.shadow.mapSize.set(Q.shadow, Q.shadow); R.sun.shadow.map?.dispose(); R.sun.shadow.map = null; }
  renderer.shadowMap.needsUpdate = true;
  resize();
  $('#btn-quality').textContent = Q.label;
}
function resize() {
  const w = innerWidth, h = innerHeight;
  if (w < 2 || h < 2) return;   // minimised / hidden window: keep the last valid size
  renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h;
  // keep wide framing on narrow / portrait screens
  // keep roughly the same horizontal framing on narrow screens (capped to avoid extreme distortion)
  camera.fov = camera.aspect < 1.3 ? Math.min(96, 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(33)) / camera.aspect) * 180 / Math.PI) : 50;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

// ------------------------------------------------------------------ tweens / timers
const tweens = [];
function tween(dur, fn, delay = 0) { tweens.push({ t: -delay, dur, fn }); }
function tickTweens(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i]; tw.t += dt; if (tw.t < 0) continue;
    const k = Math.min(1, tw.t / tw.dur); tw.fn(k); if (k >= 1) tweens.splice(i, 1);
  }
}

// ------------------------------------------------------------------ scene state per stop
let goalsShown = false;
function showGoals(on, delay = 0) {
  if (on === goalsShown) return; goalsShown = on;
  if (on) { R.goals.group.visible = true; R.goals.items.forEach((s, i) => s.mat.opacity = 0); R.goals.items.forEach((s, i) => tween(0.9, k => { s.mat.opacity = ease.outCubic(k); }, delay + i * 0.12)); }
  else { R.goals.items.forEach(s => { const o = s.mat.opacity; tween(0.5, k => { s.mat.opacity = o * (1 - k); if (k >= 1 && !goalsShown) R.goals.group.visible = false; }); }); }
}
function prepareFor(to, dur) {
  R.mainScreen.setContent(to >= 17 ? K.investment : to === 16 ? financeFrame(0) : to === 15 ? K.screenIdle : to === 14 ? K.growthStrategy : K.visionMission);
  R.monolith.setContent(to === 18 ? K.monolithThanks : K.monolithTitle, 1.0);
  showGoals(to === 15, Math.max(0, dur * 0.55));
  if (to !== 5) R.fold.reset();
}
// finance chart: animate the waterfall on the boardroom screen (quantised redraws keep texture uploads cheap)
const financeFrames = [];
function financeFrame(k) { const n = Math.round(k * 30); return financeFrames[n] || (financeFrames[n] = K.financeChart(n / 30)); }
function arrived(i) {
  if (i === 5) R.fold.play();
  if (i === 16) { let last = -1; tween(2.8, k => { if (current !== 16) return; const f = financeFrame(k); if (f !== last) { R.mainScreen.render(f); last = f; } }, 0.15); }
}

// ------------------------------------------------------------------ camera director
const UP = V(0, 1, 0);
const _m = new THREE.Matrix4();
function quatLook(eye, target) { _m.lookAt(eye, target, UP); return new THREE.Quaternion().setFromRotationMatrix(_m); }
function quatDir(eye, dir) { return quatLook(eye, eye.clone().add(dir)); }

const cam = {
  base: { pos: V(0, 0, 0), quat: new THREE.Quaternion() },
  travel: null, queue: null,
  parallax: { x: 0, y: 0, tx: 0, ty: 0 },
  idle: 0
};
function startTravel(points, endTarget, { mode = 'walk', speed = 4.6, min = 2.2, max = 9, onDone } = {}) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
  const len = curve.getLength();
  const dur = Math.min(max, Math.max(min, len / speed + 1.0));
  if (mode === 'walk' && len < 10) mode = 'glide';   // short hops: rotate between framings, never look backwards
  cam.travel = { curve, dur, t: 0, startQ: camera.quaternion.clone(), endQ: quatLook(points[points.length - 1], endTarget), endTarget, mode, onDone };
  return dur;
}
const _q = new THREE.Quaternion(), _qa = new THREE.Quaternion();
function updateCamera(dt, time) {
  const tr = cam.travel;
  if (tr) {
    tr.t += dt / tr.dur; const done = tr.t >= 1; const e = ease.inOutCubic(Math.min(1, tr.t));
    const p = tr.curve.getPointAt(e);
    if (tr.mode === 'walk') {
      const ahead = tr.curve.getPointAt(Math.min(1, e + 0.05)).sub(p); ahead.y *= 0.25;
      const wS = 1 - ease.smooth(0, 0.32, e), wE = ease.smooth(0.5, 0.97, e);
      if (ahead.lengthSq() > 1e-5) _qa.copy(quatDir(p, ahead.normalize())); else _qa.copy(tr.endQ);
      _q.copy(tr.startQ).slerp(_qa, 1 - wS).slerp(tr.endQ, wE);
    } else {
      _q.copy(tr.startQ).slerp(tr.endQ, ease.inOutSine(Math.min(1, tr.t)));
    }
    camera.position.copy(p); camera.quaternion.copy(_q);
    if (done) {
      cam.travel = null; cam.base.pos.copy(p); cam.base.quat.copy(tr.endQ); cam.idle = 0;
      cam.parallax.x = cam.parallax.y = 0;
      tr.onDone && tr.onDone();
      if (cam.queue) { const f = cam.queue; cam.queue = null; f(); }
    }
  } else {
    cam.idle += dt;
    const P = cam.parallax; const k = 1 - Math.exp(-dt * 2.5);
    P.x += (P.tx - P.x) * k; P.y += (P.ty - P.y) * k;
    const breathe = Math.min(1, cam.idle / 2);
    camera.position.copy(cam.base.pos);
    camera.position.y += Math.sin(time * 0.6) * 0.025 * breathe;
    camera.position.x += Math.sin(time * 0.37) * 0.03 * breathe;
    _q.setFromEuler(new THREE.Euler(-P.y * 0.035 * breathe, -P.x * 0.05 * breathe, 0, 'YXZ'));
    camera.quaternion.copy(cam.base.quat).multiply(_q);
  }
  R.roof.visible = camera.position.y < 6.4;
}

// ------------------------------------------------------------------ navigation
let current = -1;        // -1 = intro aerial, -2 = overview
let mode = 'intro';      // intro | tour | overview
let autoplay = false;
const busy = () => !!cam.travel;

function goTo(i, { hop = false } = {}) {
  i = Math.max(0, Math.min(STOPS.length - 1, i));
  if (busy()) { cam.queue = () => goTo(i, { hop }); return; }
  if (i === current && mode === 'tour') return;
  const S = STOPS[i]; const from = current;
  let pts, opts = {};
  if (mode === 'intro') {
    pts = [camera.position.clone(), V(8, 9, 58), V(4.5, 3.2, 44), S.pos.clone()]; opts = { min: 6, max: 7.5 };
  } else if (mode === 'overview' || hop) {
    const hi = 15;
    if (mode === 'overview') pts = [camera.position.clone(), V(S.pos.x * 0.6, 26, S.pos.z + 12), V(S.pos.x, hi, S.pos.z + 3), S.pos.clone()];
    else pts = [camera.position.clone(), V(camera.position.x, hi, camera.position.z), V(S.pos.x, hi, S.pos.z + 2), S.pos.clone()];
    opts = { mode: 'drone', min: 4, max: 6.5, speed: 10 };
  } else if (i === from + 1) {
    pts = [camera.position.clone(), ...S.via.map(v => v.clone()), S.pos.clone()];
  } else if (i === from - 1) {
    pts = [camera.position.clone(), ...STOPS[from].via.slice().reverse().map(v => v.clone()), S.pos.clone()];
  } else {
    return goTo(i, { hop: true });
  }
  // de-duplicate coincident points (e.g. identical camera positions)
  pts = pts.filter((p, k) => k === 0 || p.distanceTo(pts[k - 1]) > 0.05);
  if (pts.length < 2) pts.push(S.pos.clone().add(V(0, 0.001, 0)));
  mode = 'tour'; current = i;
  const dur = startTravel(pts, S.tgt, { ...opts, onDone: () => arrived(i) });
  prepareFor(i, dur);
  updateHUD(i, true);
  hideOverviewLabels();
}
function next() { if (mode === 'intro') return begin(); if (mode === 'overview') return goTo(Math.max(0, lastStop)); goTo(current + 1); }
function prev() { if (mode === 'intro') return; if (mode === 'overview') return goTo(Math.max(0, lastStop)); goTo(current - 1); }
let lastStop = 0;
function overview() {
  if (mode === 'intro') return;
  if (busy()) { cam.queue = overview; return; }
  if (mode === 'overview') return goTo(lastStop);
  lastStop = Math.max(0, current); mode = 'overview'; current = -2;
  const p = camera.position.clone();
  startTravel([p, V(p.x, 15, p.z), V(OVERVIEW.pos.x * 0.5 + p.x * 0.5, 34, (OVERVIEW.pos.z + p.z) / 2), OVERVIEW.pos.clone()], OVERVIEW.tgt, { mode: 'drone', min: 3.5, max: 5, speed: 14, onDone: showOverviewLabels });
  prepareFor(-1, 1);
  updateHUD(-2, true);
}
function begin() {
  if (mode !== 'intro') return;
  $('#intro').classList.add('gone'); document.body.classList.add('touring');
  goTo(0);
}

// ------------------------------------------------------------------ HUD
const prog = $('#progress');
STOPS.forEach((s, i) => {
  const b = document.createElement('button'); b.className = 'dot'; b.dataset.i = i;
  if (i > 0 && STOPS[i - 1].room !== s.room) b.classList.add('gap');
  b.innerHTML = `<span class="tip"><em>${s.room}</em>${s.title}</span>`;
  b.addEventListener('click', e => { e.stopPropagation(); if (mode === 'intro') { $('#intro').classList.add('gone'); document.body.classList.add('touring'); } goTo(i); });
  prog.appendChild(b);
});
function updateHUD(i, animate) {
  const room = i === -2 ? 'Overview' : STOPS[i].room; const title = i === -2 ? 'Select an environment' : STOPS[i].title;
  const el = $('#chapter');
  el.classList.remove('show'); void el.offsetWidth;
  $('#room').textContent = room; $('#title').textContent = title;
  $('#count').textContent = i >= 0 ? `${String(i + 1).padStart(2, '0')} / ${STOPS.length}` : '';
  el.classList.add('show');
  $('#concept').classList.toggle('on', i >= 0 && !!STOPS[i].concept);
  prog.querySelectorAll('.dot').forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('past', i >= 0 && k < i); });
  $('#btn-overview').classList.toggle('active', i === -2);
}
const labelBox = $('#labels');
ROOMS.forEach(r => {
  const b = document.createElement('button'); b.className = 'rlabel'; b.textContent = r.name;
  b.addEventListener('click', e => { e.stopPropagation(); goTo(r.stop); });
  r.el = b; labelBox.appendChild(b);
});
function showOverviewLabels() { if (mode === 'overview') labelBox.classList.add('on'); }
function hideOverviewLabels() { labelBox.classList.remove('on'); }
const _p = V(0, 0, 0);
function placeLabels() {
  if (!labelBox.classList.contains('on')) return;
  for (const r of ROOMS) { _p.copy(r.at).project(camera); r.el.style.transform = `translate(-50%,-50%) translate(${(_p.x + 1) / 2 * innerWidth}px, ${(1 - _p.y) / 2 * innerHeight}px)`; }
}

function toggleAuto(force) {
  autoplay = force ?? !autoplay; $('#btn-auto').classList.toggle('active', autoplay); $('#btn-auto').textContent = autoplay ? 'Pause' : 'Autoplay';
  toast(autoplay ? 'Autoplay on — advancing every 9 seconds' : 'Autoplay off');
  if (autoplay && mode === 'intro') begin();
}
function toggleFS() { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); }
function cycleQuality() { const order = ['high', 'balanced', 'performance']; applyQuality(order[(order.indexOf(quality) + 1) % 3]); toast(`Quality: ${QUALITY[quality].label}`); }
let toastT; function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }

$('#btn-begin').addEventListener('click', e => { e.stopPropagation(); begin(); });
$('#btn-next').addEventListener('click', e => { e.stopPropagation(); next(); });
$('#btn-prev').addEventListener('click', e => { e.stopPropagation(); prev(); });
$('#btn-overview').addEventListener('click', e => { e.stopPropagation(); overview(); });
$('#btn-auto').addEventListener('click', e => { e.stopPropagation(); toggleAuto(); });
$('#btn-fs').addEventListener('click', e => { e.stopPropagation(); toggleFS(); });
$('#btn-quality').addEventListener('click', e => { e.stopPropagation(); cycleQuality(); });

addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const k = e.key;
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
  else if (k === 'Home') { if (mode !== 'intro') goTo(0); }
  else if (k === 'End') { if (mode !== 'intro') goTo(STOPS.length - 1); }
  else if (k === 'm' || k === 'M' || k === 'o' || k === 'O' || k === 'Escape' && mode === 'overview') overview();
  else if (k === 'a' || k === 'A') toggleAuto();
  else if (k === 'f' || k === 'F') toggleFS();
  else if (k === 'h' || k === 'H') document.body.classList.toggle('nohud');
  else if (k === 'q' || k === 'Q') cycleQuality();
  else if (k === 'p' || k === 'P') $('#stats').classList.toggle('on');
  else if (/^[0-9]$/.test(k) && mode !== 'intro') { const r = ROOMS[(+k + 9) % 10]; if (r) goTo(r.stop); }
});
addEventListener('pointermove', e => { cam.parallax.tx = (e.clientX / innerWidth - 0.5) * 2; cam.parallax.ty = (e.clientY / innerHeight - 0.5) * 2; });
document.addEventListener('mouseleave', () => { cam.parallax.tx = cam.parallax.ty = 0; });

// ------------------------------------------------------------------ main loop
const clock = new THREE.Clock();
let introT = 0, frames = 0, fpsAcc = 0, perfCheck = { t: 0, n: 0, done: false }, shadowFrame = 0;
function frame() {
  const raw = clock.getDelta(); const dt = Math.min(0.1, raw); const t = clock.elapsedTime;
  if (mode === 'intro' && !cam.travel) {
    introT += dt;
    const a = -0.9 + introT * 0.04; const r = 62;
    camera.position.set(Math.sin(a) * r, 24 + Math.sin(introT * 0.1) * 2, 8 + Math.cos(a) * r);
    camera.lookAt(0, 0, 2);
    R.roof.visible = false;
  } else updateCamera(dt, t);
  if (autoplay && mode === 'tour' && !cam.travel && cam.idle > 9) { if (current < STOPS.length - 1) next(); else toggleAuto(false); }
  world.update(dt, t); tickPanels(dt); tickTweens(dt); placeLabels();
  const Q = QUALITY[quality];
  if (Q.shadowEvery === 0) renderer.shadowMap.autoUpdate = false;
  else { renderer.shadowMap.autoUpdate = false; if (++shadowFrame % Q.shadowEvery === 0) renderer.shadowMap.needsUpdate = true; }
  renderer.info.reset();
  if (innerWidth >= 2 && innerHeight >= 2) {
    if (targetDpr() !== appliedDpr) { const keepAo = ao.enabled; applyQuality(quality); ao.enabled = keepAo; }   // zoom / moved to another screen
    else if (camera.aspect !== innerWidth / innerHeight) resize();   // catches size changes that fired no resize event
    composer.render(dt);
  }
  // fps + auto quality fallback
  frames++; fpsAcc += dt;
  if (fpsAcc > 0.5) { $('#stats').textContent = `${Math.round(frames / fpsAcc)} fps · ${renderer.info.render.calls} calls · ${QUALITY[quality].label}`; frames = 0; fpsAcc = 0; }
  // ignore stalls (hidden / backgrounded window) so they never trigger a quality downgrade
  if (mode !== 'intro' && !perfCheck.done && raw < 0.25 && document.visibilityState === 'visible') {
    perfCheck.t += raw; perfCheck.n++;
    // two-step fallback: first switch off ambient occlusion (keeps full sharpness), then Performance only if still slow
    if (perfCheck.t > 4) {
      const fps = perfCheck.n / perfCheck.t;
      if (fps < 40 && ao.enabled && !perfCheck.aoDropped) { ao.enabled = false; perfCheck.aoDropped = true; perfCheck.t = 0; perfCheck.n = 0; }
      else { perfCheck.done = true; if (fps < 30 && quality !== 'performance') { applyQuality('performance'); toast('Switched to Performance quality for smooth motion (press Q to change)'); } }
    }
  }
  requestAnimationFrame(frame);
}

applyQuality('balanced');
renderer.shadowMap.needsUpdate = true;
updateHUD(0, false);
// warm-up: compile shaders before revealing
renderer.compile(scene, camera);
requestAnimationFrame(() => {
  document.body.classList.add('ready');
  $('#btn-begin').disabled = false; $('#btn-begin').textContent = 'Begin the tour';
  frame();
});
renderer.info.autoReset = false;
function snap(i) {
  const S = STOPS[i]; cam.travel = null; cam.queue = null;
  if (mode === 'intro') { $('#intro').classList.add('gone'); document.body.classList.add('touring'); }
  mode = 'tour'; current = i; prepareFor(i, 0); arrived(i); updateHUD(i, false);
  cam.base.pos.copy(S.pos); cam.base.quat.copy(quatLook(S.pos, S.tgt)); camera.position.copy(S.pos); camera.quaternion.copy(cam.base.quat);
}
// dev capture: render one frame at a fixed size and return a JPEG data URL (canvas + HUD not included)
function capture(w = 1600, h = 900) {
  const ow = innerWidth, oh = innerHeight; renderer.setPixelRatio(1); composer.setPixelRatio(1);
  renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.fov = 50; camera.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate = true; composer.render(0.016);
  const url = renderer.domElement.toDataURL('image/jpeg', 0.85);
  applyQuality(quality);
  return url;
}
// dev: render the camera pose at fraction t of the transition into stop i
function scrub(i, t) {
  const from = STOPS[i - 1], S = STOPS[i];
  let pts = [from.pos.clone(), ...S.via.map(v => v.clone()), S.pos.clone()];
  pts = pts.filter((p, k) => k === 0 || p.distanceTo(pts[k - 1]) > 0.05);
  camera.position.copy(from.pos); camera.quaternion.copy(quatLook(from.pos, from.tgt));
  const dur = startTravel(pts, S.tgt, {}); const tr = cam.travel; tr.onDone = null;
  updateCamera(t * dur, 0); const pose = { p: camera.position.clone(), q: camera.quaternion.clone() };
  cam.travel = null; camera.position.copy(pose.p); camera.quaternion.copy(pose.q); cam.base.pos.copy(pose.p); cam.base.quat.copy(pose.q);
  return tr.mode;
}
function bench(n = 20) {
  const gl = renderer.getContext(); const px = new Uint8Array(4);
  composer.render(0.016); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const t0 = performance.now(); let calls = 0, tris = 0;
  for (let k = 0; k < n; k++) { renderer.info.reset(); if (QUALITY[quality].shadowEvery && k % QUALITY[quality].shadowEvery === 0) renderer.shadowMap.needsUpdate = true; composer.render(0.016); calls = renderer.info.render.calls; tris = renderer.info.render.triangles; }
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  return { ms: +((performance.now() - t0) / n).toFixed(1), calls, tris, quality, size: [renderer.domElement.width, renderer.domElement.height] };
}
// dev: run the frame logic (no rendering) for `sec` simulated seconds
function simulate(sec, step = 1 / 60) { for (let s = 0; s < sec; s += step) { updateCamera(step, s); tickTweens(step); tickPanels(step); } return { current, mode, busy: busy(), pos: camera.position.toArray().map(v => +v.toFixed(2)) }; }
function advance(sec) { for (let t = 0; t < sec; t += 0.05) { tickTweens(0.05); tickPanels(0.05); } }
window.__figura = { Curve: THREE.CatmullRomCurve3, scrub, bench, simulate, next, prev, setQuality: applyQuality, scene, goTo, snap, capture, advance, STOPS, camera, renderer, overview, get current() { return current; }, get busy() { return busy(); } };
