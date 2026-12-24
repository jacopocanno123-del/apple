// Il panino in apertura: il modello 3D ricavato dalla foto vera del locale.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Il modello sta in un .json (scena + geometria in base64): si ricompone qui in un GLB, così basta un file che ogni server consegna.
async function apri(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(r.status); const { gltf, bin } = await r.json();
  const a = new TextEncoder().encode(JSON.stringify(gltf)), b = Uint8Array.from(atob(bin), (c) => c.charCodeAt(0)), la = (a.length + 3) & ~3, lb = (b.length + 3) & ~3, u = new Uint8Array(28 + la + lb).fill(32, 20, 20 + la), d = new DataView(u.buffer);
  [0x46546c67, 2, u.length, la, 0x4e4f534a].forEach((v, i) => d.setUint32(i * 4, v, true)); u.set(a, 20); d.setUint32(20 + la, lb, true); d.setUint32(24 + la, 0x004e4942, true); u.set(b, 28 + la);
  return new GLTFLoader().parseAsync(u.buffer, url.slice(0, url.lastIndexOf('/') + 1));
}

export async function creaBurger(canvas, { small, url, cade }) {
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 0.8; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60); cam.position.set(0, 0, 12);
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.07).texture; scene.environmentIntensity = 0.55;
  const key = new THREE.DirectionalLight('#fff0d6', 3.1); key.position.set(-4, 7, 6); key.castShadow = true; key.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -5, near: 1, far: 22 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight('#ffd9a0', 1.5); rim.position.set(5, 3, -5); scene.add(key, rim);
  const root = new THREE.Group(); scene.add(root);
  let W = 1, H = 1, dirty = true, nato = 0, firma = '';
  const g = (await apri(url)).scene, b = new THREE.Box3().setFromObject(g), z = b.getSize(new THREE.Vector3()), k = 2.95 / z.x, foto = new THREE.Group(), verso = new THREE.Group();
  g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.metalness = 0; o.material.metalnessMap = null; o.material.map.anisotropy = 8; } });
  g.position.copy(b.getCenter(new THREE.Vector3())).multiplyScalar(-k); g.scale.setScalar(k); verso.add(g); verso.rotation.y = Math.PI / 2; foto.add(verso); root.add(foto); nato = cade ? performance.now() : -1e6;
  return {
    resize(w, h) { W = w; H = h; gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true; },
    // x,y in mezzi schermi, w = larghezza del panino sullo schermo (0..1)
    pose({ x, y, w, tilt, yaw }, now) {
      const c = Math.min(1, Math.max(0, (now - nato) / 650)), s = [x, y, w, tilt, yaw, c].map((q) => q.toFixed(4)).join(); if (s === firma && !dirty) return; firma = s; dirty = false;
      const vh = 2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.z, vw = vh * cam.aspect;
      root.position.set((x * vw) / 2, (-y * vh) / 2, 0); root.scale.setScalar((w * vw) / 2.65); root.rotation.set(tilt, 0, 0); foto.rotation.y = yaw; foto.position.y = (1 - c * c) * 7 + (z.y * k - 2.75) * 0.1;
      gl.render(scene, cam);
    },
    stats: () => ({ calls: gl.info.render.calls, tri: gl.info.render.triangles }),
  };
}
