// I.Fixify floor plan designer: upload a plan, set scale, trace walls, add doors and windows,
// see it in 3D and furnish it with catalogue items or free Poly Haven models.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { CAT, CATS, WALL, MATS, SIZES, GC, buildModel, tileMaterial } from './models.js';
import * as PH from './online.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY = 'ifixify-plan-v1', WALLC = [['#f4f2ee','White'],['#e8e1d5','Warm white'],['#cfd3d0','Light grey'],['#9fae98','Sage'],['#2f3a4f','Navy']];
let uid = 1; const nid = () => 'i' + Date.now().toString(36) + (uid++);

/* ---------- design state (positions in plan pixels, sizes in metres) ---------- */
const blank = () => ({ img:null, imgW:1000, imgH:800, mpp:.01, walls:[], rooms:[], items:[], wallH:2.6, wallCol:'#f4f2ee', thick:.15,
  floor:{ mat:'calacatta', size:[600,1200], grout:2, gc:'#b9b7b2', layout:'straight', rot:false } });
let D = blank(), tool = 'select', view = 'plan', cut = false, chain = null, scalePts = [], sel = null;
const hist = [], redo = []; function commit() { const j = JSON.stringify({ ...D, img:null }); if (hist[hist.length-1] !== j) { hist.push(j); redo.length = 0; if (hist.length > 60) hist.shift(); tableReset(); } }
function tableReset() { const a = document.getElementById('tableAR'); if (!a?.dataset.url) return; URL.revokeObjectURL(a.dataset.url); a.dataset.url = ''; a.removeAttribute('download'); a.href = '#ar'; a.querySelector('span').textContent = 'See the model on your table'; }

/* ---------- three.js setup ---------- */
const cv = $('#cv'), stage = $('#stage');
const R = new T.WebGLRenderer({ canvas:cv, antialias:true, preserveDrawingBuffer:true });
R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .9;
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(); scene.background = new T.Color('#f1ede6'); scene.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
const hemi = new T.HemisphereLight(0xffffff, 0x8a7f70, .8); scene.add(hemi);
const sun = new T.DirectionalLight(0xfff3e2, 2); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0004; sun.shadow.radius = 4; scene.add(sun, sun.target);
const ground = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshStandardMaterial({ color:'#e6e0d6', roughness:1 })); ground.rotation.x = -Math.PI/2; ground.position.y = -.01; ground.receiveShadow = true; scene.add(ground);
const gUnder = new T.Group(), gFloor = new T.Group(), gWalls = new T.Group(), gItems = new T.Group(), gHelp = new T.Group(); scene.add(gUnder, gFloor, gWalls, gItems, gHelp);
const camP = new T.OrthographicCamera(-5, 5, 5, -5, .1, 200); camP.up.set(0, 0, -1);
const cam3 = new T.PerspectiveCamera(50, 1, .05, 300);
const ctlP = new MapControls(camP, cv); ctlP.enableRotate = false; ctlP.screenSpacePanning = false; ctlP.enableDamping = false;
const ctl3 = new OrbitControls(cam3, cv); ctl3.maxPolarAngle = Math.PI * .48; ctl3.enableDamping = true; ctl3.enabled = false;
const cam = () => view === 'plan' ? camP : cam3, orbit = () => view === '3d' || view === 'edit';

function size() {
  const r = stage.getBoundingClientRect(); R.setSize(r.width, r.height, false);
  const a = r.width / Math.max(1, r.height), W = D.imgW * D.mpp, H = D.imgH * D.mpp, half = Math.max(H, W / a) / 2 * 1.08;
  camP.left = -half * a; camP.right = half * a; camP.top = half; camP.bottom = -half; camP.updateProjectionMatrix();
  cam3.aspect = a; cam3.updateProjectionMatrix();
}
function frame() {
  const W = D.imgW * D.mpp, H = D.imgH * D.mpp, c = new T.Vector3(W/2, 0, H/2);
  camP.position.set(c.x, 60, c.z); camP.zoom = 1; camP.lookAt(c); ctlP.target.copy(c); camP.updateProjectionMatrix(); ctlP.update();
  const d = Math.max(W, H) * 1.05; cam3.position.set(c.x + d * .35, d * .8, c.z + d * .75); ctl3.target.copy(c); ctl3.update();
  const s = Math.max(W, H) * .75; Object.assign(sun.shadow.camera, { left:-s, right:s, top:s, bottom:-s, near:.5, far:80 }); sun.shadow.camera.updateProjectionMatrix();
  sun.position.set(c.x + W * .3, 25, c.z + H * .45); sun.target.position.copy(c);
  size();
}
new ResizeObserver(size).observe(stage);
let lastT = performance.now(), pt = null, ptRun = null;
R.setAnimationLoop(t => { if (ptRun) return ptStep(); const dt = Math.min(.05, (t - lastT) / 1000); lastT = t; if (orbit()) ctl3.update(); if (view === 'walk') walkStep(dt); R.render(scene, cam()); if (view === 'edit') edDraw(); });

