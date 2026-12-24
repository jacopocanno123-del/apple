// L'hamburger 3D: ogni ingrediente è un pezzo costruito qui. In apertura c'è il modello ricavato dalla foto vera (public/3d/hamburger.json).
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ---------- attrezzi ---------- */
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), R = (a, b) => a + rnd() * (b - a);
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const sm = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = sm(x - i), v = sm(y - j), w = sm(z - k), h = (a, b, c) => hash(i + a, j + b, k + c);
  return mix(mix(mix(h(0, 0, 0), h(1, 0, 0), u), mix(h(0, 1, 0), h(1, 1, 0), u), v), mix(mix(h(0, 0, 1), h(1, 0, 1), u), mix(h(0, 1, 1), h(1, 1, 1), u), v), w) * 2 - 1;
}
const fbm = (x, y, z) => noise(x, y, z) * 0.55 + noise(x * 2.1, y * 2.1, z * 2.1) * 0.28 + noise(x * 4.3, y * 4.3, z * 4.3) * 0.17;
const col = (h) => new THREE.Color(h), tmp = new THREE.Color();
const bare = (g) => { g.deleteAttribute('uv'); g.deleteAttribute('normal'); return mergeVertices(g, 1e-4); };
// Sposta e colora ogni vertice: f(p, c) lavora su posizione e colore.
function shape(g, f) {
  g = bare(g); const P = g.attributes.position, C = new Float32Array(P.count * 3), p = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); f(p, tmp.setRGB(1, 1, 1)); P.setXYZ(i, p.x, p.y, p.z); C.set([tmp.r, tmp.g, tmp.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
const lathe = (pts, seg = 104) => new THREE.LatheGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))).getPoints(Math.max(...pts.map(([x]) => x)) < 0.7 ? 14 : 34).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)).reverse(), seg) /* profili scritti dall'alto in basso: girati, le normali guardano fuori */;
const mat = (rough = 0.6, o = {}) => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: rough, ...o });
const mesh = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; return x; };
const group = (...m) => { const g = new THREE.Group(); g.add(...m); return g; };
const spread = (n, r, f) => group(...Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + R(0, 0.4), m = f(i); m.position.set(Math.cos(a) * r, i * 0.012, Math.sin(a) * r); m.rotation.set(R(-0.06, 0.06), R(0, 6), R(-0.06, 0.06)); return m; }));

