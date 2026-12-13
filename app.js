// I.Fixify AR: product and tile picker, 3D preview, live WebXR AR (Android Chrome)
// and Apple AR Quick Look / WebXR through <model-viewer> (iPhone and other phones).
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { USDZExporter } from 'three/addons/exporters/USDZExporter.js';
import { CAT, CATS, WALL, MATS, SIZES, GC, buildModel, tileMaterial } from './models.js';
import * as PH from './online.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ---------- state ---------- */
const st = { tab:'prod', ci:CAT.findIndex(c=>c.p==='sofa'), cat:'All',
  tile:{ mat:'calacatta', size:[600,1200], grout:2, gc:'#b9b7b2', layout:'straight', rot:false }, aw:3, ad:3 };

/* ---------- renderer and preview ---------- */
const cv = $('#pv');
const R = new T.WebGLRenderer({ canvas:cv, antialias:true, alpha:true, preserveDrawingBuffer:true });
R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setClearColor(0, 0);
R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .85;
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.xr.enabled = true;
const pmrem = new T.PMREMGenerator(R), ENV = pmrem.fromScene(new RoomEnvironment(), .04).texture;

function lights(scene, at = new T.Vector3()) {
  scene.add(new T.HemisphereLight(0xffffff, 0x8a7f70, .7));
  const sun = new T.DirectionalLight(0xfff3e2, 2.2); sun.position.set(at.x + 1.6, at.y + 3.2, at.z + 2.2); sun.target.position.copy(at);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0004;
  Object.assign(sun.shadow.camera, { left:-3, right:3, top:3, bottom:-3, near:.1, far:12 });
  scene.add(sun, sun.target); return sun;
}
function shadowFloor(size = 20) { const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.ShadowMaterial({ opacity:.32 })); m.rotation.x = -Math.PI/2; m.receiveShadow = true; return m; }

const pScene = new T.Scene(); pScene.environment = ENV; lights(pScene); pScene.add(shadowFloor());
const pCam = new T.PerspectiveCamera(40, 1, .01, 100);
const orbit = new OrbitControls(pCam, cv); orbit.enableDamping = true; orbit.maxPolarAngle = Math.PI * .49;
let pObj = null;
function sizeView() { const r = $('#stage').getBoundingClientRect(); R.setSize(r.width, r.height, false); pCam.aspect = r.width / Math.max(1, r.height); pCam.updateProjectionMatrix(); }
new ResizeObserver(() => { if (!R.xr.isPresenting) sizeView(); }).observe($('#stage'));
function frameObj(cam, obj, ctl) {
  const b = new T.Box3().setFromObject(obj), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3());
  const rad = Math.max(.15, s.length() / 2), dist = rad / Math.sin(T.MathUtils.degToRad(cam.fov / 2)) * 1.05;
  cam.position.set(c.x + dist * .55, c.y + dist * .38, c.z + dist * .75); cam.near = dist / 100; cam.far = dist * 20; cam.updateProjectionMatrix(); cam.lookAt(c);
  if (ctl) { ctl.target.copy(c); ctl.update(); }
}
function tilePatch(w, d) { // w, d in metres, lying on the floor, uv baked so tiles repeat at true size
  const { mat, uw, uh } = tileMaterial(st.tile), geo = new T.PlaneGeometry(w, d), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 1000 / uw, uv.getY(i) * d * 1000 / uh);
  const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI/2; m.receiveShadow = true; m.name = 'I.Fixify tiles'; return m;
}
function currentObject() {
  if (st.tab === 'tile') { const g = new T.Group(); g.add(tilePatch(st.aw, st.ad)); return g; }
  const g = st.ph && onlineObj ? onlineObj.clone(true) : buildModel(CAT[st.ci]);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
let onlineObj = null; // last downloaded Poly Haven model
const curC = () => st.ph && onlineObj ? onlineObj.userData.c : CAT[st.ci];
function refreshPreview() {
  if (pObj) pScene.remove(pObj);
  pObj = currentObject(); pScene.add(pObj);
  const c = curC(), wall = st.tab === 'prod' && WALL.has(c.p);
  if (wall) pObj.position.y = .05;
  frameObj(pCam, pObj, orbit);
  $('#cap').innerHTML = st.tab === 'tile'
    ? `<b>${esc(MATS.find(m=>m.id===st.tile.mat).n)} tiles</b>${st.tile.size[0]} × ${st.tile.size[1]} mm · ${st.aw} × ${st.ad} m area`
    : `<b>${esc(c.b)} ${esc(c.m)}</b>${c.approx?'≈ ':''}${c.w} × ${c.d} × ${c.h} mm (W × D × H)${c.online?' · free CC0 model':''}`;
  queueExport();
}
function previewLoop() { orbit.update(); R.render(pScene, pCam); }
R.setAnimationLoop(previewLoop);

/* ---------- thumbnails ---------- */
const TR = new T.WebGLRenderer({ antialias:true, alpha:true, preserveDrawingBuffer:true });
TR.setSize(320, 200); TR.outputColorSpace = T.SRGBColorSpace; TR.toneMapping = T.ACESFilmicToneMapping; TR.shadowMap.enabled = true;
const tScene = new T.Scene(); tScene.environment = new T.PMREMGenerator(TR).fromScene(new RoomEnvironment(), .04).texture; lights(tScene); tScene.add(shadowFloor());
const tCam = new T.PerspectiveCamera(35, 1.6, .01, 100), thumbs = {};
function thumb(i) {
  if (thumbs[i]) return thumbs[i];
  const g = buildModel(CAT[i]); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); tScene.add(g); frameObj(tCam, g);
  TR.render(tScene, tCam); tScene.remove(g); return thumbs[i] = TR.domElement.toDataURL('image/png');
}
const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const el = e.target; io.unobserve(el); setTimeout(() => { const img = new Image(); img.alt = ''; img.src = thumb(+el.dataset.i); el.replaceWith(img); }, 0); } }, { rootMargin:'200px' });