/* ---------- builders ---------- */
const w3 = p => new T.Vector3(p[0] * D.mpp, 0, p[1] * D.mpp);
const clear = g => { while (g.children.length) { const o = g.children.pop(); o.traverse?.(x => { if (x.geometry && !x.userData.keep) x.geometry.dispose(); }); } };
let underTex = null, underImg = null;
function buildUnder() {
  clear(gUnder); if (!D.img) { // grid for a blank plan
    const W = D.imgW * D.mpp, H = D.imgH * D.mpp, gr = new T.GridHelper(Math.max(W, H), Math.round(Math.max(W, H)), 0xb9b5ac, 0xd6d2ca); gr.position.set(W/2, .004, H/2); gUnder.add(gr); return; }
  const go = () => { const m = new T.Mesh(new T.PlaneGeometry(D.imgW * D.mpp, D.imgH * D.mpp), new T.MeshBasicMaterial({ map:underTex, transparent:true, opacity: D.walls.length ? .4 : .9, depthWrite:false }));
    m.rotation.x = -Math.PI/2; m.position.set(D.imgW * D.mpp / 2, .02, D.imgH * D.mpp / 2); m.renderOrder = 2; gUnder.add(m); gUnder.visible = view === 'plan'; };
  if (underImg && underImg.src === D.img) return go();
  underImg = new Image(); underImg.onload = () => { underTex = new T.Texture(underImg); underTex.colorSpace = T.SRGBColorSpace; underTex.needsUpdate = true; go(); }; underImg.src = D.img;
}
function roomPolys() {
  if (D.rooms.length) return D.rooms;
  if (!D.walls.length) return [];
  const xs = D.walls.flatMap(w => [w.a[0], w.b[0]]), ys = D.walls.flatMap(w => [w.a[1], w.b[1]]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return x1 - x0 > 1 && y1 - y0 > 1 ? [[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]] : [];
}
function area(p) { let A = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i+1) % p.length]; A += a[0] * b[1] - b[0] * a[1]; } return Math.abs(A) / 2 * D.mpp * D.mpp; }
function buildFloor() {
  clear(gFloor); const polys = roomPolys(); if (!polys.length) return;
  const { mat, uw, uh } = tileMaterial(D.floor);
  for (const p of polys) {
    const sh = new T.Shape(p.map(q => new T.Vector2(q[0] * D.mpp, -q[1] * D.mpp))), geo = new T.ShapeGeometry(sh), uv = geo.attributes.uv, pos = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) * 1000 / uw, pos.getY(i) * 1000 / uh);
    const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI/2; m.receiveShadow = true; m.name = 'Floor'; gFloor.add(m);
  }
}
const wallMat = () => new T.MeshStandardMaterial({ color:D.wallCol, roughness:.92 });
const glassMat = new T.MeshPhysicalMaterial({ color:0xcfe3ee, roughness:.05, transparent:true, opacity:.28, clearcoat:1 });
const frameMat = new T.MeshStandardMaterial({ color:0x2b2c2f, roughness:.4, metalness:.6 });
const doorMat = new T.MeshPhysicalMaterial({ color:0xc9a67b, roughness:.55, clearcoat:.2 });
function buildWalls() {
  clear(gWalls); const H = (cut && view === '3d') || view === 'edit' ? 1.0 : D.wallH, m = wallMat();
  D.walls.forEach((w, wi) => {
    const A = w3(w.a), B = w3(w.b), L = A.distanceTo(B); if (L < .05) return;
    const u = B.clone().sub(A).normalize(), ang = Math.atan2(-u.z, u.x), t = w.t || D.thick;
    const seg = (s, e, y0, y1, mt = m, th = t) => { y1 = Math.min(y1, H); if (e - s < .005 || y1 - y0 < .005) return;
      const b = new T.Mesh(new T.BoxGeometry(e - s, y1 - y0, th), mt); b.position.copy(A).addScaledVector(u, (s + e) / 2); b.position.y = (y0 + y1) / 2; b.rotation.y = ang;
      b.castShadow = b.receiveShadow = true; b.userData.wall = wi; gWalls.add(b); return b; };
    let cur = -t / 2;
    for (const o of [...(w.ops || [])].sort((a, b) => a.at - b.at)) {
      const o0 = Math.max(cur, o.at - o.w / 2), o1 = Math.min(L + t / 2, o.at + o.w / 2); if (o1 <= o0) continue;
      seg(cur, o0, 0, H);
      if (o.k === 'window') { seg(o0, o1, 0, .9); seg(o0, o1, 2.1, H); seg(o0, o1, .9, 2.1, glassMat, .02); seg(o0, o1, .9, .94, frameMat, t * .6); }
      else { seg(o0, o1, 2.1, H);
        if (o.k === 'door' && H > 2) { const leaf = new T.Mesh(new T.BoxGeometry(o.w - .02, 2.05, .04), doorMat); leaf.castShadow = true; const piv = new T.Group(); piv.position.copy(A).addScaledVector(u, o0); piv.rotation.y = ang - 1.2; leaf.position.set((o.w - .02) / 2, 1.025, 0); piv.add(leaf); gWalls.add(piv); }
        if (o.k === 'slide') seg(o0, o1, 0, 2.1, glassMat, .02); }
      cur = o1;
    }
    seg(cur, L + t / 2, 0, H);
  });
}
const cache = new Map(); let loading = 0;
async function itemObj(it) {
  if (cache.has(it.id)) return cache.get(it.id);
  let g;
  if (it.k === 'cat') g = buildModel(CAT[it.ci]);
  else { loading++; status('Downloading 3D model…'); try { g = await PH.load(it.phid, it.name); } finally { loading--; status(); } }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.userData.item = it.id; cache.set(it.id, g); return g;
}
async function buildItems() {
  const ids = new Set(D.items.map(i => i.id));
  for (const [id, g] of cache) if (!ids.has(id)) { gItems.remove(g); cache.delete(id); }
  for (const it of D.items) {
    let g; try { g = await itemObj(it); } catch (e) { status('Could not download that model: ' + e.message); D.items = D.items.filter(x => x !== it); continue; }
    if (!g.parent) gItems.add(g);
    g.position.set(it.x * D.mpp, it.el || 0, it.y * D.mpp); g.rotation.y = (it.rot || 0) * Math.PI / 180;
    const c = g.userData.c; g.userData.s0 ||= g.scale.clone();
    g.scale.copy(g.userData.s0); if (it.sz && c) g.scale.multiply(new T.Vector3(it.sz[0] / c.w, it.sz[2] / c.h, it.sz[1] / c.d));
  }
  helpers(); edMeasure();
}
function helpers() {
  clear(gHelp); const Y = .06, mk = (p, col = 0xFFC72C, r = .09) => { const c = new T.Mesh(new T.CircleGeometry(r, 24).rotateX(-Math.PI/2), new T.MeshBasicMaterial({ color:col, depthTest:false })); c.position.copy(w3(p)); c.position.y = Y; c.renderOrder = 9; gHelp.add(c); };
  const ln = (a, b, col = 0xFFC72C) => { const l = new T.Line(new T.BufferGeometry().setFromPoints([w3(a).setY(Y), w3(b).setY(Y)]), new T.LineBasicMaterial({ color:col, depthTest:false })); l.renderOrder = 9; gHelp.add(l); };
  if (chain) { chain.forEach((p, i) => { mk(p); if (i) ln(chain[i-1], p); }); }
  if (tool === 'scale') { scalePts.forEach(p => mk(p, 0x4fc3ff)); if (scalePts.length === 2) ln(scalePts[0], scalePts[1], 0x4fc3ff); }
  if (sel && sel.k === 'wall' && D.walls[sel.i]) { const w = D.walls[sel.i]; ln(w.a, w.b); mk(w.a); mk(w.b); }
  if (sel && sel.k === 'item') { const g = cache.get(sel.id); if (g) { const b = new T.BoxHelper(g, 0xFFC72C); b.renderOrder = 9; b.material.depthTest = false; gHelp.add(b); } }
}
/* ---------- walk-through (eye height, first person) ---------- */
const EYE = 1.6, SPEED = 1.4, RAD = .22, WK = { x:0, z:0, yaw:0, pitch:0, mx:0, mz:0, keys:{} };
const gCeil = new T.Group(); scene.add(gCeil);
function buildCeil() {
  clear(gCeil); if (view !== 'walk') return;
  const m = new T.MeshStandardMaterial({ color:'#fbfaf7', roughness:.95, side:T.DoubleSide, emissive:'#efece6', emissiveIntensity:.55 });
  for (const p of roomPolys()) { const g = new T.ShapeGeometry(new T.Shape(p.map(q => new T.Vector2(q[0] * D.mpp, -q[1] * D.mpp)))); const c = new T.Mesh(g, m); c.rotation.x = -Math.PI/2; c.position.y = D.wallH; gCeil.add(c);
  }
}
const lamps = []; for (let i = 0; i < 4; i++) { const l = new T.PointLight(0xfff0dc, 0, 9, 1.6); lamps.push(l); scene.add(l); }
function placeLamps(on) {
  const polys = roomPolys(); let k = 0;
  for (const p of polys) { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (const fx of [.3, .7]) for (const fy of [.3, .7]) { if (k >= lamps.length) break; lamps[k].position.set((x0 + (x1 - x0) * fx) * D.mpp, D.wallH - .15, (y0 + (y1 - y0) * fy) * D.mpp); lamps[k].intensity = on ? 3.2 : 0; k++; } }
  for (; k < lamps.length; k++) lamps[k].intensity = 0;
}
function blocked(x, z) {
  for (const w of D.walls) {
    const ax = w.a[0] * D.mpp, az = w.a[1] * D.mpp, bx = w.b[0] * D.mpp, bz = w.b[1] * D.mpp, dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (L < .05) continue;
    const s = ((x - ax) * dx + (z - az) * dz) / L, t = (w.t || D.thick) / 2 + RAD;
    if (s < -t || s > L + t) continue;
    const d = Math.abs((x - ax) * dz - (z - az) * dx) / L; if (d >= t) continue;
    if ((w.ops || []).some(o => o.k !== 'window' && Math.abs(s - o.at) < o.w / 2 - RAD * .6)) continue;
    return true;
  }
  return false;
}
function walkStep(dt) {
  const k = WK.keys; let f = WK.mz + ((k.KeyW || k.ArrowUp) ? 1 : 0) - ((k.KeyS || k.ArrowDown) ? 1 : 0), r = WK.mx + ((k.KeyD) ? 1 : 0) - ((k.KeyA) ? 1 : 0);
  if (k.ArrowLeft) WK.yaw += 1.6 * dt; if (k.ArrowRight) WK.yaw -= 1.6 * dt;
  const n = Math.hypot(f, r); if (n > 1) { f /= n; r /= n; }
  if (n > .02) { const sy = Math.sin(WK.yaw), cy = Math.cos(WK.yaw), vx = (-sy * f + cy * r) * SPEED * dt, vz = (-cy * f - sy * r) * SPEED * dt;
    if (!blocked(WK.x + vx, WK.z)) WK.x += vx; if (!blocked(WK.x, WK.z + vz)) WK.z += vz; }
  cam3.position.set(WK.x, EYE, WK.z); cam3.rotation.set(WK.pitch, WK.yaw, 0, 'YXZ');
}
function clearance(x, z) { let m = 9; for (const w of D.walls) { const ax = w.a[0] * D.mpp, az = w.a[1] * D.mpp, dx = w.b[0] * D.mpp - ax, dz = w.b[1] * D.mpp - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); }
  for (const it of D.items) m = Math.min(m, Math.hypot(x - it.x * D.mpp, z - it.y * D.mpp) + .3); return m; }