/* ---------- pane, carne, salse ---------- */
// Semi di sesamo appoggiati su una superficie: at(u, th) dà punto e normale.
function sesame(n, at) {
  const gs = []; for (let i = 0; i < n; i++) { const [p, nn] = at((i + 0.5) / n, i * 2.39996 + R(-0.25, 0.25)), g = new THREE.SphereGeometry(0.04, 6, 4); g.scale(0.62, 0.42, 1.05); g.rotateY(R(0, 6)); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), nn.normalize())); g.translate(p.x, p.y, p.z); gs.push(g); }
  const k0 = col('#f6dfa8'), k1 = col('#e2b468'); return mesh(shape(mergeGeometries(gs), (p, k) => k.copy(k0).lerp(k1, cl(noise(p.x * 9, p.y * 9, p.z * 9) * 1.4))), mat(0.5));
}
function bunTop(tint = ['#8a4c12', '#cc8430', '#f0c98c'], stick = true) {
  const [a, b, c] = tint.map(col), dome = shape(lathe([[0, 0.92], [0.45, 0.88], [0.9, 0.71], [1.23, 0.4], [1.31, 0.14], [1.24, 0.01], [0.9, 0], [0, 0]]), (p, k) => {
    const d = fbm(p.x * 1.3, p.y * 1.3, p.z * 1.3), up = cl(p.y / 0.92), g = noise(p.x * 11, p.y * 11, p.z * 11); p.multiplyScalar(1 + d * 0.028 + g * 0.0035);
    k.copy(c).lerp(b, sm(cl((p.y - 0.01) / 0.1))).lerp(a, sm(cl((up - 0.12) / 0.6)) * (0.66 + d * 0.45 + g * 0.1));
  });
  const semi = sesame(270, (u, th) => { const q = Math.sqrt(u) * 1.24, y = 0.925 * Math.pow(Math.max(0, 1 - Math.pow(q / 1.33, 2.5)), 0.62); return [new THREE.Vector3(Math.cos(th) * q, y, Math.sin(th) * q), new THREE.Vector3(Math.cos(th) * q * 0.9, 1.25 - q * 0.75, Math.sin(th) * q * 0.9)]; });
  const g = group(mesh(dome, mat(0.5, { clearcoat: 0.22, clearcoatRoughness: 0.5 })), semi);
  if (stick) { const s = shape(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 10), (p, k) => k.set('#e9d3a4')); s.translate(0.05, 1.12, 0.05); s.rotateZ(-0.05); g.add(mesh(s, mat(0.6))); }
  return g;
}
function bunBottom(tint = ['#a85a1a', '#f0c98a']) {
  const g = shape(lathe([[0, 0.5], [0.95, 0.5], [1.22, 0.48], [1.32, 0.36], [1.24, 0.14], [1.02, 0.01], [0, 0]]), (p, k) => {
    const d = fbm(p.x * 1.6, p.y * 2, p.z * 1.6); p.multiplyScalar(1 + d * 0.02); if (p.y > 0.46) p.y += fbm(p.x * 7, 1, p.z * 7) * 0.025; k.set(tint[1]).lerp(col(tint[0]), sm(cl((0.485 - p.y) / 0.1)) * (0.82 + d * 0.4));
  });
  return group(mesh(g, mat(0.45, { clearcoat: 0.3, clearcoatRoughness: 0.45 })), sesame(120, (u, th) => { const y = 0.05 + u * 0.36, q = 1.08 + 0.24 * Math.sin(cl(y / 0.4) * 1.45); return [new THREE.Vector3(Math.cos(th) * q, y, Math.sin(th) * q), new THREE.Vector3(Math.cos(th), (y - 0.36) * 1.6, Math.sin(th))]; }));
}
const rough = (r, h, amp, f, [c1, c2, c3], m) => mesh(shape(lathe([[0, h], [r * 0.7, h], [r * 0.95, h * 0.86], [r, h * 0.5], [r * 0.95, h * 0.12], [r * 0.7, 0], [0, 0]], r < 0.7 ? 36 : 132), (p, k) => {
  const d = fbm(p.x * f, p.y * f, p.z * f), e = fbm(p.x * 1.1 + 9, p.y, p.z * 1.1); p.multiplyScalar(1 + d * amp * 0.5 + e * 0.035); p.y += d * amp * 0.55; k.set(c1).lerp(col(c2), cl(0.5 + d * 1.2)).lerp(col(c3), cl(d * 1.7 - 0.5));
}), m);
const patty = (h = 0.42) => rough(1.19, h, 0.15, 6.5, ['#2b130a', '#6b3419', '#a05c30'], mat(0.44, { clearcoat: 0.4, clearcoatRoughness: 0.4 }));
const breaded = (r = 1.18, h = 0.42, c = ['#8a4310', '#d98a2b', '#f6c667']) => rough(r, h, 0.27, 8.5, c, mat(0.6, { clearcoat: 0.12 }));
// Salsa: una macchia che cola dal bordo.
const sauce = (c, r = 1.18, drip = 0.3) => mesh(shape(lathe([[0, 0.07], [r * 0.8, 0.07], [r * 0.97, 0.05], [r, 0], [r * 0.9, -0.02], [0, 0]], 120), (p, k) => {
  const a = Math.atan2(p.z, p.x), q = Math.hypot(p.x, p.z), w = 1 + 0.07 * Math.sin(a * 5 + 1) + 0.045 * Math.sin(a * 11); p.x *= w; p.z *= w; const e = sm(cl((q - r * 0.86) / (r * 0.14)));
  p.y -= e * drip * cl(Math.sin(a * 5 + 1) * 0.7 + Math.sin(a * 9 + 2) * 0.5, 0.05, 1); p.y += fbm(p.x * 2, 0, p.z * 2) * 0.03; k.set(c).multiplyScalar(0.93 + 0.14 * noise(p.x * 3, 2, p.z * 3));
}), mat(0.2, { clearcoat: 0.85, clearcoatRoughness: 0.16 }));

