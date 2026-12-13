// Home hero: a lit corner of a room, rendered live, its floor tile changing on cue.
// One WebGL context; runs only while on screen; a still poster stands in without WebGL or under reduced motion.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CAT, MATS, buildModel, tileMaterial } from './models.js';

const box = document.getElementById('hero3d'), cv = box && box.querySelector('canvas');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let R; try { R = cv && new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { R = null; }
if (R) {
  R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .9;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), dark = new T.Color('#0c0b0a'); scene.background = dark; scene.fog = new T.Fog(dark, 7, 15);
  scene.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .35;
  const cam = new T.PerspectiveCamera(32, 1, .1, 50);

  // floor: real tiles at true size, glossy enough to catch the light
  const floor = new T.Mesh(new T.PlaneGeometry(14, 14), new T.MeshPhysicalMaterial()); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  function setTile(id) {
    const t = tileMaterial({ mat:id, size: id === 'oak' ? [200, 1200] : [600, 1200], grout:2, gc: id === 'slate' ? '#2a2b2e' : '#d9d4cc', layout: id === 'oak' ? 'third' : 'straight' });
    const g = new T.PlaneGeometry(14, 14), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 14000 / t.uw, uv.getY(i) * 14000 / t.uh);
    floor.geometry.dispose(); floor.geometry = g; floor.material.map?.dispose(); floor.material.dispose(); floor.material = t.mat;
  }
  // two walls meeting in a corner, limewashed, with a wash of warm light
  const wm = new T.MeshStandardMaterial({ color:'#8f877d', roughness:.95 });
  const w1 = new T.Mesh(new T.BoxGeometry(9, 3.2, .12), wm); w1.position.set(0, 1.6, -2.6); w1.receiveShadow = true;
  const w2 = new T.Mesh(new T.BoxGeometry(.12, 3.2, 7), wm); w2.position.set(-3.4, 1.6, .8); w2.receiveShadow = true; scene.add(w1, w2);
  // furniture from the catalogue, at real size
  const put = (m, x, z, r = 0) => { const c = CAT.find(c => c.m === m); if (!c) return; const g = buildModel(c); g.position.set(x, 0, z); g.rotation.y = r; g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); scene.add(g); };
  put('Dawson 3 seater', -.4, -1.95); put('LISABO dining table 140', 2.6, -.2, Math.PI / 2); put('STRANDMON wing chair', -2.5, .2, Math.PI / 2.6); put('LACK coffee table', -.4, -.6);
  // light: a warm key from the window side, a cool fill, a rim from behind
  const key = new T.SpotLight(0xffd7a8, 90, 14, .5, .7, 1.4); key.position.set(3.5, 5.2, 3); key.target.position.set(-.6, 0, -1.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.radius = 6;
  const fill = new T.HemisphereLight(0x9fb3c8, 0x1a1512, .35), rim = new T.PointLight(0xffb070, 8, 6, 1.6); rim.position.set(-2.8, 2.6, -2.2);
  scene.add(key, key.target, fill, rim);
  const dimEnv = () => scene.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if ('envMapIntensity' in m) m.envMapIntensity = o === floor ? .5 : .22; });

  let tile = 0, W = 0, H = 0, on = false, t0 = performance.now(), px = 0, py = 0;
  const chips = [...document.querySelectorAll('[data-hero-tile]')];
  function pick(i) { tile = i; setTile(chips[i]?.dataset.heroTile || MATS[0].id); chips.forEach((c, j) => c.setAttribute('aria-pressed', j === i)); dimEnv(); box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap'); if (still) draw(0); }
  chips.forEach((c, i) => c.addEventListener('click', () => pick(i)));
  pick(0); dimEnv();
  function size() { const r = box.getBoundingClientRect(); if (r.width === W && r.height === H) return; W = r.width; H = r.height; R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  function draw(t) {
    size(); const s = t / 1000, a = still ? .35 : .35 + Math.sin(s * .12) * .16 + px * .05, d = W < 700 ? 8.6 : 7.2;
    cam.position.set(Math.sin(a) * d, 2.1 + (still ? 0 : Math.sin(s * .2) * .12) - py * .2, Math.cos(a) * d); cam.lookAt(-.3, .55, -.9);
    R.render(scene, cam);
  }
  const loop = t => { if (!on) return; draw(t - t0); requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting && !still && !document.hidden; if (on && !was) requestAnimationFrame(loop); }).observe(box);
  addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive:true });
  addEventListener('resize', () => still && draw(0));
  draw(0); box.classList.add('live');
  // cycle the floor every few seconds until someone picks one; stops for good on the first pick
  let auto = still ? 0 : setInterval(() => pick((tile + 1) % chips.length), 4200);
  chips.forEach(c => c.addEventListener('click', () => { clearInterval(auto); auto = 0; }, { once:true }));
}