function enterWalk() {
  // start in the most open spot of the home, looking down its longest view
  const p = roomPolys()[0]; let best = { x:ctl3.target.x, z:ctl3.target.z, c:-1 };
  if (p) { const xs = p.map(q => q[0] * D.mpp), zs = p.map(q => q[1] * D.mpp), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    for (let x = x0 + .4; x < x1; x += .25) for (let z = z0 + .4; z < z1; z += .25) { const c = Math.min(clearance(x, z), 1.2); if (c > best.c && !blocked(x, z)) best = { x, z, c }; } }
  let yaw = 0, far = 0; for (let a = 0; a < 6.28; a += .26) { let d = 0; while (d < 12 && !blocked(best.x - Math.sin(a) * d, best.z - Math.cos(a) * d)) d += .2; if (d > far) { far = d; yaw = a; } }
  const seen = (x, z) => { const L = Math.hypot(x - best.x, z - best.z); for (let d = .3; d < L - .5; d += .2) if (blocked(best.x + (x - best.x) * d / L, best.z + (z - best.z) * d / L)) return false; return true; };
  const near = D.items.filter(it => it.k === 'cat' && Math.hypot(it.x * D.mpp - best.x, it.y * D.mpp - best.z) < 7 && seen(it.x * D.mpp, it.y * D.mpp));
  if (near.length) { const cx = near.reduce((a, it) => a + it.x * D.mpp, 0) / near.length, cz = near.reduce((a, it) => a + it.y * D.mpp, 0) / near.length; yaw = Math.atan2(-(cx - best.x), -(cz - best.z)); }
  Object.assign(WK, { x:best.x, z:best.z, yaw, pitch:-.08, mx:0, mz:0 });
  const h = location.hash.match(/walk=([\d.-]+),([\d.-]+),([\d.-]+)(?:,([\d.-]+))?/); if (h) Object.assign(WK, { x:+h[1], z:+h[2], yaw:+h[3] * Math.PI / 180, pitch:(+h[4] || -5) * Math.PI / 180 });
  cam3.fov = 70; cam3.updateProjectionMatrix();
}
let look = null;
cv.addEventListener('pointerdown', e => { if (view !== 'walk') return; look = { x:e.clientX, y:e.clientY, id:e.pointerId }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (view !== 'walk' || !look || e.pointerId !== look.id) return; const r = cv.getBoundingClientRect(), s = 2.6 / r.width;
  WK.yaw += (e.clientX - look.x) * s * 1.2; WK.pitch = Math.max(-1.2, Math.min(1.2, WK.pitch + (e.clientY - look.y) * s)); look.x = e.clientX; look.y = e.clientY; });
cv.addEventListener('pointerup', () => { look = null; }); cv.addEventListener('pointercancel', () => { look = null; });
{ const J = $('#joy'), knob = J.querySelector('i'); let jid = null;
  const move = e => { const r = J.getBoundingClientRect(), R0 = r.width / 2, dx = e.clientX - r.left - R0, dy = e.clientY - r.top - R0, d = Math.min(1, Math.hypot(dx, dy) / (R0 * .8)), a = Math.atan2(dy, dx);
    WK.mx = Math.cos(a) * d; WK.mz = -Math.sin(a) * d; knob.style.transform = `translate(${Math.cos(a) * d * R0 * .6}px,${Math.sin(a) * d * R0 * .6}px)`; };
  J.addEventListener('pointerdown', e => { jid = e.pointerId; J.setPointerCapture(jid); move(e); e.stopPropagation(); });
  J.addEventListener('pointermove', e => { if (e.pointerId === jid) move(e); });
  const end = () => { jid = null; WK.mx = WK.mz = 0; knob.style.transform = ''; }; J.addEventListener('pointerup', end); J.addEventListener('pointercancel', end); }
addEventListener('keydown', e => { if (view === 'walk' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { WK.keys[e.code] = 1; if (e.code.startsWith('Arrow')) e.preventDefault(); } });
addEventListener('keyup', e => { WK.keys[e.code] = 0; });

function rebuild(all = true) { if (all) { buildUnder(); buildFloor(); } buildWalls(); buildCeil(); buildItems(); ui(); }

/* ---------- picking ---------- */
const ray = new T.Raycaster(), gp = new T.Plane(new T.Vector3(0, 1, 0), 0);
function ndc(e) { const r = cv.getBoundingClientRect(); return new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }
function groundPx(e) { ray.setFromCamera(ndc(e), cam()); const p = new T.Vector3(); if (!ray.ray.intersectPlane(gp, p)) return null; return [p.x / D.mpp, p.z / D.mpp]; }
function pickItem(e) { ray.setFromCamera(ndc(e), cam()); const h = ray.intersectObjects(gItems.children, true)[0]; if (!h) return null; let o = h.object; while (o && !o.userData.item) o = o.parent; return o ? o.userData.item : null; }
function pickWall(e) { ray.setFromCamera(ndc(e), cam()); const h = ray.intersectObjects(gWalls.children, true)[0]; return h && h.object.userData.wall != null ? h.object.userData.wall : null; }
function pxPerScreen() { const r = cv.getBoundingClientRect(); return (camP.top - camP.bottom) / camP.zoom / D.mpp / r.height; } // plan px per screen px
function snap(p) {
  const tol = 18 * pxPerScreen(); let best = null, bd = tol;
  for (const q of [...D.walls.flatMap(w => [w.a, w.b]), ...(chain || [])]) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = q; } }
  if (best) return [best[0], best[1]];
  if (chain && chain.length) { const l = chain[chain.length - 1], dx = p[0] - l[0], dy = p[1] - l[1], a = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI);
    if (a < 10 || a > 170) return [p[0], l[1]]; if (Math.abs(a - 90) < 10) return [l[0], p[1]]; }
  return p;
}
function nearestWall(p) {
  let best = null, bd = .4 / D.mpp;
  D.walls.forEach((w, i) => { const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], L2 = dx * dx + dy * dy; if (!L2) return; let t = ((p[0] - w.a[0]) * dx + (p[1] - w.a[1]) * dy) / L2; t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(w.a[0] + dx * t - p[0], w.a[1] + dy * t - p[1]); if (d < bd) { bd = d; best = { i, at: t * Math.sqrt(L2) * D.mpp }; } });
  return best;
}