/* ---------- formaggi ---------- */
const cheese = (c, side = 2.46, turn = 0.4) => { const g = shape(new THREE.BoxGeometry(side, 0.065, side, 44, 1, 44), (p, k) => {
  const q = Math.hypot(p.x, p.z), o = Math.max(0, q - 1.2); p.y -= Math.min(0.6, o * o * 1.5 + o * 1.05) - fbm(p.x * 1.4, 0, p.z * 1.4) * 0.025 - 0.05; const s = 1 - o * 0.26; p.x *= s; p.z *= s; k.set(c).multiplyScalar(1 - o * 0.12);
}); g.rotateY(turn); return mesh(g, mat(0.33, { clearcoat: 0.4, clearcoatRoughness: 0.35, side: THREE.DoubleSide })); };
const blue = () => { const m = sauce('#f6eed4', 1.17, 0.34); const P = m.geometry.attributes.position, C = m.geometry.attributes.color; for (let i = 0; i < P.count; i++) { const v = noise(P.getX(i) * 5, 3, P.getZ(i) * 5); if (v > 0.32) { tmp.set('#5f7f86'); const t = cl((v - 0.32) * 4); C.setXYZ(i, mix(C.getX(i), tmp.r, t), mix(C.getY(i), tmp.g, t), mix(C.getZ(i), tmp.b, t)); } } return m; };
const mozzarella = () => spread(4, 0.56, () => rough(0.58, 0.22, 0.09, 2.6, ['#fffdf5', '#f7f0de', '#ffffff'], mat(0.25, { clearcoat: 0.6, clearcoatRoughness: 0.25 })));