/* ---------- picker UI ---------- */
async function gridUI() {
  const q = ($('#q').value || '').toLowerCase().trim();
  $('#cats').innerHTML = [...CATS, 'Online library'].map(c => `<button data-cat="${esc(c)}" aria-pressed=${st.cat===c}>${esc(c)}</button>`).join('');
  $('#credit').innerHTML = st.cat === 'Online library' ? PH.CREDIT + '. A model downloads only when you pick it.' : '';
  if (st.cat === 'Online library') {
    $('#grid').innerHTML = '<p class=note>Loading the free online library…</p>';
    try { const r = (await PH.search(q)).slice(0, 80);
      $('#grid').innerHTML = r.map(a => `<button data-ph="${esc(a.id)}" data-name="${esc(a.name)}" aria-pressed=${st.ph===a.id}><img loading=lazy alt="" src="${a.thumb}"><span>${esc(a.name)}<br><small>Free · CC0</small></span></button>`).join('') || '<p class=note>No match in the online library.</p>'; }
    catch (e) { $('#grid').innerHTML = `<p class=note>The online library could not be reached (${esc(e.message)}).</p>`; }
    return;
  }
  const list = CAT.filter(c => (st.cat === 'All' || c.c === st.cat) && (!q || (c.n + ' ' + c.c).toLowerCase().includes(q)));
  $('#grid').innerHTML = list.length ? list.map(c => `<button data-ci=${c.i} aria-pressed=${c.i===st.ci}>${thumbs[c.i]?`<img alt="" src="${thumbs[c.i]}">`:`<span class=ph data-i=${c.i}></span>`}<span><b>${esc(c.b)}</b> ${esc(c.m)}<br><small>${c.approx?'≈ ':''}${c.w} × ${c.d} × ${c.h} mm</small></span></button>`).join('')
    : '<p class=note>No match. Try a brand name.</p>';
  $$('#grid .ph').forEach(el => io.observe(el));
}
function tileUI() {
  const t = st.tile;
  $('#mats').innerHTML = MATS.map(m => `<button data-mat=${m.id} aria-pressed=${t.mat===m.id}><span class=sw style="background:${m.c}"></span>${m.n}</button>`).join('');
  $('#sizes').innerHTML = SIZES.map(z => `<button data-size=${z.join('x')} aria-pressed=${t.size.join()===z.join()}>${z[0]}×${z[1]}</button>`).join('');
  $('#lays').innerHTML = [['straight','Straight'],['half','½ offset'],['third','⅓ offset']].map(([v,l]) => `<button data-lay=${v} aria-pressed=${t.layout===v}>${l}</button>`).join('');
  $('#gw').innerHTML = [1,2,3,5].map(v => `<button data-gw=${v} aria-pressed=${t.grout===v}>${v} mm</button>`).join('');
  $('#gc').innerHTML = GC.map(([c,n]) => `<button data-gc="${c}" aria-pressed=${t.gc===c}><span class=sw style="background:${c}"></span>${n}</button>`).join('');
  $('#rot').checked = t.rot;
  const area = st.aw * st.ad, n = Math.ceil(area / (t.size[0] * t.size[1] / 1e6) * 1.1);
  $('#est').innerHTML = `<b>${n} tiles</b> for ${area.toFixed(1)} m²<div class=note style="text-align:left">Includes 10% for cuts and breakage. A rough guide; we measure on site before quoting.</div>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || b.closest('#arui')) return;
  const d = b.dataset;
  if (d.tab) { st.tab = d.tab; $$('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b)); $$('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + d.tab)); refreshPreview(); return; }
  if (d.cat) { st.cat = d.cat; gridUI(); return; }
  if (d.ph) { $$('#grid button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#cap').innerHTML = '<b>Downloading 3D model…</b>';
    try { onlineObj = await PH.load(d.ph, d.name); st.ph = d.ph; refreshPreview(); $('#dl').hidden = false; } catch (err) { $('#cap').innerHTML = '<b>Could not download that model.</b>' + esc(err.message); } return; }
  if (d.ci) { st.ph = null; $('#dl').hidden = true; st.ci = +d.ci; $$('#grid button').forEach(x => x.setAttribute('aria-pressed', x === b)); refreshPreview(); if (innerWidth < 900) $('#stage').scrollIntoView({ behavior:'smooth' }); return; }
  const t = st.tile; let ch = 1;
  if (d.mat) { t.mat = d.mat; if (d.mat === 'oak' && t.size[0] >= 600 && t.size[1] >= 600) t.size = [200,1200]; }
  else if (d.size) t.size = d.size.split('x').map(Number);
  else if (d.lay) t.layout = d.lay; else if (d.gw) t.grout = +d.gw; else if (d.gc) t.gc = d.gc; else ch = 0;
  if (ch) { tileUI(); refreshPreview(); }
});
$('#q').addEventListener('input', gridUI);
$('#rot').addEventListener('change', e => { st.tile.rot = e.target.checked; tileUI(); refreshPreview(); });
for (const id of ['aw','ad']) $('#'+id).addEventListener('change', e => { st[id] = Math.max(.6, Math.min(10, +e.target.value || 3)); tileUI(); refreshPreview(); });

/* ---------- iPhone: Apple AR Quick Look with a USDZ made on the phone ---------- */
/* ---------- other phones without WebXR: model-viewer (GLB) ---------- */
const mv = $('#mv'), exporter = new GLTFExporter(), usdz = new USDZExporter(); let exT = 0, lastURL = null, ready = false, job = 0;
function queueExport() {
  if ($('#viewAR').hidden) return;
  ready = false; arBtn(false); clearTimeout(exT); const my = ++job;
  exT = setTimeout(async () => {
    try {
      const obj = currentObject(), wall = st.tab === 'prod' && WALL.has(curC().p);
      if (lastURL) { URL.revokeObjectURL(lastURL); lastURL = null; }
      if (isIOS) {
        obj.updateMatrixWorld(true); // the exporter reads matrixWorld; without this the mm-to-metre scale is lost and the piece is 1000x too big
        const data = await usdz.parse(obj, { quickLookCompatible:true, maxTextureSize:1024, ar:{ anchoring:{ type:'plane' }, planeAnchoring:{ alignment: wall ? 'vertical' : 'horizontal' } } });
        if (my !== job) return;
        lastURL = URL.createObjectURL(new Blob([data], { type:'model/vnd.usdz+zip' })); ready = true;
        // Quick Look opens from a real tap on <a rel="ar"> whose first child is an <img>; a blob URL also needs a .usdz file name
        const a = $('#viewAR'); a.href = lastURL + '#allowsContentScaling=0'; a.download = 'ifixify-' + (st.tab === 'prod' ? curC().m : 'tiles').replace(/\W+/g, '-') + '.usdz';
      } else {
        const glb = await exporter.parseAsync(obj, { binary:true }); if (my !== job) return;
        lastURL = URL.createObjectURL(new Blob([glb], { type:'model/gltf-binary' }));
        mv.setAttribute('ar-placement', wall ? 'wall' : 'floor'); mv.src = lastURL; return; // enabled on load
      }
    } catch (err) { console.error(err); $('#support').textContent = 'Could not prepare this item for AR.'; }
    if (ready) arBtn(true);
  }, 200);
}
function arBtn(on) { const a = $('#viewAR'); a.setAttribute('aria-disabled', !on); a.querySelector('span').textContent = on ? 'View in your room' : 'Preparing 3D…'; if (!on) a.removeAttribute('href'); }
mv.addEventListener('load', () => { ready = true; $('#viewAR').href = '#ar'; arBtn(true); });
mv.addEventListener('ar-status', e => { if (e.detail.status === 'failed') $('#support').textContent = 'AR could not start on this phone. Check that the camera is allowed for this site.'; });
$('#viewAR').addEventListener('click', e => {
  if (!ready || !lastURL) { e.preventDefault(); return; }
  if (!isIOS) { e.preventDefault(); mv.activateAR(); } // iPhone: the link itself opens AR Quick Look
});

/* ---------- live AR (WebXR, Android Chrome) ---------- */
const ar = { scene:null, ref:null, hit:null, reticle:null, last:null, floorY:null, objs:[], sel:null, box:null, armed:st.ci, mode:'prod', corners:[], markers:[], tiles:null, sun:null, shadow:null };
function arStatus(t) { $('#status').textContent = t; }
function arScene() {
  const s = new T.Scene(); s.environment = ENV; ar.sun = lights(s); ar.shadow = shadowFloor(30); ar.shadow.visible = false; s.add(ar.shadow);
  const r = new T.Group(); r.add(new T.Mesh(new T.RingGeometry(.09, .12, 40).rotateX(-Math.PI/2), new T.MeshBasicMaterial({ color:0xFFC72C })));
  r.add(new T.Mesh(new T.CircleGeometry(.025, 20).rotateX(-Math.PI/2), new T.MeshBasicMaterial({ color:0xffffff })));
  r.matrixAutoUpdate = false; r.visible = false; s.add(r); ar.reticle = r; return s;
}
function arLists() {
  $('#arlist').innerHTML = (st.ph && onlineObj ? `<button data-arci="ph" aria-pressed=${ar.armed==='ph'}>${esc(onlineObj.userData.c.n)}</button>` : '') + CAT.map(c => `<button data-arci=${c.i} aria-pressed=${c.i===ar.armed}>${esc(c.b)} ${esc(c.m)}</button>`).join('');
  $('#artiles').innerHTML = MATS.map(m => `<button data-armat=${m.id} aria-pressed=${st.tile.mat===m.id}><span class=sw style="background:${m.c}"></span> ${m.n}</button>`).join('');
  $('#arsizes').innerHTML = SIZES.map(z => `<button data-arsize=${z.join('x')} aria-pressed=${st.tile.size.join()===z.join()}>${z[0]}×${z[1]}</button>`).join('');
  const sel = $(`#arlist [data-arci="${ar.armed}"]`); if (sel) sel.scrollIntoView({ inline:'center', block:'nearest' });
}
function hitInfo() {
  if (!ar.last) return null;
  const m = new T.Matrix4().fromArray(ar.last), p = new T.Vector3().setFromMatrixPosition(m);
  const n = new T.Vector3(0, 1, 0).applyMatrix4(new T.Matrix4().extractRotation(m)).normalize();
  return { p, n, wall: Math.abs(n.y) < .5 };
}
function camPos() { return new T.Vector3().setFromMatrixPosition(R.xr.getCamera().matrixWorld); }
function placeAt(g, h) {
  const c = g.userData.c;
  if (h.wall) {
    const nh = new T.Vector3(h.n.x, 0, h.n.z).normalize(); g.rotation.set(0, Math.atan2(nh.x, nh.z), 0); g.position.copy(h.p);
    if (WALL.has(c.p)) g.position.y = h.p.y - c.h / 2000;
    else { g.position.y = ar.floorY ?? h.p.y - 1; g.position.addScaledVector(nh, c.d / 2000); }
  } else {
    if (ar.floorY === null || h.p.y < ar.floorY - .05) setFloor(h.p.y);
    const cp = camPos(); g.position.copy(h.p); g.rotation.set(0, Math.atan2(cp.x - h.p.x, cp.z - h.p.z), 0);
    if (c.el > 0) g.position.y = h.p.y + c.el / 1000;
  }
  ar.sun.position.set(g.position.x + 1.6, (ar.floorY ?? g.position.y) + 3.2, g.position.z + 2.2); ar.sun.target.position.copy(g.position);
}
function setFloor(y) { ar.floorY = y; ar.shadow.position.y = y + .001; ar.shadow.visible = true; }
function select(g) {
  ar.sel = g; if (ar.box) { ar.scene.remove(ar.box); ar.box = null; }
  if (g) { ar.box = new T.BoxHelper(g, 0xFFC72C); ar.scene.add(ar.box); }
  for (const id of ['move','turnL','turnR','del']) $('#'+id).disabled = !g;
  if (g) arStatus(g.userData.c.n + ' selected. Point where you want it and tap Move here.');
}
function tileArea() {
  if (ar.tiles) ar.scene.remove(ar.tiles); ar.tiles = null;
  const P = ar.corners; if (P.length < 3) return;
  const y = ar.floorY + .003, pts = P.length === 3 ? [P[0], P[1], P[2], P[0].clone().add(P[2]).sub(P[1])] : P;
  const u = new T.Vector3(pts[1].x - pts[0].x, 0, pts[1].z - pts[0].z).normalize(), v = new T.Vector3(-u.z, 0, u.x);
  const { mat, uw, uh } = tileMaterial(st.tile); mat.side = T.DoubleSide;
  const pos = [], uv = [];
  for (const p of pts) { const r = new T.Vector3(p.x - pts[0].x, 0, p.z - pts[0].z); pos.push(p.x, y, p.z); uv.push(r.dot(u) * 1000 / uw, r.dot(v) * 1000 / uh); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex([0,1,2,0,2,3]); geo.computeVertexNormals();
  ar.tiles = new T.Mesh(geo, mat); ar.tiles.receiveShadow = true; ar.tiles.renderOrder = -1; ar.scene.add(ar.tiles);
  let A = 0; for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i+1)%4]; A += a.x * b.z - b.x * a.z; } A = Math.abs(A) / 2;
  const n = Math.ceil(A / (st.tile.size[0] * st.tile.size[1] / 1e6) * 1.1);
  arStatus(`${A.toFixed(1)} m² · about ${n} tiles of ${st.tile.size[0]}×${st.tile.size[1]} (incl. 10%). Change finish or size below.`);
}
async function startAR() {
  let s;
  try { s = await navigator.xr.requestSession('immersive-ar', { requiredFeatures:['hit-test'], optionalFeatures:['dom-overlay'], domOverlay:{ root:$('#arui') } }); }
  catch (err) { alert('Live AR could not start: ' + err.message); return; }
  ar.scene = arScene(); ar.floorY = null; ar.objs = []; ar.corners = []; ar.markers = []; ar.tiles = null; ar.sel = null; ar.armed = st.ph && onlineObj ? 'ph' : st.ci;
  R.setAnimationLoop(null); R.xr.setReferenceSpaceType('local'); await R.xr.setSession(s);
  ar.ref = R.xr.getReferenceSpace(); const view = await s.requestReferenceSpace('viewer'); ar.hit = await s.requestHitTestSource({ space:view });
  $('#arui').hidden = false; arLists(); arMode(st.tab === 'tile' ? 'tile' : 'prod'); select(null); arStatus('Move your phone slowly to find the floor');
  s.addEventListener('select', e => {
    const pose = e.frame.getPose(e.inputSource.targetRaySpace, ar.ref); if (!pose) return;
    const m = new T.Matrix4().fromArray(pose.transform.matrix), o = new T.Vector3().setFromMatrixPosition(m), d = new T.Vector3(0, 0, -1).transformDirection(m);
    const hit = new T.Raycaster(o, d).intersectObjects(ar.objs, true)[0];
    if (hit) { let g = hit.object; while (g.parent && !ar.objs.includes(g)) g = g.parent; select(g); } else select(null);
  });
  s.addEventListener('end', () => {
    $('#arui').hidden = true; ar.hit = null; R.setAnimationLoop(previewLoop); sizeView();
  });
  R.setAnimationLoop((t, frame) => {
    if (frame && ar.hit) {
      const hs = frame.getHitTestResults(ar.hit);
      if (hs.length) {
        const pose = hs[0].getPose(ar.ref); ar.last = pose.transform.matrix; ar.reticle.visible = true; ar.reticle.matrix.fromArray(ar.last);
        if (!ar.sel && !ar.objs.length && ar.mode === 'prod') arStatus('Floor found. Pick a product below and tap Place here.');
        else if (!ar.sel && ar.mode === 'tile' && ar.corners.length < 3) arStatus('Aim at each corner of the floor area and tap Add corner.');
      } else { ar.reticle.visible = false; ar.last = null; }
    }
    if (ar.box) ar.box.update();
    R.render(ar.scene, pCam);
  });
}
function arMode(m) {
  ar.mode = m; $$('#armode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  $('#arprod').hidden = m !== 'prod'; $('#artile').hidden = m !== 'tile';
}
$('#arui').addEventListener('beforexrselect', e => { if (e.target.closest('.arbottom,.artop')) e.preventDefault(); });
$('#arui').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.m) arMode(d.m);
  else if (d.arci) { ar.armed = d.arci === 'ph' ? 'ph' : +d.arci; $$('#arlist button').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  else if (d.armat || d.arsize) { if (d.armat) st.tile.mat = d.armat; if (d.arsize) st.tile.size = d.arsize.split('x').map(Number); arLists(); tileArea(); tileUI(); }
  else if (b.id === 'exitAR') R.xr.getSession()?.end();
  else if (b.id === 'place') { const h = hitInfo(); if (!h) { arStatus('No surface yet. Move your phone slowly over the floor.'); return; }
    const g = ar.armed === 'ph' ? onlineObj.clone(true) : buildModel(CAT[ar.armed]); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); placeAt(g, h); ar.scene.add(g); ar.objs.push(g); select(g); }
  else if (b.id === 'move' && ar.sel) { const h = hitInfo(); if (h) { const r = ar.sel.rotation.y; placeAt(ar.sel, h); if (!h.wall) ar.sel.rotation.y = r; } }
  else if (b.id === 'turnL' && ar.sel) ar.sel.rotation.y += Math.PI / 12;
  else if (b.id === 'turnR' && ar.sel) ar.sel.rotation.y -= Math.PI / 12;
  else if (b.id === 'del' && ar.sel) { ar.scene.remove(ar.sel); ar.objs = ar.objs.filter(o => o !== ar.sel); select(null); }
  else if (b.id === 'corner') { const h = hitInfo(); if (!h || h.wall) { arStatus('Aim the ring at the floor first.'); return; }
    if (ar.corners.length >= 4) return; if (ar.floorY === null || h.p.y < ar.floorY - .05) setFloor(h.p.y);
    ar.corners.push(h.p.clone()); const mk = new T.Mesh(new T.CircleGeometry(.04, 20).rotateX(-Math.PI/2), new T.MeshBasicMaterial({ color:0xFFC72C })); mk.position.copy(h.p); mk.position.y += .004; ar.scene.add(mk); ar.markers.push(mk);
    b.textContent = `Add corner (${ar.corners.length}/4)`; b.disabled = ar.corners.length >= 4; tileArea(); }
  else if (b.id === 'clearT') { for (const m of ar.markers) ar.scene.remove(m); ar.markers = []; ar.corners = []; tileArea(); $('#corner').textContent = 'Add corner (0/4)'; $('#corner').disabled = false; }
});
$('#startAR').addEventListener('click', startAR);