/* ---------- pointer ---------- */
let down = null, drag = null;
cv.addEventListener('pointerdown', e => {
  if (view === 'walk') return;
  down = { x:e.clientX, y:e.clientY, t:performance.now() };
  if (tool === 'select' && !(view === 'edit' && ED.mode !== 'move')) { const id = pickItem(e); if (id) { const it = D.items.find(i => i.id === id), p = groundPx(e); if (it && p) { drag = { it, dx: it.x - p[0], dy: it.y - p[1] }; sel = { k:'item', id }; ctlP.enabled = ctl3.enabled = false; cv.setPointerCapture(e.pointerId); ui(); helpers(); } } }
});
cv.addEventListener('pointermove', e => {
  if (!drag || view === 'walk') return; const p = groundPx(e); if (!p) return; drag.it.x = p[0] + drag.dx; drag.it.y = p[1] + drag.dy; drag.moved = 1;
  const g = cache.get(drag.it.id); if (g) g.position.set(drag.it.x * D.mpp, drag.it.el || 0, drag.it.y * D.mpp); helpers();
});
cv.addEventListener('pointerup', e => {
  if (view === 'walk') return;
  if (drag) { if (drag.moved) commit(); drag = null; ctlP.enabled = view === 'plan'; ctl3.enabled = orbit(); edMeasure(); ui(); return; }
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || performance.now() - down.t > 600) return;
  tap(e);
});
function tap(e) {
  const p = groundPx(e); if (!p) return;
  if (tool === 'scale') { if (scalePts.length >= 2) scalePts = []; scalePts.push(p); helpers(); ui(); return; }
  if (tool === 'wall') {
    const q = snap(p);
    if (!chain) { chain = [q]; }
    else { const l = chain[chain.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) < 2) return;
      D.walls.push({ a:l, b:q, t:D.thick, ops:[] });
      if (chain.length >= 3 && q[0] === chain[0][0] && q[1] === chain[0][1]) { D.rooms.push(chain.map(c => [c[0], c[1]])); chain = null; buildFloor(); status('Room closed. Keep drawing, or add doors and windows.'); }
      else chain.push(q);
      commit(); }
    buildWalls(); helpers(); ui(); return;
  }
  if (tool === 'door' || tool === 'window' || tool === 'slide') {
    const n = nearestWall(p); if (!n) { status('Tap closer to a wall.'); return; }
    const w = { door:.9, window:1.2, slide:2.4 }[tool]; (D.walls[n.i].ops ||= []).push({ k:tool, at:n.at, w }); commit(); buildWalls(); return;
  }
  if (view === 'edit' && ED.mode === 'measure') return measurePick(pickItem(e));
  const id = pickItem(e); if (id) { sel = { k:'item', id }; }
  else { const wi = pickWall(e); sel = wi != null ? { k:'wall', i:wi } : null; }
  helpers(); ui();
}

/* ---------- UI ---------- */
function status(t) {
  const msg = t || (loading ? 'Downloading 3D model…' : tool === 'wall' ? (chain ? 'Tap the next corner. Tap the first corner to close the room.' : 'Tap the first corner of a wall.')
    : tool === 'scale' ? (scalePts.length < 2 ? 'Tap both ends of a wall you know the length of.' : 'Type the real length below the Set scale button.')
    : tool === 'door' || tool === 'window' || tool === 'slide' ? 'Tap on a wall to add it.' : view === 'edit' ? 'Tap a piece or its name to edit it. Drag a piece to move it, drag the floor to turn the view.' : view === 'walk' ? 'Drag to look around. Use the round pad (or W A S D) to walk.' : view === 'plan' ? 'Drag to pan, pinch to zoom. Tap an item to select it.' : 'Drag to orbit, pinch to zoom.');
  $('#status').textContent = msg;
}
function setTool(t) { if (chain && t !== 'wall') chain = null; tool = t; if (t !== 'select' && view !== 'plan') setView('plan'); if (t === 'scale') scalePts = []; helpers(); ui(); }
function setView(v) {
  const was = view; view = v; $('#vPlan').setAttribute('aria-pressed', v === 'plan'); $('#v3d').setAttribute('aria-pressed', v === '3d'); $('#vWalk').setAttribute('aria-pressed', v === 'walk'); $('#vEdit').setAttribute('aria-pressed', v === 'edit'); $('#ed').hidden = v !== 'edit'; document.body.classList.toggle('editing', v === 'edit'); if (v !== 'edit') document.body.classList.remove('edmax'); $('#cut').hidden = v !== '3d'; $('#hd').hidden = v === 'plan'; $('#joy').hidden = v !== 'walk';
  ctlP.enabled = v === 'plan'; ctl3.enabled = v === '3d' || v === 'edit'; ctl3.minPolarAngle = v === 'edit' ? .35 : 0; ctl3.maxPolarAngle = v === 'edit' ? 1.15 : Math.PI * .48; gUnder.visible = v === 'plan'; gHelp.visible = v !== 'walk'; if (v !== 'plan' && tool !== 'select') { tool = 'select'; chain = null; }
  if (v === 'walk') { if (was !== 'walk') { WK.saved = { p:cam3.position.clone(), q:cam3.quaternion.clone() }; enterWalk(); } scene.background.set('#dfe3e6'); ground.material.color.set('#b7bdb0'); }
  else { scene.background.set('#f1ede6'); ground.material.color.set('#e6e0d6'); if (was === 'walk') { cam3.fov = 50; cam3.updateProjectionMatrix(); if (WK.saved) { cam3.position.copy(WK.saved.p); cam3.quaternion.copy(WK.saved.q); } ctl3.update(); } }
  if ((v === 'edit') !== (was === 'edit')) setTimeout(size, 30);
  if (v === 'edit' && was !== 'edit') edCamera(); edGrid(); edLight(v === 'edit' ? ED.light : 0);
  placeLamps(v === 'walk' || (v === 'edit' && ED.light > 0)); buildWalls(); buildCeil(); helpers(); ui(); }