/* ---------- verdure ---------- */
// Foglia riccia: piatta al centro, il bordo si arriccia e ricade sul panino.
const leaf = (c1, c2, r = 1.46, amp = 0.1, k0 = 7) => mesh(shape(new THREE.RingGeometry(0.02, r, 260, 16).rotateX(-Math.PI / 2), (p, k) => {
  const a = Math.atan2(p.z, p.x), q = Math.hypot(p.x, p.z) / r, e = sm(cl((q - 0.62) / 0.38)), n = noise(Math.cos(a) * 3 + k0, Math.sin(a) * 3, 1), f = Math.sin(a * (k0 * 4 + 1) + n * 5), f2 = Math.sin(a * (k0 * 2 + 1) + n * 3 + q * 4);
  const s = 1 + e * (0.07 * n + 0.045 * Math.cos(a * (k0 * 4 + 1) + n * 5)); p.x *= s; p.z *= s; p.y = 0.05 + 0.02 * noise(p.x * 3, 2, p.z * 3) + e * (amp * f2 + amp * 0.75 * f * e) - e * e * 0.16;
  k.set(c1).lerp(col(c2), sm(cl((q - 0.45) / 0.5))).multiplyScalar(0.86 + 0.16 * f * e + 0.22 * noise(p.x * 5, 3, p.z * 5) + 0.1 * Math.pow(Math.abs(Math.sin(a * k0 * 2)), 12));
}), mat(0.5, { side: THREE.DoubleSide, clearcoat: 0.22, clearcoatRoughness: 0.45 }));
const salad = () => { const a = leaf('#d8e58e', '#4f9125', 1.5, 0.1, 7), b = leaf('#c5dc74', '#37761d', 1.42, 0.11, 9), c = leaf('#e3c3b8', '#7a2140', 1.38, 0.09, 6); b.position.y = 0.07; b.rotation.y = 1; c.position.y = 0.035; c.rotation.y = 2; return group(a, b, c); };
const slice = (r, h, f, m) => mesh(shape(lathe([[0, h], [r * 0.5, h], [r * 0.92, h], [r, h * 0.7], [r, h * 0.3], [r * 0.92, 0], [0, 0]], 48), f), m);
const tomato = () => spread(4, 0.6, () => slice(0.62, 0.12, (p, k) => { const q = Math.hypot(p.x, p.z) / 0.62, a = Math.atan2(p.z, p.x), cell = Math.abs(Math.sin(a * 3)); k.set('#c81f12'); if (q < 0.93) k.set('#e8543a').lerp(col('#f3a05c'), q > 0.28 && q < 0.8 && cell > 0.35 ? 0.55 : 0); if (q < 0.93 && q > 0.28 && q < 0.8 && cell > 0.35) p.y -= p.y > 0.06 ? 0.018 : 0; }, mat(0.18, { clearcoat: 0.8, clearcoatRoughness: 0.12 })));
const drops = (c1, c2) => spread(9, 0.82, () => rough(0.27, 0.2, 0.1, 4, [c1, c2, c2], mat(0.22, { clearcoat: 0.7 })));
const pickle = () => spread(6, 0.72, () => slice(0.37, 0.08, (p, k) => { const q = Math.hypot(p.x, p.z) / 0.37, a = Math.atan2(p.z, p.x); const s = 1 + 0.03 * Math.sin(a * 16) * (q > 0.8); p.x *= s; p.z *= s; k.set(q > 0.88 ? '#3d6b1c' : '#b9c95a').lerp(col('#dfe39a'), q < 0.6 ? 0.6 : 0); }, mat(0.2, { clearcoat: 0.8 })));
// Mucchio di filetti: cipolla, sfilacciato, friarielli, insalata coleslaw.
function heap(n, cols, { len = 0.8, thick = 0.05, flat = 1, h = 0.24, r = 1.08, bend = 0.35, m = mat(0.3, { clearcoat: 0.6, clearcoatRoughness: 0.25 }) } = {}) {
  const gs = []; for (let i = 0; i < n; i++) {
    const a = R(0, 6.28), q = Math.sqrt(rnd()) * r, d = R(0, 6.28), L = R(0.6, 1.15) * len, c = new THREE.Vector3(Math.cos(a) * q, R(0.02, h) * (1.1 - (q / r) * 0.45), Math.sin(a) * q);
    const pts = [-1, -0.35, 0.35, 1].map((t) => { const v = new THREE.Vector3(c.x + Math.cos(d + t * bend) * t * L * 0.5, c.y + R(-0.05, 0.05), c.z + Math.sin(d + t * bend) * t * L * 0.5), z = Math.hypot(v.x, v.z); if (z > 1.32) { v.x *= 1.32 / z; v.z *= 1.32 / z; v.y -= (z - 1.32) * 0.5; } return v; });
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 9, thick * R(0.7, 1.2), 5); if (flat !== 1) { g.translate(0, -c.y, 0); g.scale(1, flat, 1); g.translate(0, c.y, 0); }
    const k = col(cols[(rnd() * cols.length) | 0]); gs.push(shape(g, (p, t) => t.copy(k).multiplyScalar(0.85 + 0.3 * noise(p.x * 6, p.y * 6, p.z * 6)))); }
  return mesh(mergeGeometries(gs), m);
}
const caramel = () => heap(58, ['#8a3f12', '#b4611d', '#6d2c0d', '#c98331'], { thick: 0.05, len: 0.95, bend: 0.9, h: 0.2 });
const rings = (c1, c2) => spread(5, 0.62, () => { const g = new THREE.TorusGeometry(R(0.3, 0.46), 0.045, 10, 48); g.rotateX(Math.PI / 2); g.scale(1, 1.5, 1); return mesh(shape(g, (p, k) => k.set(c1).lerp(col(c2), cl(p.y * 9))), mat(0.25, { clearcoat: 0.7 })); });
const fried = () => spread(4, 0.6, () => { const g = new THREE.TorusGeometry(0.44, 0.13, 12, 44); g.rotateX(Math.PI / 2); g.translate(0, 0.12, 0); return mesh(shape(g, (p, k) => { const d = fbm(p.x * 8, p.y * 8, p.z * 8); p.multiplyScalar(1 + d * 0.13); k.set('#b8641a').lerp(col('#f0b850'), cl(0.5 + d * 1.5)); }), mat(0.62)); });
const greens = () => { const l = leaf('#5a8a26', '#28561a', 1.36, 0.09, 7); return group(l, heap(46, ['#2c5a17', '#3f7a1f', '#5d8f2c', '#1d4212'], { thick: 0.055, len: 0.75, flat: 0.7, h: 0.22 })); };
const avocado = () => spread(7, 0.6, () => { const g = new THREE.TorusGeometry(0.42, 0.13, 12, 32, 2.3); g.rotateX(Math.PI / 2); g.scale(1, 0.55, 1); g.translate(0, 0.08, -0.2); return mesh(shape(g, (p, k) => { const q = Math.hypot(p.x, p.z + 0.2); k.set('#e9e58d').lerp(col('#7fa336'), sm(cl((q - 0.44) / 0.1))); }), mat(0.4)); });
const mushrooms = () => spread(9, 0.72, () => { const g = lathe([[0, 0.2], [0.18, 0.18], [0.3, 0.08], [0.28, 0], [0.1, 0.02], [0, 0.02]], 40); return mesh(shape(g, (p, k) => { p.x *= 1 + 0.1 * noise(p.x * 5, 1, p.z * 5); k.set('#e6cfa4').lerp(col('#8a5a2e'), cl(p.y * 5.5)); }), mat(0.4, { clearcoat: 0.3 })); });
const peppers = () => heap(24, ['#c9200f', '#e23a16', '#a91408'], { thick: 0.085, len: 1, flat: 0.55, bend: 0.7, h: 0.16 });
const potatoes = () => spread(12, 0.74, () => rough(R(0.2, 0.27), 0.2, 0.14, 5, ['#c98a2a', '#f0c35a', '#a8641a'], mat(0.5, { clearcoat: 0.2 })));

