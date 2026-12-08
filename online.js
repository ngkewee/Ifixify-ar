// Online 3D library: free CC0 models from Poly Haven (https://polyhaven.com), loaded only when picked.
// Poly Haven asks apps using its API to credit "Powered by Poly Haven". Models are CC0 (no attribution needed).
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const API = 'https://api.polyhaven.com';
const KEEP = /furniture|seating|chair|sofa|table|desk|shelf|shelv|cabinet|storage|bed|lamp|light|decor|vase|plant|appliance|electronic|kitchen|bathroom|rug|clock|frame|mirror|stool|bench|book|pot|lantern|tv|speaker/i;
let listP = null;
const thumb = id => `https://cdn.polyhaven.com/asset_img/thumbs/${encodeURIComponent(id)}.png?width=256&height=256`;

// Returns [{id, name, tags, cats, thumb}] for furniture and home items.
export function list() {
  if (!listP) listP = fetch(API + '/assets?type=models').then(r => { if (!r.ok) throw new Error('Library unavailable (' + r.status + ')'); return r.json(); })
    .then(d => Object.entries(d).map(([id, a]) => ({ id, name: String(a.name || id), tags: (a.tags || []).map(String), cats: (a.categories || []).map(String), thumb: thumb(id) }))
      .filter(a => KEEP.test(a.cats.join(' ') + ' ' + a.tags.join(' ') + ' ' + a.name))
      .sort((a, b) => a.name.localeCompare(b.name)))
    .catch(e => { listP = null; throw e; });
  return listP;
}
export async function search(q) {
  const all = await list(); q = (q || '').toLowerCase().trim(); if (!q) return all;
  return all.filter(a => (a.name + ' ' + a.tags.join(' ') + ' ' + a.cats.join(' ')).toLowerCase().includes(q));
}

const cache = {}; const loader = new GLTFLoader();
// Loads a model (1k textures) and returns a group in metres, origin bottom-centre, with userData.c like catalogue items.
export function load(id, name) {
  if (!cache[id]) cache[id] = (async () => {
    const r = await fetch(API + '/files/' + encodeURIComponent(id)); if (!r.ok) throw new Error('Could not get model files');
    const f = await r.json(), g = f.gltf || {}, res = g['1k'] || g['2k'] || Object.values(g)[0];
    if (!res || !res.gltf) throw new Error('No web 3D file for this model');
    const gl = await loader.loadAsync(res.gltf.url), scene = gl.scene;
    scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
    const box = new T.Box3().setFromObject(scene), c = box.getCenter(new T.Vector3()), s = box.getSize(new T.Vector3());
    scene.position.set(-c.x, -box.min.y, -c.z);
    return { scene, size: s };
  })().catch(e => { delete cache[id]; throw e; });
  return cache[id].then(({ scene, size }) => {
    const g = new T.Group(); g.add(scene.clone(true));
    g.userData.c = { n: name || id, b: 'Poly Haven', m: name || id, p: 'online', id, w: Math.round(size.x * 1000), h: Math.round(size.y * 1000), d: Math.round(size.z * 1000), el: 0, online: 1 };
    return g;
  });
}
export const pageURL = id => 'https://polyhaven.com/a/' + encodeURIComponent(id);
export const CREDIT = '<a href="https://polyhaven.com" target="_blank" rel="noopener">Powered by Poly Haven</a> · free CC0 models';