let fcat = 'All';
function ui() {
  $$('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === tool));
  $('#thick').innerHTML = [[.1,'Wall 100'],[.15,'Wall 150'],[.2,'Wall 200']].map(([v,l]) => `<button data-thick=${v} aria-pressed=${D.thick===v}>${l}</button>`).join('');
  $('#scaleBox').innerHTML = tool === 'scale' && scalePts.length === 2 ? `<div class=card><label class=f>Real length of that wall (mm)<input type=number id=slen inputmode=numeric placeholder="e.g. 3600"></label><div class=btnrow><button class=pri data-a=setscale>Apply scale</button></div></div>`
    : `<p class=note style="text-align:left">Now: 1 pixel = ${(D.mpp * 1000).toFixed(1)} mm${D.img ? '' : ' (grid squares are 1 m)'}.</p>`;
  $('#delsel').disabled = !sel;
  const f = D.floor;
  $('#mats').innerHTML = MATS.map(m => `<button data-mat=${m.id} aria-pressed=${f.mat===m.id}><span class=sw style="background:${m.c}"></span>${m.n}</button>`).join('');
  $('#sizes').innerHTML = SIZES.map(z => `<button data-size=${z.join('x')} aria-pressed=${f.size.join()===z.join()}>${z[0]}×${z[1]}</button>`).join('');
  $('#gc').innerHTML = GC.map(([c,n]) => `<button data-gc="${c}" aria-pressed=${f.gc===c}><span class=sw style="background:${c}"></span>${n}</button>`).join('');
  $('#wallc').innerHTML = WALLC.map(([c,n]) => `<button data-wallc="${c}" aria-pressed=${D.wallCol===c}><span class=sw style="background:${c}"></span>${n}</button>`).join('');
  $('#wallh').innerHTML = [2.4,2.6,2.8,3.0].map(h => `<button data-wallh=${h} aria-pressed=${D.wallH===h}>${(h*1000).toFixed(0)} mm</button>`).join('');
  const A = roomPolys().reduce((s, p) => s + area(p), 0), n = Math.ceil(A / (f.size[0] * f.size[1] / 1e6) * 1.1);
  $('#est').innerHTML = A ? `<b>${n} tiles</b> for ${A.toFixed(1)} m² of floor<div class=note style="text-align:left">Includes 10% for cuts. A rough guide; we measure on site before quoting.</div>` : '<div class=note style="text-align:left">Trace the walls to see the floor area and tile count.</div>';
  // selected item card
  const it = sel && sel.k === 'item' && D.items.find(i => i.id === sel.id), g = it && cache.get(it.id), c = g && g.userData.c;
  $('#selcard').innerHTML = it ? `<div class=card><b>${esc(it.name)}</b> <span class=note>${c ? `${c.w} × ${c.d} × ${c.h} mm` : ''}</span>
    <div class=btnrow><button data-rot=-15>⟲ 15°</button><button data-rot=15>⟳ 15°</button><button data-rot=90>Turn 90°</button><button data-a=dup>Duplicate</button><button data-a=delsel>Remove</button></div>
    <label class=f style="margin-top:8px">Height above floor (mm)<input type=number id=iel inputmode=numeric value="${Math.round((it.el || 0) * 1000)}"></label>
    ${it.k === 'ph' ? `<div class=btnrow><button data-a=dlitem>Download 3D file</button><a class=btn href="${PH.pageURL(it.phid)}" target=_blank rel=noopener>View on Poly Haven</a></div>` : ''}</div>` : '';
  $('#cats').innerHTML = [...CATS, 'Online library'].map(x => `<button data-fcat="${esc(x)}" aria-pressed=${fcat===x}>${esc(x)}</button>`).join('');
  if (view === 'edit') edBar();
  status();
}
async function listUI() {
  const q = ($('#q').value || '').toLowerCase().trim(), L = $('#list');
  $('#credit').innerHTML = fcat === 'Online library' ? PH.CREDIT + '. Each model downloads only when you add it.' : 'Generic 3D models at the makers’ listed sizes, not brand photos.';
  if (fcat !== 'Online library') {
    const items = CAT.filter(c => (fcat === 'All' || c.c === fcat) && (!q || (c.n + ' ' + c.c).toLowerCase().includes(q)));
    L.innerHTML = items.map(c => `<button data-add=${c.i}><b>${esc(c.b)}</b>${esc(c.m)}<small>${c.w} × ${c.d} mm</small></button>`).join('') || '<p class=note>No match. Try the Online library.</p>'; return;
  }
  L.innerHTML = '<p class=note>Loading the free online library…</p>';
  try { const r = (await PH.search(q)).slice(0, 80);
    L.innerHTML = r.map(a => `<button data-ph="${esc(a.id)}" data-name="${esc(a.name)}"><img loading=lazy alt="" src="${a.thumb}">${esc(a.name)}<small>Free · CC0</small></button>`).join('') || '<p class=note>No match in the online library.</p>'; }
  catch (e) { L.innerHTML = `<p class=note>The online library could not be reached (${esc(e.message)}). Check your connection and try again.</p>`; }
}
function viewCentrePx() { const t = view === 'plan' ? ctlP.target : ctl3.target; return [t.x / D.mpp, t.z / D.mpp]; }
function addItem(it) { const [x, y] = viewCentrePx(); Object.assign(it, { id:nid(), x, y, rot:0 }); D.items.push(it); sel = { k:'item', id:it.id }; commit(); buildItems().then(ui); if (innerWidth < 900) stage.scrollIntoView({ behavior:'smooth' }); }
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
const exporter = new GLTFExporter();
async function glb(obj, name) { const data = await exporter.parseAsync(obj, { binary:true }); download(new Blob([data], { type:'model/gltf-binary' }), name); }

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.tab) { $$('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b)); $$('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + d.tab)); if (d.tab === 'furn') listUI(); return; }
  if (d.tool) { setTool(d.tool); return; }
  if (d.thick) { D.thick = +d.thick; ui(); return; }
  if (d.fcat) { fcat = d.fcat; ui(); listUI(); return; }
  if (d.add) { const c = CAT[+d.add]; addItem({ k:'cat', ci:c.i, name:c.n, el: c.el / 1000 }); return; }
  if (d.ph) { addItem({ k:'ph', phid:d.ph, name:d.name, el:0 }); return; }
  if (d.rot && sel) { const it = D.items.find(i => i.id === sel.id); if (it) { it.rot = ((it.rot || 0) + +d.rot + 360) % 360; commit(); buildItems(); } return; }
  if (d.mat || d.size || d.gc) { const f = D.floor; if (d.mat) { f.mat = d.mat; if (d.mat === 'oak' && f.size[0] >= 600 && f.size[1] >= 600) f.size = [200,1200]; } if (d.size) f.size = d.size.split('x').map(Number); if (d.gc) f.gc = d.gc; commit(); buildFloor(); ui(); return; }
  if (d.wallc) { D.wallCol = d.wallc; commit(); buildWalls(); ui(); return; }
  if (d.wallh) { D.wallH = +d.wallh; commit(); buildWalls(); ui(); return; }
  switch (d.a) {
    case 'blank': D = blank(); hist.length = 0; commit(); cache.clear(); clear(gItems); frame(); rebuild(); setTool('wall'); break;
    case 'sample': loadSample(); break;
    case 'endwall': chain = null; helpers(); ui(); break;
    case 'setscale': { const mm = +($('#slen').value || 0), [a, c] = scalePts, px = Math.hypot(c[0] - a[0], c[1] - a[1]); if (mm > 0 && px > 2) { D.mpp = mm / 1000 / px; scalePts = []; tool = 'wall'; commit(); frame(); rebuild(); status('Scale set. Now tap corner to corner to trace the walls.'); } break; }
    case 'delsel': if (!sel) break; if (sel.k === 'item') D.items = D.items.filter(i => i.id !== sel.id); else { D.walls.splice(sel.i, 1); D.rooms = []; } sel = null; commit(); rebuild(); break;
    case 'dup': { const it = D.items.find(i => i.id === sel?.id); if (it) addItem({ ...it, id:undefined, x:undefined, y:undefined }); break; }
    case 'dlitem': { const g = cache.get(sel?.id); if (g) { const c = g.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); await glb(c, (g.userData.c.id || 'item') + '.glb'); } break; }
    case 'save': try { localStorage.setItem(KEY, JSON.stringify(D)); status('Saved on this phone.'); } catch { status('Could not save: the plan picture may be too large.'); } break;
    case 'load': { const s = localStorage.getItem(KEY); if (!s) { status('No saved design yet.'); break; } D = JSON.parse(s); cache.clear(); clear(gItems); hist.length = 0; commit(); frame(); rebuild(); break; }
    case 'new': D = blank(); cache.clear(); clear(gItems); hist.length = 0; commit(); frame(); rebuild(); break;
    case 'shot': { R.render(scene, cam()); const url = cv.toDataURL('image/jpeg', .92); $('#mimg').src = url; shotFile = null; cv.toBlob(b => { shotFile = new File([b], 'ifixify-design.jpg', { type:'image/jpeg' }); }, 'image/jpeg', .92); $('#modal').classList.add('on'); break; }
    case 'glb': { const g = new T.Group(); for (const x of [gFloor, gWalls, gItems]) g.add(x.clone(true)); await glb(g, 'ifixify-design.glb'); break; }
    case 'share': case 'dlshot': await shareShot(d.a === 'share', 'ifixify-design.jpg'); break;
    case 'close': $('#modal').classList.remove('on'); break;
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'file') { const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f), im = new Image();
    im.onload = () => { const s = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      D = blank(); D.img = c.toDataURL('image/jpeg', .85); D.imgW = c.width; D.imgH = c.height; D.mpp = 10 / Math.max(c.width, c.height); cache.clear(); clear(gItems); hist.length = 0; commit(); URL.revokeObjectURL(u); frame(); rebuild(); setTool('scale'); };
    im.src = u; e.target.value = ''; }
  if (e.target.id === 'iel' && sel) { const it = D.items.find(i => i.id === sel.id); if (it) { it.el = Math.max(0, +e.target.value || 0) / 1000; commit(); buildItems(); } }
});
$('#q').addEventListener('input', () => { clearTimeout(listUI.t); listUI.t = setTimeout(listUI, 200); });
$('#vPlan').addEventListener('click', () => setView('plan')); $('#v3d').addEventListener('click', () => setView('3d')); $('#vWalk').addEventListener('click', () => setView('walk'));
$('#cut').addEventListener('click', () => { cut = !cut; $('#cut').setAttribute('aria-pressed', cut); buildWalls(); });
function restore(j) { const img = D.img; D = JSON.parse(j); D.img = img; chain = null; sel = null; rebuild(); }
function undo() { if (hist.length < 2) return; redo.push(hist.pop()); restore(hist[hist.length - 1]); }
function redoStep() { if (!redo.length) return; const j = redo.pop(); hist.push(j); restore(j); }
$('#undo').addEventListener('click', undo);