/* ---------- pancetta e uovo ---------- */
const bacon = () => group(...[-0.72, -0.24, 0.24, 0.72].map((z, i) => { const L = 2.75 - Math.abs(z) * 0.65, f = R(0, 6), m = mesh(shape(new THREE.BoxGeometry(L, 0.04, 0.46, 70, 1, 12), (p, k) => {
  const w = p.z, over = Math.max(0, Math.abs(p.x) - 1.12); p.y += 0.055 * Math.sin(p.x * 6.5 + f) * (1 + 0.4 * w) - over * 0.6; p.z += 0.035 * Math.sin(p.x * 4 + f); const s = Math.sin(w * 20 + noise(p.x * 1.7, i, w * 2) * 2.2);
  k.set('#8e2415').lerp(col('#f0c7a0'), sm(cl(s * 1.4 - 0.15))).lerp(col('#4d1209'), cl(noise(p.x * 3, w * 6, i) * 0.6));
}), mat(0.28, { clearcoat: 0.7, clearcoatRoughness: 0.22, side: THREE.DoubleSide })); m.position.set(0, 0.03 * (i % 2), z); m.rotation.y = R(-0.1, 0.1); return m; }));
function egg() {
  const w = mesh(shape(lathe([[0, 0.12], [0.5, 0.11], [0.95, 0.07], [1.24, 0.05], [1.3, 0.01], [1.2, -0.01], [0, 0]], 150), (p, k) => {
    const a = Math.atan2(p.z, p.x), q = Math.hypot(p.x, p.z), s = 1 + (0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7)) * q; p.x *= s; p.z *= s; p.y += fbm(p.x * 3, 1, p.z * 3) * 0.05 * q - Math.max(0, q - 1.08) * 0.6; k.set('#fffaf0').lerp(col('#c98d45'), sm(cl((q - 1.17) / 0.14)) * 0.75);
  }), mat(0.24, { clearcoat: 0.6, clearcoatRoughness: 0.2 }));
  const y = new THREE.SphereGeometry(0.46, 48, 32); y.scale(1, 0.56, 1); y.translate(0.12, 0.13, 0.22);
  return group(w, mesh(shape(y, (p, k) => k.set('#f79a08')), mat(0.1, { clearcoat: 1, clearcoatRoughness: 0.05 })));
}

