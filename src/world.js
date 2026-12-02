import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as U from './util.js';
import { makeScreen, makeDecal } from './panels.js';
import * as K from './content.js';
import imgJewellery from './assets/jewellery.jpg';
import imgRetail from './assets/retail.jpg';
import imgFragrance from './assets/fragrance.jpg';
import imgGifting from './assets/gifting.jpg';

const H = 6;          // ceiling height
const T = 0.3;        // wall thickness

export function buildWorld(scene) {
  const R = {};
  const updaters = [];
  const onUpdate = f => updaters.push(f);

  // ------------------------------------------------------------------ materials
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const M = {
    plaster: std({ color: 0xE9E3D6, roughness: 0.92 }),
    labWhite: std({ color: 0xF0EEE9, roughness: 0.9 }),
    graphite: std({ color: 0x2B302E, roughness: 0.85 }),
    dispatchWall: std({ color: 0x40463F, roughness: 0.9 }),
    greenWall: std({ color: 0x0C2A21, roughness: 0.8 }),
    ext: std({ color: 0x0B2B21, roughness: 0.55, metalness: 0.15 }),
    edge: std({ color: 0x1a1f1d, roughness: 0.8 }),
    gold: std({ color: 0xC9A44A, metalness: 1, roughness: 0.26 }),
    goldSoft: std({ color: 0xB8964A, metalness: 1, roughness: 0.42 }),
    bronze: std({ color: 0x3a3228, metalness: 0.9, roughness: 0.4 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xa9c4bc, roughness: 0.04, metalness: 0.0, transparent: true, opacity: 0.16, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide }),
    walnut: std({ map: U.woodTex({ seed: 21, repeat: [1, 0.3] }), color: 0x8a6448, roughness: 0.38 }),
    darkWood: std({ map: U.woodTex({ seed: 4, repeat: [2, 1] }), color: 0x5a4030, roughness: 0.5 }),
    leather: std({ color: 0x123A2D, roughness: 0.55 }),
    black: std({ color: 0x141615, roughness: 0.5, metalness: 0.3 }),
    steel: std({ color: 0x5d6360, roughness: 0.45, metalness: 0.8 }),
    darkSteel: std({ color: 0x24282a, roughness: 0.5, metalness: 0.6 }),
    machineGreen: std({ color: 0x103b2e, roughness: 0.45, metalness: 0.35 }),
    kraft: std({ color: 0xB08A5E, roughness: 0.85 }),
    ivoryBoard: std({ color: 0xEEE7D6, roughness: 0.8 }),
    greenPaper: std({ map: U.paperTex({ base: '#0E3428' }), roughness: 0.62 }),
    velvet: std({ color: 0x0A2C22, roughness: 1.0 }),
    white: std({ color: 0xF4F2ED, roughness: 0.55 }),
    lacquer: std({ color: 0x0B2B22, roughness: 0.22, metalness: 0.1 }),
    marbleTop: std({ map: U.marbleTex({ seed: 17, repeat: [1, 1] }), roughness: 0.2 }),
    hedge: std({ color: 0x1C3324, roughness: 0.95 }),
    stone: std({ color: 0x55534c, roughness: 0.9 }),
  };
  const glow = (hex, k = 3) => { const m = new THREE.MeshBasicMaterial({ color: hex }); m.color.multiplyScalar(k); m.toneMapped = false; return m; };
  M.led = glow(0xFFE7C2, 3.2);
  M.ledCool = glow(0xF4F1EA, 2.6);
  M.ledGold = glow(0xE8C56E, 2.4);
  M.statusGreen = glow(0x5CFF9C, 2.2);

  // ------------------------------------------------------------------ helpers
  function mesh(geo, mat, x = 0, y = 0, z = 0, { cast = true, receive = true, parent = scene } = {}) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = receive; parent.add(m); return m;
  }
  const box = (w, h, d, mat, x, y, z, o) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, o);
  const rbox = (w, h, d, r, mat, x, y, z, o) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z, o);
  const cyl = (rt, rb, h, mat, x, y, z, seg = 32, o) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, o);
  function group(x = 0, y = 0, z = 0, parent = scene) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
  function faceTo(obj, tx, tz) { obj.rotation.y = Math.atan2(tx - obj.position.x, tz - obj.position.z); }

  // wall with openings. axis 'x' => plane x=c, spans z a0..a1 ; axis 'z' => plane z=c, spans x a0..a1
  function wall(axis, c, a0, a1, openings, matPos, matNeg) {
    const segs = []; let cur = a0 - T / 2; const end = a1 + T / 2;
    openings.sort((p, q) => p.c - q.c);
    for (const o of openings) {
      const s0 = o.c - o.w / 2, s1 = o.c + o.w / 2; const y0 = o.y0 || 0, y1 = o.y1 || 3.2;
      if (s0 > cur) segs.push([cur, s0, 0, H]);
      if (y0 > 0) segs.push([s0, s1, 0, y0]);
      segs.push([s0, s1, y1, H]); cur = s1;
      if (!o.noFrame) doorFrame(axis, c, o.c, o.w, y0, y1);
    }
    if (cur < end) segs.push([cur, end, 0, H]);
    const mats = axis === 'x' ? [matPos, matNeg, M.edge, M.edge, M.edge, M.edge] : [M.edge, M.edge, M.edge, M.edge, matPos, matNeg];
    for (const [s0, s1, y0, y1] of segs) {
      const len = s1 - s0, h = y1 - y0, mid = (s0 + s1) / 2;
      const geo = axis === 'x' ? new THREE.BoxGeometry(T, h, len) : new THREE.BoxGeometry(len, h, T);
      const m = new THREE.Mesh(geo, mats); m.castShadow = true; m.receiveShadow = true;
      if (axis === 'x') m.position.set(c, y0 + h / 2, mid); else m.position.set(mid, y0 + h / 2, c);
      scene.add(m);
    }
  }
  function doorFrame(axis, c, center, w, y0, y1) {
    const t = 0.06, d = T + 0.04;
    const parts = [[t, y1 - y0, center - w / 2 + t / 2, (y0 + y1) / 2], [t, y1 - y0, center + w / 2 - t / 2, (y0 + y1) / 2], [w, t, center, y1 - t / 2]];
    if (y0 > 0) parts.push([w, t, center, y0 + t / 2]);
    for (const [a, h, s, y] of parts) {
      if (axis === 'x') box(d, h, a, M.goldSoft, c, y, s, { cast: false }); else box(a, h, d, M.goldSoft, s, y, c, { cast: false });
    }
  }
  function floor(x0, x1, z0, z1, mat) {
    const m = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat, (x0 + x1) / 2, 0, (z0 + z1) / 2, { cast: false });
    m.rotation.x = -Math.PI / 2; return m;
  }
  function ceiling(x0, x1, z0, z1, mat) {
    const m = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat, (x0 + x1) / 2, H, (z0 + z1) / 2, { cast: true, receive: false });
    m.rotation.x = Math.PI / 2; return m;
  }
  function sign(label, x, y, z, ry) {
    const s = makeScreen({ w: 1.9, h: 0.36, ppm: 400, draw: K.doorSign(label), bezel: false });
    s.group.position.set(x, y, z); s.group.rotation.y = ry; scene.add(s.group); return s;
  }
  function chair(x, z, ry, parent = scene) {
    const g = group(x, 0, z, parent); g.rotation.y = ry;
    rbox(0.56, 0.09, 0.54, 0.03, M.leather, 0, 0.47, 0, { parent: g });
    rbox(0.54, 0.56, 0.07, 0.03, M.leather, 0, 0.8, -0.25, { parent: g });
    cyl(0.025, 0.025, 0.42, M.goldSoft, 0, 0.23, 0, 12, { parent: g });
    cyl(0.26, 0.26, 0.025, M.black, 0, 0.015, 0, 24, { parent: g });
    return g;
  }
  function vase(x, z, h = 1.3) {
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(0.08 + Math.sin(t * Math.PI) * 0.22 + (1 - t) * 0.04, t * h)); }
    const v = mesh(new THREE.LatheGeometry(pts, 40), M.lacquer, x, 0, z);
    const rim = mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 32), M.gold, x, h, z); rim.rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) {
      const b = cyl(0.008, 0.012, 1.1 + i * 0.12, M.bronze, x, h + 0.45, z, 6);
      b.rotation.z = (i - 2) * 0.16; b.rotation.x = (i % 2 ? 0.1 : -0.1);
    }
    return v;
  }

  // ------------------------------------------------------------------ sky, ground, fog
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vP; void main(){ float h = vP.y;
      vec3 top = vec3(0.004,0.014,0.016); vec3 mid = vec3(0.018,0.05,0.052); vec3 hor = vec3(0.32,0.17,0.08);
      vec3 col = mix(hor, mid, smoothstep(0.0, 0.16, h)); col = mix(col, top, smoothstep(0.16, 0.65, h));
      col = mix(col, vec3(0.012,0.016,0.015), smoothstep(0.0, -0.08, h));
      gl_FragColor = vec4(col, 1.0); }`
  }));
  sky.renderOrder = -10; scene.add(sky);
  scene.fog = new THREE.Fog(0x0b1513, 70, 210);

  const ground = mesh(new THREE.PlaneGeometry(600, 600), std({ color: 0x121815, roughness: 0.96 }), 0, -0.02, 0, { cast: false });
  ground.rotation.x = -Math.PI / 2;

  // ------------------------------------------------------------------ floors & ceilings
  floor(-10, 10, 0, 20, std({ map: U.marbleTex({ seed: 3, repeat: [4, 4], base: '#E2DCCF' }), roughness: 0.32, envMapIntensity: 0.35 }));               // reception
  floor(-30, -10, 0, 20, std({ map: U.woodTex({ seed: 7, repeat: [8, 8] }), roughness: 0.45, envMapIntensity: 0.4 }));                // boardroom
  floor(-30, -10, -20, 0, std({ map: U.concreteTex({ base: '#bdbab3', repeat: [4, 4] }), roughness: 0.55 }));   // lab
  floor(-10, 10, -20, 0, std({ map: U.concreteTex({ base: '#4a514e', seed: 2, repeat: [5, 5], speck: 0.05 }), roughness: 0.32, envMapIntensity: 0.35 })); // factory
  floor(10, 30, -20, 0, std({ map: U.concreteTex({ base: '#8f8d87', seed: 6, repeat: [5, 5] }), roughness: 0.6 }));  // dispatch
  floor(10, 30, 0, 20, std({ map: U.marbleTex({ base: '#17221E', vein: 'rgba(220,210,190,', seed: 8, repeat: [3, 3], dark: true }), roughness: 0.42, envMapIntensity: 0.1 })); // showroom

  const ceilLight = std({ color: 0xE6E0D3, roughness: 0.95 });
  const ceilDark = std({ color: 0x161a19, roughness: 0.95 });
  ceiling(-10, 10, 0, 20, ceilLight); ceiling(-30, -10, 0, 20, ceilLight); ceiling(-30, -10, -20, 0, ceilLight);
  ceiling(-10, 10, -20, 0, ceilDark); ceiling(10, 30, -20, 0, ceilDark); ceiling(10, 30, 0, 20, std({ color: 0x0c1412, roughness: 0.95 }));

  // ------------------------------------------------------------------ walls
  const door = (c) => ({ c, w: 2.6, y1: 3.2 });
  // perimeter
  wall('z', -20, -30, -10, [], M.labWhite, M.ext);
  wall('z', -20, -10, 10, [], M.graphite, M.ext);
  wall('z', -20, 10, 30, [{ c: 27, w: 3.8, y1: 3.9 }], M.dispatchWall, M.ext);
  wall('x', -30, -20, 0, [], M.labWhite, M.ext);
  wall('x', -30, 0, 20, [], M.plaster, M.ext);
  wall('x', 30, -20, 0, [], M.ext, M.dispatchWall);
  wall('x', 30, 0, 20, [], M.ext, M.greenWall);
  wall('z', 20, 10, 30, [], M.ext, M.greenWall);
  // interior
  wall('x', -10, 0, 20, [door(10)], M.plaster, M.plaster);
  wall('x', -10, -20, 0, [door(-5)], M.graphite, M.labWhite);
  wall('x', 10, 0, 20, [door(10)], M.greenWall, M.plaster);
  wall('x', 10, -20, 0, [door(-5), { c: -12, w: 1.5, y0: 0.4, y1: 1.7 }], M.dispatchWall, M.graphite);
  wall('z', 0, -30, -10, [door(-25)], M.plaster, M.labWhite);
  wall('z', 0, -10, 10, [], M.plaster, M.graphite);
  wall('z', 0, 10, 30, [door(25)], M.greenWall, M.dispatchWall);

  // glazed façade (boardroom + reception), z = 20, x -30..10
  {
    const band = new THREE.Mesh(new THREE.BoxGeometry(40 + T, 1.6, T), [M.edge, M.edge, M.edge, M.edge, M.ext, M.plaster]);
    band.position.set(-10, 5.2, 20); band.castShadow = true; band.receiveShadow = true; scene.add(band);
    for (let x = -30; x <= 10.01; x += 2.5) {
      if (x > -2.5 && x < 2.5) continue;
      box(0.1, 4.4, 0.22, M.bronze, x, 2.2, 20);
    }
    for (let x = -30; x < 10; x += 2.5) {
      const cx = x + 1.25; if (cx > -2.5 && cx < 2.5) continue;
      const g = mesh(new THREE.PlaneGeometry(2.4, 4.4), M.glass, cx, 2.2, 20, { cast: false, receive: false }); g.renderOrder = 1;
    }
    // entrance: slid-open glass doors + canopy
    for (const s of [-1, 1]) { const g = mesh(new THREE.PlaneGeometry(2.0, 3.6), M.glass, s * 3.1, 1.8, 20.25, { cast: false, receive: false }); g.renderOrder = 1; }
    box(0.1, 4.4, 0.22, M.gold, -2.05, 2.2, 20); box(0.1, 4.4, 0.22, M.gold, 2.05, 2.2, 20);
    box(7, 0.18, 3.2, M.ext, 0, 4.3, 21.6); box(7, 0.02, 3.0, glow(0xFFE7C2, 1.4), 0, 4.2, 21.6, { cast: false });
    // façade sign
    const signM = makeDecal({ w: 11, h: 1.2, ppm: 260, draw: K.facadeSign, kind: 'gold', emissive: 1.4 });
    signM.position.set(-0.2, 5.2, 20.17); scene.add(signM);
    // showroom exterior fins
    for (let x = 10.5; x < 30; x += 0.9) box(0.06, H, 0.18, M.goldSoft, x, H / 2, 20.24, { cast: false });
    // parapet / roof edge
    R.roof = box(60.6, 0.25, 40.6, M.ext, 0, H + 0.22, 0, { receive: false });
  }

  // ------------------------------------------------------------------ lights
  scene.add(new THREE.HemisphereLight(0xfff3e0, 0x3a362e, 0.85));
  const sun = new THREE.DirectionalLight(0xffe2bc, 1.6);
  sun.position.set(14, 42, 20); sun.target.position.set(0, 0, 2);
  sun.castShadow = true; const sc = sun.shadow.camera; sc.left = -42; sc.right = 42; sc.top = 42; sc.bottom = -42; sc.near = 5; sc.far = 100;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  scene.add(sun, sun.target); R.sun = sun;

  // the roof slab blocks the sun; it exists only as a silhouette, so it must not cast
  scene.traverse(o => { if (o.isMesh && o.position.y > H) o.castShadow = false; });

  buildExterior(); buildReception(); buildBoardroom(); buildLab(); buildFactory(); buildDispatch(); buildShowroom();

  // ================================================================== EXTERIOR
  function buildExterior() {
    const plaza = mesh(new THREE.PlaneGeometry(64, 36), std({ map: U.paverTex({ repeat: [16, 9] }), roughness: 0.82 }), 0, 0.005, 38, { cast: false });
    plaza.rotation.x = -Math.PI / 2;
    const walk = mesh(new THREE.PlaneGeometry(5, 34), std({ map: U.marbleTex({ seed: 30, repeat: [1, 6], base: '#cfc8b9' }), roughness: 0.3 }), 0, 0.01, 37, { cast: false });
    walk.rotation.x = -Math.PI / 2;
    // reflecting pools
    for (const [x0, x1] of [[-15, -5], [10, 17]]) {
      const cx = (x0 + x1) / 2, w = x1 - x0;
      box(w + 0.5, 0.35, 15.5, M.stone, cx, 0.175, 33);
      const water = mesh(new THREE.PlaneGeometry(w, 15), std({ color: 0x050a09, roughness: 0.06, metalness: 0.5, envMapIntensity: 0.35 }), cx, 0.33, 33, { cast: false });
      water.rotation.x = -Math.PI / 2;
    }
    // bollards
    for (let z = 24; z <= 52; z += 4) for (const s of [-1, 1]) {
      cyl(0.09, 0.11, 0.9, M.black, s * 3.1, 0.45, z, 16);
      cyl(0.095, 0.095, 0.12, M.ledGold, s * 3.1, 0.82, z, 16, { cast: false });
    }
    // planters along façade
    for (const [x0, x1] of [[-29, -3.5], [3.5, 29]]) {
      const cx = (x0 + x1) / 2, w = x1 - x0;
      box(w, 0.7, 1.2, M.stone, cx, 0.35, 21.4);
      rbox(w - 0.2, 0.5, 1.0, 0.22, M.hedge, cx, 0.85, 21.4);
    }
    // sculptural trees
    const leaf = std({ color: 0x1d3a29, roughness: 0.9, flatShading: true });
    for (const [x, z] of [[-22, 30], [-24, 44], [22, 31], [25, 45], [-9, 50], [10, 50]]) {
      cyl(0.12, 0.18, 3.2, M.bronze, x, 1.6, z, 10);
      for (let i = 0; i < 4; i++) {
        const r = 1.1 + (i % 2) * 0.4; const b = mesh(new THREE.IcosahedronGeometry(r, 1), leaf, x + Math.sin(i * 2.1) * 0.8, 3.6 + i * 0.45, z + Math.cos(i * 2.1) * 0.8);
        b.scale.y = 0.8;
      }
    }
    // monolith (title / thank-you)
    const mono = group(6.2, 0, 31);
    mono.rotation.y = Math.atan2(3.2 - 6.2, 38.5 - 31);
    box(3.9, 0.3, 0.9, M.stone, 0, 0.15, 0, { parent: mono });
    box(3.7, 5.3, 0.45, M.black, 0, 2.95, -0.05, { parent: mono });
    const ms = makeScreen({ w: 3.4, h: 4.9, ppm: 430, draw: K.monolithTitle, bezel: false });
    ms.group.position.set(0, 2.95, 0.18); mono.add(ms.group); R.monolith = ms;
    box(3.7, 0.03, 0.47, M.gold, 0, 5.6, -0.05, { parent: mono, cast: false });
    const pl = new THREE.PointLight(0xffd9a0, 18, 14, 1.6); pl.position.set(1.5, 2.5, 4.5); mono.add(pl);
    const el = new THREE.PointLight(0xffd9a0, 30, 16, 1.6); el.position.set(0, 3.6, 23); scene.add(el);
  }

  // ================================================================== RECEPTION
  function buildReception() {
    // fluted logo wall
    const slat = new THREE.BoxGeometry(0.075, 5.6, 0.07);
    const n = 150; const inst = new THREE.InstancedMesh(slat, std({ color: 0x0D3328, roughness: 0.6 }), n);
    const mtx = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { mtx.makeTranslation(-7.45 + i * 0.1, 2.95, 0.2); inst.setMatrixAt(i, mtx); }
    inst.receiveShadow = true; scene.add(inst);
    box(15.2, 5.7, 0.05, std({ color: 0x082219, roughness: 0.8 }), 0, 2.95, 0.17, { cast: false });
    box(15.4, 0.05, 0.12, M.gold, 0, 0.15, 0.24, { cast: false }); box(15.4, 0.05, 0.12, M.gold, 0, 5.78, 0.24, { cast: false });
    const goldM = makeDecal({ w: 7.5, h: 2.85, ppm: 330, draw: K.receptionGold, kind: 'gold', emissive: 0.25 });
    goldM.position.set(0, 4.0, 0.27); scene.add(goldM);
    const printM = makeDecal({ w: 11, h: 2.2, ppm: 300, draw: K.receptionPrint, kind: 'print' });
    printM.position.set(0, 1.3, 0.27); scene.add(printM);
    // wash light on wall
    const wash = new THREE.SpotLight(0xffe2b0, 30, 16, 0.75, 0.8, 1.4); wash.position.set(0, 5.6, 5); wash.target.position.set(0, 2.8, 0); scene.add(wash, wash.target);
    // reception desk
    const desk = group(5.6, 0, 5.4); desk.rotation.y = -0.45;
    rbox(3.8, 1.05, 0.85, 0.06, M.marbleTop, 0, 0.525, 0, { parent: desk });
    box(3.84, 0.04, 0.9, M.gold, 0, 0.75, 0, { parent: desk, cast: false });
    rbox(4.0, 0.06, 1.05, 0.02, M.lacquer, 0, 1.08, 0.05, { parent: desk });
    box(3.4, 0.02, 0.02, M.ledGold, 0, 0.06, 0.44, { parent: desk, cast: false });
    // lounge
    for (const z of [7.4, 12.6]) {
      const s = group(-6.6, 0, z); s.rotation.y = z < 10 ? 0 : Math.PI;
      rbox(2.6, 0.42, 0.95, 0.12, std({ color: 0x0F3A2D, roughness: 1 }), 0, 0.3, 0, { parent: s });
      rbox(2.6, 0.55, 0.22, 0.1, std({ color: 0x0F3A2D, roughness: 1 }), 0, 0.62, -0.4, { parent: s });
      box(2.5, 0.1, 0.85, M.goldSoft, 0, 0.05, 0, { parent: s, cast: false });
    }
    cyl(0.7, 0.7, 0.05, M.marbleTop, -6.6, 0.42, 10, 48); cyl(0.05, 0.05, 0.4, M.gold, -6.6, 0.2, 10, 12); cyl(0.4, 0.4, 0.02, M.gold, -6.6, 0.01, 10, 32);
    const rug = mesh(new THREE.CircleGeometry(3.2, 64), std({ color: 0x0E2F25, roughness: 1 }), -6.6, 0.006, 10, { cast: false }); rug.rotation.x = -Math.PI / 2;
    const rugRim = mesh(new THREE.RingGeometry(3.15, 3.2, 64), M.gold, -6.6, 0.008, 10, { cast: false }); rugRim.rotation.x = -Math.PI / 2;
    // chandelier
    const ring = mesh(new THREE.TorusGeometry(1.9, 0.05, 12, 96), M.gold, 0, 4.4, 9, { cast: false }); ring.rotation.x = Math.PI / 2;
    const ring2 = mesh(new THREE.TorusGeometry(1.86, 0.02, 8, 96), M.led, 0, 4.36, 9, { cast: false }); ring2.rotation.x = Math.PI / 2;
    const ring3 = mesh(new THREE.TorusGeometry(1.2, 0.035, 12, 96), M.gold, 0, 4.0, 9, { cast: false }); ring3.rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; cyl(0.006, 0.006, 1.6, M.black, Math.cos(a) * 1.9, 5.2, 9 + Math.sin(a) * 1.9, 4, { cast: false }); }
    const pl = new THREE.PointLight(0xffdcae, 26, 10.5, 1); pl.position.set(0, 4.0, 10); scene.add(pl);
    vase(-8.6, 1.3); vase(8.6, 1.3, 1.1);
    sign('Boardroom', -9.82, 3.62, 10, Math.PI / 2);
    sign('Showroom', 9.82, 3.62, 10, -Math.PI / 2);
  }

  // ================================================================== BOARDROOM
  function buildBoardroom() {
    // walnut feature wall + main screen
    box(0.06, 5.6, 11, M.darkWood, -29.82, 2.95, 10, { cast: false });
    const main = makeScreen({ w: 9, h: 4.6, ppm: 340, draw: K.visionMission });
    main.group.position.set(-29.72, 2.95, 10); main.group.rotation.y = Math.PI / 2; scene.add(main.group); R.mainScreen = main;
    const org = makeScreen({ w: 7.5, h: 4.2, ppm: 340, draw: K.orgChart });
    org.group.position.set(-16, 2.95, 0.23); scene.add(org.group); R.orgScreen = org;
    box(8.6, 5.3, 0.06, M.darkWood, -16, 2.95, 0.18, { cast: false });
    // table
    rbox(9, 0.07, 2.4, 0.03, M.walnut, -20.5, 0.74, 10);
    box(8.6, 0.004, 0.06, M.gold, -20.5, 0.777, 10, { cast: false });
    for (const x of [-23.5, -17.5]) rbox(0.5, 0.7, 1.3, 0.04, M.black, x, 0.35, 10);
    for (let i = 0; i < 7; i++) { const x = -24.2 + i * 1.23; chair(x, 8.35, 0); chair(x, 11.65, Math.PI); }
    // pendant
    box(8, 0.05, 0.22, M.gold, -20.5, 4.6, 10, { cast: false }); box(7.8, 0.01, 0.16, M.led, -20.5, 4.57, 10, { cast: false });
    for (const x of [-24, -17]) cyl(0.005, 0.005, 1.4, M.black, x, 5.3, 10, 4, { cast: false });
    const bl = new THREE.PointLight(0xffdfb5, 30, 10.5, 1); bl.position.set(-20, 4.4, 10); scene.add(bl);
    // credenza + vases
    rbox(4, 0.8, 0.55, 0.03, M.darkWood, -16, 0.4, 19.4); box(4.02, 0.02, 0.57, M.gold, -16, 0.81, 19.4, { cast: false });
    vase(-28.6, 18.6, 1.2); vase(-28.6, 1.4, 1.0);
    sign('Reception', -10.18, 3.62, 10, -Math.PI / 2);
    sign('Design Lab', -25, 3.62, 0.18, 0);

    // ---- departmental goals (holographic cards)
    const goals = group(0, 0, 0); goals.visible = false; goals.userData.dynamic = true; R.goals = { group: goals, items: [] };
    const camP = new THREE.Vector3(-14.6, 2.4, 10);
    const title = makeScreen({ w: 7.6, h: 0.6, ppm: 260, draw: K.goalsTitle, bezel: false, transparent: true });
    title.group.position.set(-21, 3.78, 10); faceTo(title.group, camP.x, camP.z); goals.add(title.group); R.goals.items.push(title);
    K.GOALS.forEach(([role, g], i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const s = makeScreen({ w: 2.3, h: 1.12, ppm: 420, draw: K.goalCard(role, g), bezel: false, transparent: true });
      s.group.position.set(-21 - (col === 1 ? 0 : 0.45), 2.92 - row * 1.26, 10 - (col - 1) * 2.62);
      faceTo(s.group, camP.x, camP.z); goals.add(s.group); R.goals.items.push(s);
    });
    R.goals.items.forEach(s => { s.mat.opacity = 0; });

  }

  // ================================================================== DESIGN LAB
  function buildLab() {
    const scr = makeScreen({ w: 8, h: 4.4, ppm: 340, draw: K.labScreen });
    scr.group.position.set(-20, 2.95, -19.77); scene.add(scr.group);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) box(1.6, 0.03, 1.6, M.ledCool, -25 + i * 5, H - 0.02, -15 + j * 9, { cast: false });
    // desks with monitors
    [-25, -20, -15].forEach((x, i) => {
      box(1.9, 0.04, 0.85, M.white, x, 0.74, -14.6);
      for (const sx of [-0.85, 0.85]) box(0.04, 0.72, 0.75, M.goldSoft, x + sx, 0.36, -14.6, { cast: false });
      const mon = makeScreen({ w: 0.78, h: 0.46, ppm: 500, draw: K.monitorArt(i), bezelColor: 0x101010 });
      mon.group.position.set(x, 1.12, -14.85); scene.add(mon.group);
      box(0.05, 0.3, 0.05, M.black, x, 0.88, -14.92); box(0.25, 0.015, 0.18, M.black, x, 0.765, -14.92);
      chair(x, -13.8, Math.PI);
    });
    // material library wall
    const swatchMats = [M.velvet, M.gold, M.ivoryBoard, M.kraft, M.black, M.greenPaper, M.goldSoft, M.marbleTop, std({ color: 0x1d4a3a, roughness: 0.4 }), std({ color: 0xd9c49a, metalness: 0.6, roughness: 0.35 }), M.walnut, std({ color: 0x0b1f19, roughness: 1 })];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      box(0.04, 0.5, 0.5, swatchMats[(r * 6 + c) % swatchMats.length], -29.83, 1.3 + r * 0.62, -13.6 + c * 0.62, { cast: false });
    }
    const libLabel = makeDecal({ w: 3.4, h: 0.3, ppm: 400, kind: 'gold', draw: (ctx, W, H) => U.text(ctx, 'MATERIAL LIBRARY', W / 2, H / 2, { size: H * 0.55, color: '#fff', align: 'center', baseline: 'middle', spacing: 18 }) });
    libLabel.position.set(-29.8, 3.35, -10.5); libLabel.rotation.y = Math.PI / 2; scene.add(libLabel);
    // prototyping bench
    box(2.7, 0.05, 1.15, M.white, -15, 0.92, -6.2); rbox(2.5, 0.88, 1.0, 0.03, M.lacquer, -15, 0.44, -6.2);
    const tt = cyl(0.42, 0.42, 0.035, M.gold, -15, 0.962, -6.2, 48);
    const turntable = group(-15, 0.98, -6.2); turntable.userData.dynamic = true;
    // cutting mat + tools
    box(0.7, 0.006, 0.5, std({ color: 0x1f3a31, roughness: 0.9 }), -16, 0.948, -6.1, { cast: false });
    box(0.5, 0.008, 0.04, M.steel, -16, 0.955, -6.25, { cast: false });
    // folding prototype
    const s = 0.4, hgt = 0.18, th = 0.008;
    const fold = group(0, 0, 0, turntable); fold.scale.setScalar(1.45);
    box(s, th, s, M.greenPaper, 0, th / 2, 0, { parent: fold });
    const walls = [];
    const mkWall = (px, pz, axis, sign) => {
      const p = group(px, th, pz, fold); p.userData = { axis, sign };
      const w = axis === 'x' ? box(s, hgt, th, M.greenPaper, 0, hgt / 2, 0, { parent: p }) : box(th, hgt, s, M.greenPaper, 0, hgt / 2, 0, { parent: p });
      walls.push(p); return p;
    };
    mkWall(0, s / 2, 'x', 1); const back = mkWall(0, -s / 2, 'x', -1); mkWall(-s / 2, 0, 'z', 1); mkWall(s / 2, 0, 'z', -1);
    const lid = group(0, hgt, 0, back);
    box(s + 0.012, th, s + 0.012, M.greenPaper, 0, th / 2, s / 2, { parent: lid });
    const logo = makeDecal({ w: 0.2, h: 0.2, ppm: 1000, kind: 'gold', draw: (ctx, W, H) => U.drawLogo(ctx, W * 0.1, H * 0.1, W * 0.8, '#fff') });
    logo.rotation.x = -Math.PI / 2; logo.position.set(0, th + 0.001, s / 2); lid.add(logo);
    const foldState = { p: 1, playing: false };
    function applyFold(p) {
      const a = U.ease.inOutCubic(Math.min(1, p / 0.55)); const l = U.ease.inOutCubic(Math.max(0, Math.min(1, (p - 0.5) / 0.4)));
      walls.forEach(w => { const ang = (1 - a) * Math.PI / 2 * w.userData.sign; if (w.userData.axis === 'x') w.rotation.x = ang; else w.rotation.z = ang; });
      lid.rotation.x = -(1 - l) * Math.PI / 2;
    }
    applyFold(1);
    R.fold = {
      play() { foldState.p = 0; foldState.playing = true; },
      reset() { foldState.p = 1; foldState.playing = false; applyFold(1); }
    };
    onUpdate((dt, t) => {
      turntable.rotation.y = t * 0.25;
      if (foldState.playing) { foldState.p = Math.min(1, foldState.p + dt / 5.5); applyFold(foldState.p); if (foldState.p >= 1) foldState.playing = false; }
    });
    // pendants
    for (const x of [-15.7, -14.3]) {
      cyl(0.004, 0.004, 2.6, M.black, x, 4.7, -6.2, 4, { cast: false });
      const sh = mesh(new THREE.ConeGeometry(0.22, 0.3, 32, 1, true), M.gold, x, 3.3, -6.2, { cast: false }); sh.material = M.gold;
      mesh(new THREE.SphereGeometry(0.07, 16, 8), M.led, x, 3.2, -6.2, { cast: false });
    }
    const bl = new THREE.PointLight(0xfff0d8, 4, 6, 1.5); bl.position.set(-15, 2.9, -6.2); scene.add(bl);
    const lf = new THREE.PointLight(0xfff4e6, 30, 10.5, 1); lf.position.set(-20, 5.0, -10); scene.add(lf);
    // caption card
    const cap = makeScreen({ w: 1.25, h: 0.78, ppm: 800, draw: K.protoCard, bezel: false, transparent: true });
    cap.group.position.set(-13.45, 1.58, -6.3); faceTo(cap.group, -15.7, -3.9); scene.add(cap.group);
    // sample stack
    for (let i = 0; i < 3; i++) box(0.36 - i * 0.04, 0.12, 0.3 - i * 0.03, M.greenPaper, -16.2, 1.005 + i * 0.12, -5.95);
    box(0.2, 0.004, 0.2, M.gold, -16.2, 1.307, -5.95, { cast: false });
    sign('Boardroom', -25, 3.62, -0.18, Math.PI);
    sign('Manufacturing', -10.18, 3.62, -5, -Math.PI / 2);
  }

  // ================================================================== FACTORY
  function buildFactory() {
    for (let z = -18; z <= -2; z += 4) box(20, 0.35, 0.22, M.darkSteel, 0, H - 0.3, z, { cast: false });
    for (let i = 0; i < 3; i++) for (const z of [-16, -8]) box(3.2, 0.05, 0.28, M.ledCool, -6 + i * 6, 5.2, z, { cast: false });
    for (const z of [-9.8, -14.2]) { const l = mesh(new THREE.PlaneGeometry(20, 0.08), M.ledGold, 0, 0.007, z, { cast: false, receive: false }); l.rotation.x = -Math.PI / 2; l.material = std({ color: 0xC9A44A, roughness: 0.5, emissive: 0x6b5520 }); }
    // work lights
    { const p = new THREE.PointLight(0xfff2e0, 42, 10.5, 1); p.position.set(0, 4.8, -10); scene.add(p); }

    // conveyor  (x -9.6 .. 18.6, z = -12)
    const x0 = -9.6, x1 = 18.6, L = x1 - x0, cz = -12, top = 0.86;
    const beltTex = U.canvasTex(64, 64, (ctx, W, H) => { ctx.fillStyle = '#1b1e1d'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#2a2e2c'; ctx.fillRect(0, 0, W / 2, H); }, { repeat: [L * 4, 1] });
    const belt = box(L, 0.05, 0.95, std({ map: beltTex, roughness: 0.7 }), (x0 + x1) / 2, top - 0.025, cz);
    for (const s of [-1, 1]) { box(L, 0.12, 0.05, M.machineGreen, (x0 + x1) / 2, top - 0.02, cz + s * 0.5); box(L, 0.012, 0.055, M.gold, (x0 + x1) / 2, top + 0.045, cz + s * 0.5, { cast: false }); }
    for (let x = x0 + 0.4; x < x1; x += 2.2) if (Math.abs(x - 10) > 0.6) for (const s of [-1, 1]) box(0.08, top - 0.08, 0.08, M.darkSteel, x, (top - 0.08) / 2, cz + s * 0.42);
    R.conveyorSpeed = 0.55;
    onUpdate((dt, t) => { beltTex.offset.x = -t * R.conveyorSpeed * 4 % 1; });

    const machineBody = (w, h, d, x, y, z) => { const b = rbox(w, h, d, 0.04, M.graphite, x, y, z); return b; };
    const status = (x, y, z) => cyl(0.05, 0.05, 0.03, M.statusGreen, x, y, z, 16, { cast: false });
    // 1 die cutter
    const cx1 = -6.8;
    for (const s of [-1, 1]) machineBody(0.5, 2.6, 0.6, cx1, 1.3, cz + s * 0.95);
    machineBody(1.6, 0.7, 2.5, cx1, 2.85, cz);
    box(1.62, 0.04, 2.52, M.gold, cx1, 2.52, cz, { cast: false });
    box(1.1, 0.4, 0.02, M.machineGreen, cx1, 2.9, cz + 1.26, { cast: false });
    status(cx1 + 0.55, 3.0, cz + 1.27).rotation.x = Math.PI / 2;
    const platen = box(1.3, 0.12, 1.1, M.steel, cx1, 1.9, cz); platen.userData.dynamic = true;
    onUpdate((dt, t) => { const k = Math.max(0, Math.sin(t * 2.4)); platen.position.y = 2.25 - k * 1.25; });
    // 2 wrapping
    const cx2 = -3;
    machineBody(2.0, 1.1, 0.5, cx2, 0.55, cz - 0.95); machineBody(2.0, 1.1, 0.5, cx2, 0.55, cz + 0.95);
    for (const s of [-1, 1]) box(0.12, 2.6, 0.12, M.darkSteel, cx2 + s * 0.9, 1.3, cz - 0.95);
    box(1.92, 0.12, 0.14, M.darkSteel, cx2, 2.55, cz - 0.95);
    const roll = cyl(0.42, 0.42, 1.3, M.greenPaper, cx2, 2.0, cz - 0.3, 40); roll.rotation.x = Math.PI / 2; roll.userData.dynamic = true;
    const rollCore = cyl(0.08, 0.08, 1.4, M.gold, cx2, 2.0, cz - 0.3, 16); rollCore.rotation.x = Math.PI / 2;
    const sheet = mesh(new THREE.PlaneGeometry(1.1, 1.05), std({ color: 0x0E3428, roughness: 0.6, side: THREE.DoubleSide }), cx2, 1.45, cz + 0.05, { cast: false }); sheet.rotation.x = -0.25;
    const rollers = [];
    for (const dx of [-0.45, 0.45]) { const r = cyl(0.09, 0.09, 1.1, M.steel, cx2 + dx, 1.08, cz, 20); r.rotation.x = Math.PI / 2; r.userData.dynamic = true; rollers.push(r); }
    status(cx2 + 0.8, 1.12, cz + 0.95);
    onUpdate((dt, t) => { roll.rotation.y = t * 1.2; rollers.forEach(r => r.rotation.y = t * 4); });
    // 3 foil stamping
    const cx3 = 0.8;
    machineBody(0.8, 2.9, 0.7, cx3, 1.45, cz - 1.0);
    machineBody(0.8, 0.55, 1.45, cx3, 2.6, cz - 0.4);
    const head = cyl(0.26, 0.26, 0.5, M.steel, cx3, 1.9, cz, 32); head.userData.dynamic = true;
    const plate = cyl(0.27, 0.27, 0.03, M.ledGold.clone(), cx3, 1.64, cz, 32, { cast: false }); plate.userData.dynamic = true;
    const spool = cyl(0.22, 0.22, 0.25, M.gold, cx3 + 0.55, 2.6, cz - 0.6, 32); spool.rotation.z = Math.PI / 2; spool.userData.dynamic = true;
    status(cx3, 2.95, cz - 0.64);
    onUpdate((dt, t) => { const k = Math.pow(Math.max(0, Math.sin(t * 1.9)), 3); head.position.y = 2.0 - k * 0.55; plate.position.y = head.position.y - 0.26; plate.material.color.setRGB(2.4 * (0.5 + k * 1.2), 1.9 * (0.5 + k * 1.2), 0.9 * (0.5 + k * 1.2)); spool.rotation.x = t; });
    // 4 assembly robot
    const rb = group(4.4, 0, cz + 1.25); rb.userData.dynamic = true;
    cyl(0.36, 0.42, 0.5, M.graphite, 0, 0.25, 0, 32, { parent: rb });
    const turret = group(0, 0.5, 0, rb);
    cyl(0.26, 0.3, 0.3, M.machineGreen, 0, 0.15, 0, 24, { parent: turret });
    const shoulder = group(0, 0.35, 0, turret);
    box(0.2, 1.0, 0.2, M.machineGreen, 0, 0.5, 0, { parent: shoulder });
    const elbow = group(0, 1.0, 0, shoulder);
    cyl(0.12, 0.12, 0.26, M.gold, 0, 0, 0, 20, { parent: elbow }).rotation.z = Math.PI / 2;
    box(0.16, 0.9, 0.16, M.machineGreen, 0, 0.45, 0, { parent: elbow });
    const wrist = group(0, 0.9, 0, elbow);
    cyl(0.09, 0.09, 0.16, M.gold, 0, 0.05, 0, 16, { parent: wrist });
    box(0.3, 0.04, 0.06, M.darkSteel, 0, 0.14, 0, { parent: wrist });
    onUpdate((dt, t) => {
      const c = (Math.sin(t * 1.1) + 1) / 2;
      turret.rotation.y = -0.2 + c * 1.6; shoulder.rotation.x = -0.35 - c * 0.35; elbow.rotation.x = -1.2 + c * 0.2; wrist.rotation.x = -1.0;
    });
    status(4.4 + 0.3, 0.46, cz + 1.6);
    box(0.7, 0.75, 0.6, M.graphite, 5.4, 0.375, cz + 1.4);
    for (let i = 0; i < 4; i++) box(0.46, 0.04, 0.38, M.greenPaper, 5.4, 0.77 + i * 0.045, cz + 1.4);
    // 5 QC arch
    const cx5 = 7.4;
    for (const s of [-1, 1]) machineBody(0.25, 2.2, 0.35, cx5, 1.1, cz + s * 0.75);
    machineBody(0.4, 0.3, 1.85, cx5, 2.3, cz);
    for (const s of [-1, 1]) box(0.02, 1.6, 0.03, M.ledGold, cx5 - 0.13, 1.15, cz + s * 0.6, { cast: false });
    const scan = mesh(new THREE.PlaneGeometry(1.05, 1.0), new THREE.MeshBasicMaterial({ color: 0xE8C56E, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }), cx5, 1.4, cz, { cast: false, receive: false });
    scan.rotation.y = Math.PI / 2;
    const beam = box(0.02, 0.02, 1.2, M.ledGold, cx5, 1.4, cz, { cast: false }); beam.userData.dynamic = true;
    onUpdate((dt, t) => { const y = 0.95 + (Math.sin(t * 2.2) + 1) * 0.35; beam.position.y = y; scan.material.opacity = 0.08 + 0.12 * (Math.sin(t * 4) + 1) / 2; });
    const qc = makeScreen({ w: 2.3, h: 1.34, ppm: 520, draw: K.qcScreen });
    qc.group.position.set(8.75, 1.72, -9.25); faceTo(qc.group, 6.0, -6.0); scene.add(qc.group);
    box(0.08, 1.05, 0.08, M.darkSteel, 8.75, 0.52, -9.3); cyl(0.3, 0.3, 0.03, M.darkSteel, 8.75, 0.015, -9.3, 24);

    // header screen + stage tags
    const hs = makeScreen({ w: 5.4, h: 1.92, ppm: 380, draw: K.factoryScreen });
    hs.group.position.set(1.2, 4.25, -17.2); faceTo(hs.group, -9.0, -1.6); scene.add(hs.group);
    for (const s of [-1, 1]) cyl(0.006, 0.006, 0.9, M.black, 1.2 + s * 2.4, 5.6, -17.2, 4, { cast: false });
    const tagCam = new THREE.Vector3(-9.0, 4.4, -1.6);
    // [x, tag height, machine top] — alternating heights so neighbouring tags never overlap on screen
    [[cx1, 3.7, 3.2], [cx2, 3.25, 2.62], [cx3, 3.35, 2.9], [4.4, 2.95, 2.3], [cx5, 3.7, 2.45]].forEach(([x, y, top], i) => {
      const tag = makeScreen({ w: 1.75, h: 0.42, ppm: 600, draw: K.stageTag(i), bezel: false, transparent: true });
      tag.group.position.set(x, y, cz - 0.2); tag.group.lookAt(tagCam); scene.add(tag.group);
      const len = y - 0.21 - top; box(0.008, len, 0.008, M.ledGold, x, top + len / 2, cz - 0.2, { cast: false });
    });

    // moving products
    const items = [];
    const span = (x1 + 2.6) - x0; const N = 16;
    const logoTex = U.canvasTex(128, 128, (ctx, W, H) => { ctx.fillStyle = '#0E3428'; ctx.fillRect(0, 0, W, H); U.drawLogo(ctx, W * 0.3, H * 0.28, W * 0.42); });
    const lidMat = std({ map: logoTex, roughness: 0.55 });
    const lidMats = [M.greenPaper, M.greenPaper, lidMat, M.greenPaper, M.greenPaper, M.greenPaper];
    for (let i = 0; i < N; i++) {
      const g = group(0, top, cz); g.userData.dynamic = true;
      const sheet = box(0.56, 0.012, 0.46, M.ivoryBoard, 0, 0.006, 0, { parent: g });
      const tray = box(0.46, 0.15, 0.38, M.greenPaper, 0, 0.075, 0, { parent: g });
      const band = box(0.47, 0.02, 0.39, M.gold, 0, 0.11, 0, { parent: g, cast: false });
      const lidM = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.045, 0.4), lidMats); lidM.position.y = 0.17; lidM.castShadow = true; g.add(lidM);
      const carton = box(0.6, 0.3, 0.5, M.kraft, 0, 0.15, 0, { parent: g });
      const tape = box(0.61, 0.005, 0.07, M.gold, 0, 0.302, 0, { parent: g, cast: false });
      items.push({ g, sheet, tray, band, lid: lidM, carton, tape, o: (i / N) * span });
    }
    onUpdate((dt, t) => {
      for (const it of items) {
        const x = x0 + ((it.o + t * R.conveyorSpeed) % span);
        it.g.position.x = x;
        const visible = x < x1 + 2.4; it.g.visible = visible;
        it.g.position.y = x > x1 ? 0.9 : top;
        const st = x < cx1 ? 0 : x < cx2 ? 1 : x < cx3 ? 2 : x < 4.4 ? 3 : x < x1 - 0.2 ? 4 : 5;
        it.sheet.visible = st <= 1; it.sheet.scale.set(st === 1 ? 0.92 : 1, 1, st === 1 ? 0.92 : 1);
        it.tray.visible = st >= 2 && st <= 4; it.band.visible = st >= 3 && st <= 4; it.lid.visible = st === 4;
        it.carton.visible = st === 5; it.tape.visible = st === 5;
      }
    });
    sign('Design Lab', -9.82, 3.62, -5, Math.PI / 2);
    sign('Packaging & Dispatch', 9.82, 3.62, -5, -Math.PI / 2);
  }

  // ================================================================== DISPATCH
  function buildDispatch() {
    for (let z = -18; z <= -2; z += 4) box(20, 0.35, 0.22, M.darkSteel, 20, H - 0.3, z, { cast: false });
    for (const x of [14, 20, 26]) for (const z of [-15, -6]) box(3.0, 0.05, 0.28, M.ledCool, x, 5.2, z, { cast: false });
    { const p = new THREE.PointLight(0xfff2e0, 40, 10.5, 1); p.position.set(20, 4.8, -10); scene.add(p); }
    // packing table
    box(3.0, 0.05, 1.4, M.white, 20.1, 0.86, -12); rbox(2.8, 0.82, 1.2, 0.02, M.graphite, 20.1, 0.41, -12);
    cyl(0.14, 0.14, 0.5, M.ivoryBoard, 20.9, 1.03, -12.45, 24).rotation.z = Math.PI / 2;
    cyl(0.12, 0.12, 0.05, M.gold, 21.2, 0.91, -11.5, 24);
    // racks
    const rackMat = std({ color: 0x0E3A2D, roughness: 0.6, metalness: 0.3 });
    const cartonGeo = new THREE.BoxGeometry(0.7, 0.5, 0.75);
    const cartons = new THREE.InstancedMesh(cartonGeo, M.kraft, 140); let ci = 0;
    const m4 = new THREE.Matrix4(); const rnd = U.rng(12); const col = new THREE.Color();
    for (let bay = 0; bay < 5; bay++) {
      const bx = 11.4 + bay * 2.6;
      for (const z of [-19.6, -18.5]) for (const dx of [0, 2.6]) if (!(bay === 4 && dx > 0)) box(0.08, 4.4, 0.08, rackMat, bx + dx, 2.2, z);
      for (const y of [0.15, 1.55, 2.95, 4.35]) for (const z of [-19.6, -18.5]) box(2.6, 0.1, 0.06, M.goldSoft, bx + 1.3, y, z, { cast: false });
      for (const y of [0.2, 1.6, 3.0]) for (let k = 0; k < 3; k++) {
        if (rnd() < 0.18) continue;
        const sx = bx + 0.45 + k * 0.85; const h = 0.5 + rnd() * 0.0;
        m4.makeTranslation(sx, y + 0.25, -19.05); cartons.setMatrixAt(ci, m4); col.setHSL(0.08, 0.32, 0.38 + rnd() * 0.1); cartons.setColorAt(ci, col); ci++;
        if (rnd() < 0.6) { m4.makeTranslation(sx, y + 0.75, -19.05); cartons.setMatrixAt(ci, m4); col.setHSL(0.08, 0.32, 0.4 + rnd() * 0.1); cartons.setColorAt(ci, col); ci++; }
      }
    }
    cartons.count = ci; cartons.castShadow = true; cartons.receiveShadow = true; scene.add(cartons);
    // pallets with branded cartons
    const pal = std({ color: 0x8c6c4c, roughness: 0.9 });
    for (const [px, pz] of [[24.6, -11.4], [24.6, -14.4], [27.3, -11.4]]) {
      box(1.25, 0.14, 1.05, pal, px, 0.07, pz);
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 3; c++) {
        if (c === 2 && (a + b) % 2) continue;
        box(0.6, 0.3, 0.5, M.kraft, px - 0.3 + a * 0.61, 0.29 + c * 0.305, pz - 0.25 + b * 0.51);
        box(0.61, 0.005, 0.07, M.gold, px - 0.3 + a * 0.61, 0.44 + c * 0.305, pz - 0.25 + b * 0.51, { cast: false });
      }
    }
    // dock door
    box(3.8, 1.5, 0.08, std({ color: 0x5d625f, roughness: 0.6, metalness: 0.4 }), 27, 3.15, -19.95);
    const outside = mesh(new THREE.PlaneGeometry(4.4, 4.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x6b4a2c).multiplyScalar(1.6), toneMapped: false }), 27, 2.1, -20.4, { cast: false, receive: false });
    for (let i = 0; i < 6; i++) { const ch = mesh(new THREE.PlaneGeometry(0.5, 0.12), std({ color: 0xC9A44A, roughness: 0.6 }), 25.5 + i * 0.6, 0.006, -18.6, { cast: false }); ch.rotation.x = -Math.PI / 2; ch.rotation.z = 0.6; }
    const dsign = makeScreen({ w: 2.4, h: 0.45, ppm: 400, draw: K.doorSign('Dispatch'), bezel: false });
    dsign.group.position.set(27, 4.35, -19.82); scene.add(dsign.group);
    // screens
    const ds = makeScreen({ w: 3.2, h: 1.85, ppm: 480, draw: K.dispatchScreen });
    ds.group.position.set(15.3, 1.95, -9.3); faceTo(ds.group, 13.6, -3.6); scene.add(ds.group);
    box(0.08, 1.05, 0.08, M.darkSteel, 15.3, 0.52, -9.36); cyl(0.32, 0.32, 0.03, M.darkSteel, 15.3, 0.015, -9.36, 24);
    const ss = makeScreen({ w: 8.4, h: 4.4, ppm: 330, draw: K.supplierScreen });
    ss.group.position.set(29.77, 2.95, -8); ss.group.rotation.y = -Math.PI / 2; scene.add(ss.group);
    sign('Manufacturing', 10.18, 3.62, -5, Math.PI / 2);
    sign('Showroom', 25, 3.62, -0.18, Math.PI);
  }

  // ================================================================== SHOWROOM
  function buildShowroom() {
    // gold cove line
    box(19.6, 0.03, 0.03, M.ledGold, 20, H - 0.25, 19.8, { cast: false });
    box(19.6, 0.03, 0.03, M.ledGold, 20, H - 0.25, 0.2, { cast: false });
    const hl = makeDecal({ w: 13, h: 1.2, ppm: 300, draw: K.showroomHeadline, kind: 'gold', emissive: 0.3 });
    hl.position.set(20, 5.15, 19.82); hl.rotation.y = Math.PI; scene.add(hl);
    const sv = makeDecal({ w: 15, h: 0.42, ppm: 260, draw: K.showroomServices, kind: 'print' });
    sv.position.set(20, 4.45, 19.82); sv.rotation.y = Math.PI; scene.add(sv);
    const loader = new THREE.TextureLoader();
    const P = [
      { x: 26.5, img: imgJewellery, ar: 504 / 566, name: 'Jewellery', line: 'Signature • branded inserts', make: jewelleryBox },
      { x: 22.2, img: imgRetail, ar: 509 / 566, name: 'Retail', line: 'Signature • premium bags', make: retailBag },
      { x: 17.8, img: imgFragrance, ar: 504 / 450, name: 'Fragrance', line: 'Bespoke • custom structures', make: fragranceBox },
      { x: 13.5, img: imgGifting, ar: 509 / 450, name: 'Gifting', line: 'Bespoke • curated sets', make: giftSet }
    ];
    R.products = [];
    for (const p of P) {
      // framed concept render
      const h = p.ar < 1 ? 2.0 : 1.75, w = h * p.ar;
      const tex = loader.load(p.img); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = U.getAniso();
      box(w + 0.12, h + 0.12, 0.05, M.gold, p.x, 3.15, 19.82, { cast: false });
      const img = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), p.x, 3.15, 19.79, { cast: false, receive: false });
      img.rotation.y = Math.PI; img.material.color.setScalar(0.92);
      // plinth
      rbox(1.15, 1.0, 1.15, 0.02, M.lacquer, p.x, 0.5, 15);
      box(1.2, 0.05, 1.2, M.marbleTop, p.x, 1.025, 15);
      box(1.17, 0.04, 1.17, M.gold, p.x, 0.02, 15, { cast: false });
      const lab = makeScreen({ w: 0.98, h: 0.3, ppm: 700, draw: K.plinthLabel(p.name, p.line), bezel: false });
      lab.group.position.set(p.x, 0.68, 14.42); lab.group.rotation.y = Math.PI; scene.add(lab.group);
      const pg = group(p.x, 1.05, 15); pg.rotation.y = Math.PI; pg.userData.dynamic = true; p.make(pg);
      R.products.push(pg);
      // light
      const sp = new THREE.SpotLight(0xfff0d6, 55, 9, 0.34, 0.65, 1.3);
      sp.position.set(p.x, 5.6, 13.4); sp.target.position.set(p.x, 1.2, 15); scene.add(sp, sp.target);
      cyl(0.07, 0.09, 0.25, M.gold, p.x, 5.85, 13.4, 16, { cast: false });
      
    }
    onUpdate((dt, t) => R.products.forEach((g, i) => { g.rotation.y = Math.PI + Math.sin(t * 0.3 + i) * 0.55; }));
    // collection plaques
    for (const [x, n, s] of [[24.35, 'Signature', 'Jewellery  •  Retail'], [15.65, 'Bespoke', 'Fragrance  •  Gifting']]) {
      const pq = makeScreen({ w: 0.8, h: 0.58, ppm: 900, draw: K.collectionPlaque(n, s), bezel: false });
      pq.group.position.set(x, 1.45, 14.6); pq.group.rotation.y = Math.PI; scene.add(pq.group);
      box(0.03, 1.15, 0.03, M.gold, x, 0.58, 14.65); box(0.4, 0.02, 0.3, M.gold, x, 0.01, 14.65, { cast: false });
    }
    // bench
    rbox(3.2, 0.42, 0.75, 0.08, M.leather, 20, 0.35, 8); box(3.0, 0.14, 0.6, M.gold, 20, 0.07, 8);
    // personas
    const ps = makeScreen({ w: 8, h: 4.4, ppm: 340, draw: K.personaScreen });
    ps.group.position.set(15.5, 2.95, 0.23); scene.add(ps.group);
    sign('Reception', 10.18, 3.62, 10, Math.PI / 2);
    sign('Dispatch', 25, 3.62, 0.18, 0);
    const wash = new THREE.SpotLight(0xffe6c0, 26, 9, 0.62, 1.0, 1.2); wash.position.set(20, 5.85, 17.6); wash.target.position.set(20, 2.6, 19.8); scene.add(wash, wash.target);
  }

  // ------------------------------------------------------------------ products
  function brandDecal(w, h, withWord = true) {
    return makeDecal({
      w, h, ppm: 1600, kind: 'gold', draw: (ctx, W, Hh) => {
        const s = Hh * (withWord ? 0.42 : 0.8);
        U.drawLogo(ctx, W / 2 - s / 2, Hh * 0.06, s, '#fff');
        if (withWord) {
          U.text(ctx, 'FIGURA', W / 2 + W * 0.02, Hh * 0.56, { size: Hh * 0.2, family: U.SERIF, color: '#fff', align: 'center', spacing: W * 0.03 });
          U.text(ctx, 'An Art of making Luxury', W / 2, Hh * 0.82, { size: Hh * 0.09, family: U.SERIF, style: 'italic', color: '#fff', align: 'center' });
        }
      }
    });
  }
  function jewelleryBox(g) {
    const k = group(0, 0, 0, g); k.scale.setScalar(1.8);
    const w = 0.4, d = 0.4, h = 0.2;
    box(w, h, d, M.greenPaper, 0, h / 2, 0, { parent: k });
    box(w + 0.004, 0.012, d + 0.004, M.gold, 0, h - 0.03, 0, { parent: k, cast: false });
    box(w - 0.04, 0.02, d - 0.04, M.velvet, 0, h - 0.005, 0, { parent: k });
    rbox(w - 0.1, 0.06, d - 0.16, 0.025, M.velvet, 0, h + 0.02, 0.02, { parent: k });
    const hinge = group(0, h, -d / 2, k); hinge.rotation.x = -1.85;
    box(w, 0.06, d, M.greenPaper, 0, 0.03, d / 2, { parent: hinge });
    box(w - 0.03, 0.004, d - 0.03, M.velvet, 0, -0.003, d / 2, { parent: hinge });
    const dec = brandDecal(0.26, 0.26); dec.rotation.x = Math.PI / 2; dec.position.set(0, -0.006, d / 2); hinge.add(dec);
    // necklace
    const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40; const x = (a - 0.5) * 0.22; pts.push(new THREE.Vector3(x, h + 0.052, 0.07 - Math.cos((a - 0.5) * Math.PI) * 0.1 + 0.02)); }
    const chain = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0022, 6), M.gold); k.add(chain);
    const pend = new THREE.Mesh(new THREE.SphereGeometry(0.014, 20, 12), new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.02, clearcoat: 1, envMapIntensity: 3 }));
    pend.scale.y = 1.4; pend.position.set(0, h + 0.06, 0.12); k.add(pend);
    // ribbon pull
    box(0.05, 0.08, 0.004, M.goldSoft, 0, h - 0.06, d / 2 + 0.003, { parent: k, cast: false });
  }
  function retailBag(g) {
    const k = group(0, 0, 0, g); k.scale.setScalar(1.85);
    const w = 0.42, h = 0.46, d = 0.2;
    box(w, h, d, M.greenPaper, 0, h / 2, 0, { parent: k });
    box(w + 0.002, 0.03, d + 0.002, M.velvet, 0, h - 0.015, 0, { parent: k, cast: false });
    const dec = brandDecal(0.24, 0.24); dec.position.set(0, h * 0.42, d / 2 + 0.002); k.add(dec);
    const ribbon = std({ color: 0x0B3226, roughness: 0.35, metalness: 0.2 });
    for (const z of [-d / 2 + 0.01, d / 2 - 0.01]) {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.1, h - 0.02, z), new THREE.Vector3(-0.08, h + 0.12, z), new THREE.Vector3(0, h + 0.17, z), new THREE.Vector3(0.08, h + 0.12, z), new THREE.Vector3(0.1, h - 0.02, z)]);
      const t = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.012, 8), ribbon); t.scale.z = 1; t.castShadow = true; k.add(t);
    }
  }
  function fragranceBox(g) {
    const k = group(0, 0, 0, g); k.scale.setScalar(1.85);
    box(0.22, 0.38, 0.22, M.greenPaper, -0.12, 0.19, 0, { parent: k });
    const dec = brandDecal(0.17, 0.17); dec.position.set(-0.12, 0.2, 0.112); k.add(dec);
    // open gold inner sleeve
    box(0.2, 0.012, 0.18, M.goldSoft, 0.12, 0.006, 0, { parent: k });
    box(0.012, 0.3, 0.18, M.goldSoft, 0.22, 0.15, 0, { parent: k });
    const bottleMat = new THREE.MeshPhysicalMaterial({ color: 0xE4A94A, roughness: 0.04, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.72, envMapIntensity: 2.2 });
    const bottle = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.17, 0.07, 3, 0.012), bottleMat); bottle.position.set(0.12, 0.097, 0); bottle.castShadow = true; k.add(bottle);
    box(0.1, 0.13, 0.045, std({ color: 0xB8781E, roughness: 0.3, transparent: true, opacity: 0.85 }), 0.12, 0.085, 0, { parent: k, cast: false });
    cyl(0.022, 0.022, 0.02, M.gold, 0.12, 0.19, 0, 24, { parent: k });
    box(0.06, 0.055, 0.06, M.black, 0.12, 0.227, 0, { parent: k });
    const bd = brandDecal(0.06, 0.06, false); bd.position.set(0.12, 0.11, 0.036); k.add(bd);
  }
  function giftSet(g) {
    const k = group(0, 0, 0, g); k.scale.setScalar(1.6);
    const w = 0.56, d = 0.44;
    box(w, 0.13, d, M.greenPaper, 0, 0.065, 0.05, { parent: k });          // drawer
    box(w - 0.03, 0.01, d - 0.03, M.velvet, 0, 0.13, 0.05, { parent: k, cast: false });
    box(w + 0.02, 0.16, d, M.greenPaper, 0, 0.08, -0.22, { parent: k });   // sleeve (pulled back)
    const top = brandDecal(0.22, 0.22); top.rotation.x = -Math.PI / 2; top.position.set(0, 0.162, -0.22); k.add(top);
    box(0.04, 0.05, 0.006, M.gold, 0, 0.07, 0.275, { parent: k, cast: false });
    // contents
    box(0.15, 0.06, 0.16, M.greenPaper, -0.18, 0.165, 0.08, { parent: k });
    const sd = brandDecal(0.06, 0.06, false); sd.rotation.x = -Math.PI / 2; sd.position.set(-0.18, 0.196, 0.08); k.add(sd);
    const pat = U.canvasTex(256, 256, (ctx, W, H) => { ctx.fillStyle = '#0B2A20'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#C9A44A'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(W * (0.2 + (i % 3) * 0.3), H * (0.2 + Math.floor(i / 3) * 0.3), 30 + i * 3, 0.3, 2.6); ctx.stroke(); } });
    box(0.15, 0.06, 0.16, std({ map: pat, roughness: 0.5 }), 0, 0.165, 0.08, { parent: k });
    cyl(0.07, 0.07, 0.12, M.greenPaper, 0.18, 0.19, 0.08, 32, { parent: k });
    const cd = brandDecal(0.05, 0.05, false); cd.position.set(0.18, 0.2, 0.152); k.add(cd);
    const card = box(0.2, 0.004, 0.14, M.velvet, 0.12, 0.004, 0.36, { parent: k }); card.rotation.y = -0.3;
    const cardTxt = makeDecal({ w: 0.18, h: 0.12, ppm: 2000, kind: 'gold', draw: (ctx, W, Hh) => { U.text(ctx, 'FIGURA', W / 2, Hh * 0.18, { size: Hh * 0.14, family: U.SERIF, color: '#fff', align: 'center', spacing: 8 }); U.text(ctx, 'Thoughtfully packaged,', W / 2, Hh * 0.5, { size: Hh * 0.1, family: U.SERIF, color: '#fff', align: 'center' }); U.text(ctx, 'beautifully yours.', W / 2, Hh * 0.66, { size: Hh * 0.1, family: U.SERIF, color: '#fff', align: 'center' }); } });
    cardTxt.rotation.x = -Math.PI / 2; cardTxt.rotation.z = -0.3; cardTxt.position.set(0.12, 0.0075, 0.36); k.add(cardTxt);
  }

  // ------------------------------------------------------------------ merge static geometry (fewer draw calls)
  (function mergeStatic() {
    const buckets = new Map(); const remove = [];
    scene.updateMatrixWorld(true);
    const cands = [];
    (function walk(n) { for (const c of n.children) { if (c.userData.dynamic) continue; if (c.isMesh) cands.push(c); if (c.children.length) walk(c); } })(scene);
    for (const o of cands) {
      if (o.isInstancedMesh || o === R.roof || o === sky || !o.visible) continue;
      const m = o.material; if (Array.isArray(m) || m.transparent || m.isShaderMaterial) continue;
      if (m.isMeshBasicMaterial && m.map) continue;
      const g = o.geometry; const key = [m.uuid, o.castShadow, o.receiveShadow, g.index ? 1 : 0, Object.keys(g.attributes).sort().join()].join('|');
      if (!buckets.has(key)) buckets.set(key, { mat: m, cast: o.castShadow, recv: o.receiveShadow, list: [] });
      buckets.get(key).list.push(o);
    }
    let merged = 0;
    for (const b of buckets.values()) {
      if (b.list.length < 2) continue;
      const geos = b.list.map(o => { const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); for (const k of Object.keys(g.morphAttributes)) delete g.morphAttributes[k]; return g; });
      const mg = mergeGeometries(geos, false); if (!mg) continue;
      const mm = new THREE.Mesh(mg, b.mat); mm.castShadow = b.cast; mm.receiveShadow = b.recv; mm.frustumCulled = false; scene.add(mm);
      b.list.forEach(o => remove.push(o)); merged += b.list.length; geos.forEach(g => g.dispose());
    }
    remove.forEach(o => o.parent && o.parent.remove(o));
    R.mergedCount = merged;
  })();

  return {
    R,
    update(dt, t) { for (const f of updaters) f(dt, t); }
  };
}