/* ---------- edit mode: tilted floor, metre rulers, name tags pinned to each piece ---------- */
const gGrid = new T.Group(); scene.add(gGrid);
let edBox = null; // floor bounds in metres
function edMeasure() {
  const pts = roomPolys().flat().concat(D.walls.flatMap(w => [w.a, w.b])).concat(D.items.map(i => [i.x, i.y]));
  if (!pts.length) { const W = D.imgW * D.mpp, H = D.imgH * D.mpp; edBox = { x0:0, x1:W, z0:0, z1:H }; return; }
  const xs = pts.map(p => p[0] * D.mpp), zs = pts.map(p => p[1] * D.mpp);
  edBox = { x0:Math.floor(Math.min(...xs)), x1:Math.ceil(Math.max(...xs)), z0:Math.floor(Math.min(...zs)), z1:Math.ceil(Math.max(...zs)) };
}
function edGrid() {
  clear(gGrid); if (view !== 'edit') return; edMeasure();
  const b = edBox, w = b.x1 - b.x0, d = b.z1 - b.z0, pts = [];
  for (let x = b.x0; x <= b.x1 + 1e-6; x += .5) pts.push(new T.Vector3(x, .012, b.z0), new T.Vector3(x, .012, b.z1));
  for (let z = b.z0; z <= b.z1 + 1e-6; z += .5) pts.push(new T.Vector3(b.x0, .012, z), new T.Vector3(b.x1, .012, z));
  const l = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color:0x3b2f25, transparent:true, opacity:.22, depthWrite:false })); l.renderOrder = 3; gGrid.add(l);
}
function edCamera() {
  edMeasure(); const b = edBox, c = new T.Vector3((b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2), d = Math.max(b.x1 - b.x0, b.z1 - b.z0);
  ctl3.target.copy(c); cam3.position.set(c.x, d * .95, c.z + d * .85); ctl3.update();
}
const v3 = new T.Vector3();
function scr(x, y, z) { v3.set(x, y, z).project(cam3); const r = cv.getBoundingClientRect(); return v3.z > 1 ? null : [(v3.x + 1) / 2 * r.width, (1 - v3.y) / 2 * r.height]; }
function edDraw() {
  if (!edBox) edMeasure();
  // rulers every metre along the front edge and both sides
  const b = edBox, big = Math.max(b.x1 - b.x0, b.z1 - b.z0) > 14, step = ED.ft ? FT * (big ? 10 : 5) : big || cv.clientWidth < 600 ? 2 : 1, unit = ED.ft ? ' ft' : ' m', rule = [];
  const lab = d => Math.round(d / (ED.ft ? FT : 1)) + unit;
  if (ED.grid) {
    for (let x = b.x0; x <= b.x1 + 1e-6; x += step) { const p = scr(x, 0, b.z1); if (p) rule.push(`<span style="transform:translate(${p[0]}px,${p[1] + 14}px)">${lab(x - b.x0)}</span>`); }
    for (let z = b.z1 - step; z >= b.z0 - 1e-6; z -= step) for (const x of [b.x0, b.x1]) { const p = scr(x, 0, z); if (p) rule.push(`<span style="transform:translate(${p[0] + (x === b.x0 ? -26 : 26)}px,${p[1]}px)">${lab(b.z1 - z)}</span>`); }
  }
  // measure: the clear gap between two pieces, kept live while they move
  const mlines = []; let tip = ED.mode === 'measure' ? 'Tap a piece to start measuring.' : '';
  const gA = ED.mA && cache.get(ED.mA), gB = ED.mB && cache.get(ED.mB);
  if (ED.mA && !gA) ED.mA = ED.mB = null;
  if (gA && !gB && ED.mode === 'measure') tip = 'Now tap a second piece.';
  if (gA && gB && ED.dist) {
    const A = new T.Box3().setFromObject(gA), B = new T.Box3().setFromObject(gB);
    const pa = new T.Vector3(Math.min(Math.max(B.getCenter(v3b).x, A.min.x), A.max.x), 0, Math.min(Math.max(B.getCenter(v3b).z, A.min.z), A.max.z));
    const pb = new T.Vector3(Math.min(Math.max(pa.x, B.min.x), B.max.x), 0, Math.min(Math.max(pa.z, B.min.z), B.max.z));
    pa.set(Math.min(Math.max(pb.x, A.min.x), A.max.x), 0, Math.min(Math.max(pb.z, A.min.z), A.max.z));
    const gap = Math.hypot(pb.x - pa.x, pb.z - pa.z), s1 = scr(pa.x, .02, pa.z), s2 = scr(pb.x, .02, pb.z);
    if (s1 && s2) { mlines.push(`<line class="ml" x1="${s1[0]}" y1="${s1[1]}" x2="${s2[0]}" y2="${s2[1]}"/><circle class="ml" cx="${s1[0]}" cy="${s1[1]}" r="4"/><circle class="ml" cx="${s2[0]}" cy="${s2[1]}" r="4"/>`);
      rule.push(`<span class="meas" style="transform:translate(${(s1[0] + s2[0]) / 2}px,${(s1[1] + s2[1]) / 2}px)">${gap < .005 ? 'Touching' : fmtLen(gap)}</span>`); }
    tip = '';
  }
  $('#edRule').innerHTML = rule.join(''); const te = $('#edTip'); te.hidden = !tip; te.textContent = tip;
  // name tags, nudged up where they would overlap, each tied to its piece by a leader line
  const tt = $('.tools').offsetHeight + 16; stage.style.setProperty('--ed-top', tt + 'px');
  const tags = [], placed = [], lines = [], W = cv.clientWidth, narrow = W < 600, top = tt + ($('#edBar').hidden ? $('#edChips').offsetHeight : $('#edBar').offsetHeight) + 40;
  for (const it of D.items) {
    const g = cache.get(it.id); if (!g) continue; const c = g.userData.c, h = (it.el || 0) + (it.sz ? it.sz[2] : c.h) / 1000;
    const a = scr(g.position.x, h, g.position.z); if (!a) continue;
    // phones drop the maker name (the bar shows the full name once picked)
    let name = narrow ? it.name.replace(/^\S+\s+/, '') : it.name; const max = narrow ? 16 : 22;
    if (name.length > max) name = name.slice(0, max - 1) + '…';
    const ab = it.id === ED.mA ? 'A ' : it.id === ED.mB ? 'B ' : ''; name = ab + name;
    if (ED.sizes) { const z = it.sz || [c.w, c.d]; name += ' · ' + fmtSize(z[0], z[1]); } const w = name.length * 7 + 24, x = Math.min(Math.max(a[0], w / 2 + 6), W - w / 2 - ($(".edside").offsetWidth + 16));
    let y = a[1] - 44, hit = true;
    while (hit) { hit = false; for (const q of placed) if (Math.abs(q.x - x) < (q.w + w) / 2 + 4 && Math.abs(q.y - y) < 34) { y = q.y - 36; hit = true; } }
    const on = sel && sel.id === it.id;
    if (y < top && !on) { lines.push(`<circle cx="${a[0]}" cy="${a[1]}" r="3"/>`); continue; } // no room above: keep the dot, the piece itself stays tappable
    placed.push({ x, y, w });
    tags.push(`<button class="tag" data-tag="${it.id}" aria-pressed="${!!on}" style="transform:translate(${x}px,${y}px) translate(-50%,-100%)">${esc(name)}</button>`);
    lines.push(`<line x1="${x}" y1="${y}" x2="${a[0]}" y2="${a[1]}"/><circle cx="${a[0]}" cy="${a[1]}" r="3"/>`);
  }
  const html = tags.join(''); if (html !== edDraw.last) { $('#edLabels').innerHTML = html; edDraw.last = html; }
  $('#edLines').innerHTML = lines.join('') + mlines.join('');
}
/* edit dock (Orbit, Walk, Move, Measure, Views, Lighting) and stage chips (Grid, Sizes, Distance, units) */
const ED = { mode:'move', grid:true, sizes:false, dist:true, ft:false, mA:null, mB:null, light:0, view:0 }, FT = .3048, v3b = new T.Vector3();
const ftin = m => { const i = Math.round(m / .0254); return `${Math.floor(i / 12)}′${i % 12}″`; };
function fmtLen(m) { return ED.ft ? ftin(m) : m < 1 ? Math.round(m * 1000) + ' mm' : m.toFixed(2) + ' m'; }
function fmtSize(w, d) { return ED.ft ? `${ftin(w / 1000)} × ${ftin(d / 1000)}` : `${Math.round(w)} × ${Math.round(d)} mm`; }
const VIEWS = ['Corner', 'Top', 'Front', 'Side'], LIGHTS = ['Day', 'Evening', 'Night'];
function edView(i) {
  ED.view = i; edMeasure(); const b = edBox, c = new T.Vector3((b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2), d = Math.max(b.x1 - b.x0, b.z1 - b.z0);
  ctl3.target.copy(c);
  if (i === 1) cam3.position.set(c.x, d * 1.5, c.z + d * .55);
  else if (i === 2) cam3.position.set(c.x, d * .55, c.z + d * 1.15);
  else if (i === 3) cam3.position.set(c.x + d * 1.15, d * .6, c.z);
  else cam3.position.set(c.x - d * .55, d * .95, c.z + d * .75);
  ctl3.update(); edChips();
}
function edLight(i) {
  ED.light = i; const P = [[.8, 0xffffff, 2, 0xfff3e2, .9, '#f1ede6'], [.45, 0xffd9b0, 1.3, 0xffa860, .8, '#e8d6c2'], [.12, 0x8090b0, .05, 0x8090b0, .55, '#2a2c31']][i];
  hemi.intensity = P[0]; hemi.color.set(P[1]); sun.intensity = P[2]; sun.color.set(P[3]); R.toneMappingExposure = P[4];
  if (view !== 'walk') { scene.background.set(P[5]); ground.material.color.set(['#e6e0d6', '#d8c6b1', '#34363b'][i]); }
  placeLamps(view === 'walk' || i > 0); if (i === 1) lamps.forEach(l => l.intensity && (l.intensity = 1.6)); if (i === 2) lamps.forEach(l => l.intensity && (l.intensity = 5));
  document.body.classList.toggle('ednight', view === 'edit' && i === 2); edChips();
}
function measurePick(id) { if (!id) ED.mA = ED.mB = null; else if (!ED.mA || ED.mB) { ED.mA = id; ED.mB = null; } else if (id !== ED.mA) ED.mB = id; ED.dist = true; edChips(); }
function edChips() {
  $$('[data-mode]').forEach(b => { const m = b.dataset.mode; if (m === 'orbit' || m === 'move' || m === 'measure') b.setAttribute('aria-pressed', ED.mode === m); });
  $('[data-mode=views] span').textContent = VIEWS[ED.view]; $('[data-mode=light] span').textContent = LIGHTS[ED.light];
  for (const k of ['grid', 'sizes', 'dist']) $(`[data-chip=${k}]`).setAttribute('aria-pressed', ED[k]);
  $('[data-chip=unit]').textContent = ED.ft ? 'ft' : 'm'; gGrid.visible = ED.grid; edDraw.last = null;
  if (view === 'edit') { const it = sel && sel.k === 'item' && D.items.find(i => i.id === sel.id); if (it) edBar(); }
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-mode],[data-chip]'); if (!t) return;
  const m = t.dataset.mode, c = t.dataset.chip;
  if (m === 'orbit' || m === 'move') ED.mode = m;
  else if (m === 'measure') { ED.mode = ED.mode === 'measure' ? 'move' : 'measure'; if (ED.mode === 'measure') { sel = null; helpers(); ui(); } }
  else if (m === 'walk') { setView('walk'); return; }
  else if (m === 'views') return edView((ED.view + 1) % VIEWS.length);
  else if (m === 'light') return edLight((ED.light + 1) % LIGHTS.length);
  else if (m === 'add') { document.body.classList.remove('edmax'); $('[data-tab=furn]').click(); $('.panel').scrollIntoView({ behavior:'smooth' }); return; }
  else if (c === 'unit') ED.ft = !ED.ft;
  else if (c) ED[c] = !ED[c];
  edChips();
});
function edBar() {
  const it = sel && sel.k === 'item' && D.items.find(i => i.id === sel.id), g = it && cache.get(it.id), c = g && g.userData.c;
  $('#edBar').hidden = !it; $('#edChips').hidden = !!it; if (!it) { $('#edSize').hidden = true; return; }
  const sz = it.sz || [c.w, c.d, c.h];
  $('#edName').textContent = it.name; $('#edDims').textContent = fmtSize(sz[0], sz[1]); $('#edRot').textContent = `${Math.round(it.rot || 0)}°`;
  if ($('#edSize').hidden) { $('#edW').value = sz[0]; $('#edD').value = sz[1]; $('#edH').value = sz[2]; }
  edArPrep(it, g);
}
function edFrame() { const it = D.items.find(i => i.id === sel?.id), g = it && cache.get(it.id); if (!g) return;
  const b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), r = Math.max(1.2, b.getSize(new T.Vector3()).length() * 1.6);
  ctl3.target.copy(c); cam3.position.set(c.x, c.y + r * .8, c.z + r); ctl3.update(); }