/* ---------- catalogo: [costruttore, spessore quando il panino è chiuso] ---------- */
const PARTS = { // chiave: costruttore, altezza
  sopra: [() => bunTop(), 0.95], sotto: [() => bunBottom(), 0.49], cerealiSu: [() => bunTop(['#6f3f1c', '#a8713a', '#d3a872']), 0.95], cerealiGiu: [() => bunBottom(['#6b3d18', '#cfa06a']), 0.49],
  chianina: [() => patty(), 0.47], smash: [() => patty(0.27), 0.31], pollo: [() => breaded(), 0.47], filetto: [() => rough(1.18, 0.38, 0.1, 4, ['#b5742f', '#e2b06a', '#8a4c1a'], mat(0.45, { clearcoat: 0.25 })), 0.37], patate: [() => breaded(1.22, 0.38, ['#7c4312', '#c9862f', '#efd08a']), 0.38], ceci: [() => breaded(1.22, 0.4, ['#5c1026', '#9c2745', '#c85a6a']), 0.4],
  sfilacciato: [() => heap(150, ['#5a2814', '#7d3f20', '#9c5a32', '#46200f'], { thick: 0.05, len: 0.9, h: 0.42, r: 1.14 }), 0.42],
  edamer: [() => cheese('#ffbe3c'), 0.07], cheddar: [() => cheese('#ff9414'), 0.07], taleggio: [() => cheese('#f7dfa0'), 0.07], scamorza: [() => cheese('#e9b768'), 0.07], zola: [blue, 0.09], bufala: [mozzarella, 0.2], fonduta: [() => sauce('#fbe3a0', 1.24, 0.42), 0.08],
  misticanza: [salad, 0.17], pomodoro: [tomato, 0.14], ciliegini: [() => drops('#b3200f', '#e2492a'), 0.17], cetriolini: [pickle, 0.1], caramellata: [caramel, 0.19], cipolla: [() => rings('#fbf4f2', '#c77fa4'), 0.1], cipollotto: [() => rings('#f4f7e4', '#8fb54a'), 0.1], croccante: [() => heap(60, ['#b5651a', '#dd9a37', '#8f4a10'], { thick: 0.035, len: 0.6, bend: 1, m: mat(0.6) }), 0.18], anelli: [fried, 0.24],
  friarielli: [greens, 0.22], avocado: [avocado, 0.14], porcini: [mushrooms, 0.17], peperone: [peppers, 0.14], patatine: [potatoes, 0.19], pico: [() => heap(70, ['#d8321c', '#f2ead8', '#4f8a2a', '#e2492a'], { thick: 0.075, len: 0.16, h: 0.16 }), 0.15], coleslaw: [() => heap(90, ['#f0ecd2', '#d9e2a8', '#f08a2c', '#8d3a6c'], { thick: 0.032, len: 0.8, h: 0.26 }), 0.22], menta: [() => leaf('#86bd52', '#33803a', 1.28, 0.09, 6), 0.13],
  pancetta: [bacon, 0.11], uovo: [egg, 0.17],
  prezzemolo: [() => sauce('#d4e08f'), 0.07], rucola: [() => sauce('#5d8a24'), 0.07], fuoco: [() => sauce('#d42a0c'), 0.07], tiger: [() => sauce('#f0924a'), 0.07], baconjam: [() => sauce('#6b1f10'), 0.08], ciliegie: [() => sauce('#7d0a22'), 0.08], arachidi: [() => sauce('#c98a45'), 0.08], algerina: [() => sauce('#efb67a'), 0.07], bbq: [() => sauce('#5a1c0a'), 0.07], rapa: [() => sauce('#d9447f'), 0.07], maio: [() => sauce('#f7ecc4'), 0.07],
};
const cache = {}, part = (k) => (cache[k] ||= PARTS[k][0]()).clone();

// Il modello sta in un .json (scena + geometria in base64): si ricompone qui in un GLB, così basta un file che ogni server consegna.
async function apri(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(r.status); const { gltf, bin } = await r.json();
  const a = new TextEncoder().encode(JSON.stringify(gltf)), b = Uint8Array.from(atob(bin), (c) => c.charCodeAt(0)), la = (a.length + 3) & ~3, lb = (b.length + 3) & ~3, u = new Uint8Array(28 + la + lb).fill(32, 20, 20 + la), d = new DataView(u.buffer);
  [0x46546c67, 2, u.length, la, 0x4e4f534a].forEach((v, i) => d.setUint32(i * 4, v, true)); u.set(a, 20); d.setUint32(20 + la, lb, true); d.setUint32(24 + la, 0x004e4942, true); u.set(b, 28 + la);
  return new GLTFLoader().parseAsync(u.buffer, url.slice(0, url.lastIndexOf('/') + 1));
}