/* ---------- support check ---------- */
(async () => {
  let xr = false; try { xr = !!navigator.xr && await navigator.xr.isSessionSupported('immersive-ar'); } catch {}
  const sup = $('#support');
  if (xr) { $('#startAR').hidden = false; sup.textContent = 'Live AR is ready. Tap Start, point at the floor and place products or tiles.'; }
  else if (isIOS) { $('#viewAR').hidden = false; sup.textContent = 'Opens your iPhone camera with the item at its real size. Drag to move it, twist with two fingers to turn it.'; }
  else { sup.textContent = 'Open this page on your phone to see items in your room. On a computer you can still turn the 3D view.'; }
  refreshPreview();
})();
{ const u = new URLSearchParams(location.search); if (u.get('q')) $('#q').value = u.get('q');
  const it = u.get('item'); if (it) { const c = CAT.find(c => c.m === it); if (c) st.ci = c.i; }
  const mt = u.get('mat'); if (mt && MATS.some(m => m.id === mt)) st.tile.mat = mt;
  if (u.get('tab') === 'tile') document.querySelector('[data-tab=tile]')?.click(); }
gridUI(); tileUI(); sizeView(); refreshPreview();

$('#dl').addEventListener('click', async () => { if (!onlineObj) return; const data = await exporter.parseAsync(onlineObj.clone(true), { binary:true });
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type:'model/gltf-binary' })); a.download = (st.ph || 'model') + '.glb'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); });