document.addEventListener('click', e => {
  const t = e.target.closest('[data-tag],[data-ed]'); if (!t) return;
  if (t.dataset.tag) { if (ED.mode === 'measure') return measurePick(t.dataset.tag); sel = { k:'item', id:t.dataset.tag }; helpers(); ui(); return; }
  const it = D.items.find(i => i.id === sel?.id);
  switch (t.dataset.ed) {
    case 'undo': undo(); break; case 'redo': redoStep(); break;
    case 'view': edView(0); break;
    case 'help': $('#edHelp').hidden = !$('#edHelp').hidden; break;
    case 'full': document.body.classList.toggle('edmax'); t.setAttribute('aria-pressed', document.body.classList.contains('edmax')); setTimeout(size, 50); break;
    case 'add': document.body.classList.remove('edmax'); $('[data-tab=furn]').click(); $('.panel').scrollIntoView({ behavior:'smooth' }); break;
    case 'resize': $('#edSize').hidden = !$('#edSize').hidden; break;
    case 'left': case 'right': if (it) { it.rot = ((it.rot || 0) + (t.dataset.ed === 'left' ? -15 : 15) + 360) % 360; commit(); buildItems().then(ui); } break;
    case 'frame': edFrame(); break;
    case 'reset': if (it) { it.rot = 0; delete it.sz; commit(); $('#edSize').hidden = true; buildItems().then(ui); } break;
    case 'remove': if (it) { D.items = D.items.filter(i => i !== it); sel = null; commit(); rebuild(); } break;
    case 'close': sel = null; helpers(); ui(); break;
  }
});
$('#edSize').addEventListener('change', () => { const it = D.items.find(i => i.id === sel?.id); if (!it) return;
  const v = ['#edW', '#edD', '#edH'].map(q => Math.max(50, Math.min(20000, Math.round(+$(q).value || 0)))); it.sz = v; commit(); buildItems().then(ui); });
addEventListener('keydown', e => { if (view !== 'edit' || /INPUT/.test(e.target.tagName)) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redoStep() : undo(); }
  if (e.key === 'Escape') { sel = null; document.body.classList.remove('edmax'); helpers(); ui(); } });
$('#vEdit').addEventListener('click', () => setView('edit'));
$('#tableAR').addEventListener('click', e => { const a = e.currentTarget; if (a.dataset.url && a.getAttribute('aria-disabled') === 'false') return; e.preventDefault();
  if (!isIOS) { status('The table-top model opens on iPhone. On other phones, download the 3D file and open it.'); return; } tabletopAR(); });
$('#edAR').addEventListener('click', e => { if (e.currentTarget.getAttribute('aria-disabled') !== 'false') e.preventDefault(); });