/* ---------- la scena ---------- */
export function createBurger(canvas, { small }) {
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60); cam.position.set(0, 0, 12);
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.07).texture; scene.environmentIntensity = 0.55;
  const key = new THREE.DirectionalLight('#fff0d6', 3.1); key.position.set(-4, 7, 6); key.castShadow = true; key.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -5, near: 1, far: 22 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight('#ffd9a0', 1.5); rim.position.set(5, 3, -5); scene.add(key, rim);
  const root = new THREE.Group(), spin = new THREE.Group(); root.add(spin); scene.add(root);
  let layers = [], W = 1, H = 1, t0 = 0, dirty = true, foto = null, alta = 0, nato = 0; const v = new THREE.Vector3();
  const api = {
    layers: () => layers,
    build(keys, drop = true) { // keys dal basso verso l'alto
      spin.clear(); let y = 0;
      layers = keys.map((k, i) => { const o = part(k); o.rotation.y += i * 1.3; const h = PARTS[k][1], L = { k, o, y, h }; y += h; spin.add(o); return L; });
      layers.total = y; t0 = drop ? performance.now() : -1e6; dirty = true;
    },
    // Il panino della foto: un pezzo solo, largo quanto quello costruito.
    async vero(url, drop = true) {
      const g = (await apri(url)).scene, b = new THREE.Box3().setFromObject(g), z = b.getSize(new THREE.Vector3()), k = 2.95 / z.x;
      g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.metalness = 0; o.material.metalnessMap = null; o.material.map.anisotropy = 8; } });
      g.position.copy(b.getCenter(v)).multiplyScalar(-k); g.scale.setScalar(k); foto = new THREE.Group(); const giro = new THREE.Group(); giro.add(g); giro.rotation.y = Math.PI / 2; foto.add(giro); alta = z.y * k; root.add(foto); nato = drop ? performance.now() : -1e6; dirty = true;
    },
    // dita sul panino: dove cade ogni strato, in pixel
    anchors: () => layers.map((l) => { l.o.getWorldPosition(v); v.y += l.h * 0.5 * root.scale.y; v.project(cam); return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H }; }),
    edge: () => { v.set(root.position.x + 1.4 * root.scale.x, root.position.y, 0).project(cam); return (v.x * 0.5 + 0.5) * W; },
    resize(w, h) { W = w; H = h; gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true; },
    // x,y in mezzi schermi, w = larghezza del panino sullo schermo (0..1), open = 0 chiuso, 1 aperto, tall = altezza massima da aperto
    pose({ x, y, w, open, tall, tilt, yaw, roll, vero = 0 }, now) {
      const f = foto && vero > 0.5, scambio = foto ? 1 - 0.3 * Math.pow(1 - Math.abs(2 * vero - 1), 2) : 1; if (foto) yaw += (1 - vero) * Math.PI * 2; const vh = 2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.z, vw = vh * cam.aspect, n = layers.length, gap = 0.62 * open, high = layers.total + gap * (n - 1);
      const s = Math.min((w * vw) / 2.65, (mix(9, tall, cl(open * 3)) * vh) / high), sig = [x, y, w, open, tilt, yaw, roll, vero, W, H].map((q) => q.toFixed(4)).join(), age = (now - t0) / 1000, caduta = cl((now - nato) / 650), busy = age < 1.8 || (f && caduta < 1); if (sig === api.sig && !busy && !dirty) return; api.sig = sig; dirty = false;
      root.position.set((x * vw) / 2, (-y * vh) / 2, 0); root.scale.setScalar(s * scambio); spin.visible = !f; if (foto) { foto.visible = f; foto.rotation.y = yaw; foto.position.y = (1 - caduta * caduta) * 7 + (alta - 2.75) * 0.1; } root.rotation.set(tilt, 0, roll); spin.rotation.y = yaw;
      layers.forEach((l, i) => { const u = cl((age - i * 0.065) / 0.55), e = u * u, b = u >= 1 ? 0 : 0, land = cl((age - i * 0.065 - 0.55) / 0.35), sq = land > 0 && land < 1 ? Math.sin(land * Math.PI) * 0.12 : 0; l.o.visible = u > 0; l.o.position.y = l.y + gap * i - high / 2 + (1 - e) * 7 + b; l.o.scale.set(1 + sq * 0.4, 1 - sq, 1 + sq * 0.4); });
      gl.render(scene, cam);
    },
    stats: () => ({ calls: gl.info.render.calls, tri: gl.info.render.triangles }),
    hide(h) { canvas.style.visibility = h ? 'hidden' : 'visible'; },
  };
  return api;
}