/* ---------- AR from the plan: the chosen piece at real size, or the whole design as a table-top model (iPhone Quick Look) ---------- */
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let usdzX = null, arJob = 0;
async function usdzURL(obj, wall) {
  if (!usdzX) usdzX = new (await import('three/addons/exporters/USDZExporter.js')).USDZExporter();
  obj.updateMatrixWorld(true); // exporter reads matrixWorld (scale, recentring)
  const data = await usdzX.parse(obj, { quickLookCompatible:true, maxTextureSize:1024, ar:{ anchoring:{ type:'plane' }, planeAnchoring:{ alignment: wall ? 'vertical' : 'horizontal' } } });
  return URL.createObjectURL(new Blob([data], { type:'model/vnd.usdz+zip' }));
}
function arLink(a, url, name, fixed) { if (a.dataset.url) URL.revokeObjectURL(a.dataset.url); a.dataset.url = url; a.href = url + (fixed ? '#allowsContentScaling=0' : ''); a.download = name; a.setAttribute('aria-disabled', 'false'); }
function edArPrep(it, g) {
  const a = $('#edAR');
  // Android and others: live camera AR lives in Camera mode, so hand the catalogue piece over there
  if (!isIOS) { const c = it.k === 'cat' && CAT[it.ci]; a.hidden = !c; if (c) { a.href = 'ar.html?item=' + encodeURIComponent(c.m); a.removeAttribute('rel'); a.removeAttribute('download'); a.setAttribute('aria-disabled', 'false'); } return; }
  a.hidden = false; if (a.dataset.for === it.id + JSON.stringify(it.sz)) return;
  a.dataset.for = it.id + JSON.stringify(it.sz); a.setAttribute('aria-disabled', 'true'); const my = ++arJob;
  setTimeout(async () => { try { const o = g.clone(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); const url = await usdzURL(o, (it.el || 0) > .3);
    if (my === arJob) arLink(a, url, 'ifixify-' + it.name.replace(/\W+/g, '-') + '.usdz', true); else URL.revokeObjectURL(url); } catch (e) { console.error(e); } }, 250);
}
async function tabletopAR() {
  const a = $('#tableAR'); a.setAttribute('aria-disabled', 'true'); a.querySelector('span').textContent = 'Preparing…';
  const g = new T.Group(); for (const x of [gFloor, gWalls, gItems]) g.add(x.clone(true)); edMeasure();
  const b = edBox; g.position.set(-(b.x0 + b.x1) / 2 / 25, 0, -(b.z0 + b.z1) / 2 / 25); g.scale.setScalar(1 / 25); const w = new T.Group(); w.add(g);
  try { arLink(a, await usdzURL(w, false), 'ifixify-design-model.usdz', false); a.querySelector('span').textContent = 'Ready: tap to open in AR'; }
  catch (e) { a.querySelector('span').textContent = 'Could not make the AR model'; }
}

/* ---------- HD render: path-traced light, shadows and reflections, on the phone ---------- */
const HD_SAMPLES = matchMedia('(pointer: coarse)').matches ? 120 : 300;
async function hdRender() {
  if (ptRun) { ptStop(false); return; }
  $('#hd').textContent = 'Stop'; status('Preparing the HD render…');
  try {
    const { WebGLPathTracer, GradientEquirectTexture } = await import('three-gpu-pathtracer');
    // three r160 scenes have no rotations yet; the path tracer reads them, also on its own empty scene
    T.Scene.prototype.backgroundRotation ??= new T.Euler(); T.Scene.prototype.environmentRotation ??= new T.Euler();
    if (!pt) { pt = new WebGLPathTracer(R); pt.tiles.set(2, 2); pt.bounces = 5; pt.minSamples = 1; pt.renderDelay = 0; pt.fadeDuration = 0; }
    const sky = new GradientEquirectTexture(); sky.topColor.set(0xfdf6ea); sky.bottomColor.set(0xd9d2c6); sky.update();
    ptRun = { env:scene.environment, bg:scene.background, sky, help:gHelp.visible, under:gUnder.visible };
    scene.environment = sky; gHelp.visible = gUnder.visible = false;
    if (orbit()) ctl3.update();
    pt.setScene(scene, cam3);
  } catch (e) { ptRun = null; $('#hd').textContent = 'HD render'; status('HD render could not start on this device: ' + e.message); }
}
function ptStep() {
  pt.renderSample();
  const n = Math.floor(pt.samples), pc = Math.min(100, Math.round(n / HD_SAMPLES * 100));
  status(`Tracing real light… ${pc}%. Keep the phone still.`);
  if (n >= HD_SAMPLES) ptStop(true);
}
function ptStop(done) {
  const r = ptRun; ptRun = null; $('#hd').textContent = 'HD render';
  if (done) { $('#mimg').src = cv.toDataURL('image/jpeg', .94); shotFile = null; cv.toBlob(b => { shotFile = new File([b], 'ifixify-hd-render.jpg', { type:'image/jpeg' }); }, 'image/jpeg', .94); $('#modal').classList.add('on'); }
  scene.environment = r.env; scene.background = r.bg; gHelp.visible = r.help; gUnder.visible = r.under; r.sky.dispose();
  status(done ? 'HD render ready. Share it, or move and render again.' : undefined);
}
$('#hd').addEventListener('click', hdRender);
cv.addEventListener('pointerdown', () => { if (ptRun) ptStop(false); });

/* share the saved picture with the phone's share sheet, or download it */
let shotFile = null; // made when the picture is taken, so Share runs inside the tap (Safari needs that)
async function shareShot(share, name) {
  const file = shotFile || new File([await (await fetch($('#mimg').src)).blob()], name, { type:'image/jpeg' });
  if (share && navigator.canShare?.({ files:[file] })) { try { await navigator.share({ files:[file], title:'My I.Fixify design' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  download(file, name);
}

/* ---------- sample flat (about 10 × 7 m) ---------- */
function loadSample() {
  const W = 1100, H = 800, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, W, H); x.strokeStyle = '#1d1e20'; x.lineCap = 'square';
  const walls = [[[50,50],[1050,50]],[[1050,50],[1050,750]],[[1050,750],[50,750]],[[50,750],[50,50]],[[650,50],[650,750]],[[650,450],[1050,450]],[[50,500],[330,500]],[[330,500],[330,750]]];
  x.lineWidth = 15; for (const [a, b] of walls) { x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }
  x.fillStyle = '#555'; x.font = '600 26px Archivo, sans-serif'; x.textAlign = 'center';
  [['LIVING / DINING', 350, 280], ['BEDROOM', 850, 260], ['BATH', 850, 610], ['KITCHEN', 190, 640]].forEach(([t, X, Y]) => x.fillText(t, X, Y));
  x.font = '500 20px Archivo, sans-serif'; x.fillText('10 000', 550, 34);
  D = blank(); D.img = c.toDataURL('image/png'); D.imgW = W; D.imgH = H; D.mpp = .01;
  D.walls = walls.map(([a, b]) => ({ a, b, t:.15, ops:[] }));
  const op = (wi, k, atPx, w) => D.walls[wi].ops.push({ k, at: atPx * D.mpp, w });
  op(0, 'window', 250, 1.6); op(0, 'window', 800, 1.2); op(1, 'window', 550, 1.0); op(2, 'door', 550, .9); op(3, 'slide', 250, 2.4); op(4, 'door', 250, .9); op(5, 'door', 200, .9); op(7, 'door', 120, .9);
  D.rooms = [[[50,50],[1050,50],[1050,750],[50,750]]];
  const C = m => CAT.findIndex(c => c.m === m), add = (m, X, Y, rot = 0, el) => { const i = C(m), cc = CAT[i]; D.items.push({ id:nid(), k:'cat', ci:i, name:cc.n, x:X, y:Y, rot, el: el ?? cc.el / 1000 }); };
  add('KIVIK 3-seat sofa', 330, 160, 0); add('LACK coffee table', 330, 300); add('Neo QLED QN90 65"', 330, 482, 180, .57); add('HEMNES TV bench 183', 330, 465, 180, 0);
  add('LISABO dining table 140', 480, 640, 90); add('MALM queen bed frame', 850, 166); add('PAX wardrobe 150', 960, 410, 180);
  add('Bespoke AI French Door 648L', 110, 716, 180); add('Bespoke AI washer 12 kg', 990, 712, 180); add('Starmex 9,000 BTU', 850, 58, 0, 2.05);
  cache.clear(); clear(gItems); hist.length = 0; sel = null; chain = null; tool = 'select'; commit(); frame(); rebuild();
}

/* ---------- start ---------- */
try { const s = localStorage.getItem(KEY); if (s) { D = JSON.parse(s); commit(); frame(); rebuild(); } else loadSample(); } catch { loadSample(); }
setView(location.hash === '#3d' ? '3d' : location.hash.startsWith('#walk') ? 'walk' : location.hash === '#edit' ? 'edit' : 'plan');
