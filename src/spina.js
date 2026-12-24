// L'apertura con la birra: una spina riempie il bicchiere, poi la schiuma si assesta sopra il bordo.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (t) => ((t = cl(t)), t * t * (3 - 2 * t)), mix = (a, b, t) => a + (b - a) * t;
const ALTO = 3, FONDO = 0.3, PIENO = 2.42, BECCO = 3.5; // misure del bicchiere, base a 0
const raggio = (y) => 0.6 + 0.36 * Math.pow(cl(y / ALTO), 0.8) + 0.035 * Math.sin(cl(y / ALTO) * Math.PI); // esterno
const dentro = (y) => raggio(y) - 0.06;
const giro = (f, a, b, n = 40, seg = 72, ...arco) => new THREE.LatheGeometry(Array.from({ length: n + 1 }, (_, i) => { const y = mix(a, b, i / n); return new THREE.Vector2(f(y), y); }), seg, ...arco);
const c3 = (h) => new THREE.Color(h);
const RUMORE = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const VERT = 'varying vec3 vP,vN,vV;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}';
const tinta = (uniforms, corpo, o = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: `varying vec3 vP,vN,vV;uniform float uT,uDa,uA;${RUMORE}void main(){vec3 n=normalize(vN);float f=abs(dot(n,normalize(vV)));${corpo}\n#include <colorspace_fragment>\n}`, ...o });

export function creaSpina(tela, { small }) {
  const gl = new THREE.WebGLRenderer({ canvas: tela, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
  const scena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 60); cam.position.z = 13;
  scena.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture; scena.environmentIntensity = 0.9;
  const luce = new THREE.DirectionalLight('#fff0d2', 2.6); luce.position.set(-5, 6, 7); scena.add(luce);
  const G = new THREE.Group(); scena.add(G);
  const uT = { value: 0 }, birraDa = { value: 0 }, birraA = { value: 0 }, schDa = { value: 0 }, schA = { value: 0 }, sempre = { value: 99 }, mai = { value: -99 };
  const BIRRA = 'float g=pow(f,.75);vec3 c=mix(vec3(.30,.075,.004),vec3(1.,.47,.025),g);c+=vec3(.55,.30,.03)*pow(f,5.)*(.35+.3*n3(vec3(vP.x*2.2,vP.y*.8-uT*.12,3.)));c*=.9+.16*n3(vec3(vP.x*5.,vP.y*1.6-uT*.5,uT*.2));';

  // birra e schiuma riempiono la stessa forma, tagliate all'altezza giusta
  const liquido = new THREE.Mesh(giro(dentro, FONDO, ALTO), tinta({ uT, uDa: mai, uA: birraA }, `if(vP.y>uA+.05)discard;${BIRRA}c+=vec3(.9,.7,.35)*smoothstep(.10,0.,uA-vP.y)*.5;gl_FragColor=vec4(c,1.);`));
  const SCHIUMA = 'float b=n3(vP*13.)*.55+n3(vP*31.)*.45;float l=dot(n,normalize(vec3(-.45,.6,.65)))*.5+.5;vec3 c=mix(vec3(.72,.47,.17),vec3(1.,.93,.77),smoothstep(.12,.8,l+(b-.5)*.32));';
  const schiuma = new THREE.Mesh(giro(dentro, FONDO, ALTO), tinta({ uT, uDa: schDa, uA: schA }, `float o=.05*(n3(vec3(vP.xz*4.,uT*.4))-.5);if(vP.y<uDa+o||vP.y>uA)discard;${SCHIUMA}c=mix(vec3(.95,.62,.2),c,smoothstep(0.,.16,vP.y-uDa));gl_FragColor=vec4(c,1.);`));
  const cg = new THREE.SphereGeometry(1, 72, 28, 0, Math.PI * 2, 0, Math.PI / 2), cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), w = 0.09 * Math.sin(x * 5 + 1) * Math.cos(z * 4.4) + 0.05 * Math.sin(x * 11 + z * 9); cp.setXYZ(i, x, Math.pow(y, 0.72) * (1 + w * 2.4), z); }
  cg.computeVertexNormals(); const cupola = new THREE.Mesh(cg, tinta({ uT, uDa: mai, uA: sempre }, `${SCHIUMA}gl_FragColor=vec4(c,1.);`));
  const getto = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.062, 1, 20, 24, true).translate(0, -0.5, 0), tinta({ uT, uDa: mai, uA: sempre }, `${BIRRA}c+=vec3(.5,.35,.1)*smoothstep(.55,.8,n3(vec3(vP.x*22.,vP.y*5.+uT*9.,1.)));gl_FragColor=vec4(c,1.);`));
  getto.position.y = BECCO;

  // vetro
  const VETRO = 'float r=pow(1.-f,2.2);float s=smoothstep(.10,0.,abs(n.x+.66))*.55+smoothstep(.035,0.,abs(n.x+.46))*.28+smoothstep(.05,0.,abs(n.x-.74))*.3;';
  const vetro = (lato, forza) => tinta({ uT, uDa: mai, uA: sempre }, `${VETRO}gl_FragColor=vec4(vec3(1.,.97,.9),clamp(.035+r*.55+s*.8,0.,.85)*${forza});`, { transparent: true, depthWrite: false, side: lato });
  const esterno = giro(raggio, 0.02, ALTO), retro = new THREE.Mesh(esterno, vetro(THREE.BackSide, '.45')), fronte = new THREE.Mesh(esterno, vetro(THREE.FrontSide, '1.')); retro.renderOrder = -1; fronte.renderOrder = 5;
  const base = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.56, 0], [0.6, 0.04], [0.61, 0.2], [dentro(FONDO), FONDO - 0.01], [0, FONDO - 0.05]].map(([x, y]) => new THREE.Vector2(x, y)), 72), tinta({ uT, uDa: mai, uA: birraA }, 'float q=smoothstep(.3,1.,uA);vec3 a=mix(vec3(.5,.6,.52),vec3(.95,.42,.05),q);vec3 c=mix(a*.35,a,f)+vec3(.9)*smoothstep(.12,0.,abs(n.x+.6))*.5;gl_FragColor=vec4(c,mix(.35,.88,q));', { transparent: true })); base.renderOrder = 1;
  const orlo = new THREE.Mesh(new THREE.TorusGeometry(raggio(ALTO) - 0.03, 0.03, 12, 96).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.08, transparent: true, opacity: 0.42 })); orlo.position.y = ALTO; orlo.renderOrder = 6;
  // il logo stampato sul vetro: una bottiglia in piedi
  const lc = document.createElement('canvas'); lc.width = 256; lc.height = 1024; const x = lc.getContext('2d'), k = 1024 / 408; x.translate(0, 1024); x.rotate(-Math.PI / 2); x.scale(k, k); x.translate(-14, -8.8); x.fillStyle = '#0f3125'; x.fill(new Path2D(document.querySelector('#logo path').getAttribute('d')), 'evenodd');
  x.setTransform(1, 0, 0, 1, 0, 0); const lt = new THREE.CanvasTexture(lc); lt.colorSpace = THREE.SRGBColorSpace; lt.anisotropy = 8;
  const lh = 2.2, la = lh / 4 / raggio(1.55), logo = new THREE.Mesh(giro((y) => raggio(y) + 0.006, 0.42, 0.42 + lh, 24, 24, -la / 2, la), new THREE.MeshBasicMaterial({ map: lt, transparent: true, depthWrite: false, toneMapped: false })); logo.renderOrder = 7;

  // bollicine e gocce di condensa
  const o = new THREE.Object3D(), NB = small ? 70 : 110, bolle = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffe3a0', toneMapped: false }), NB), semi = Array.from({ length: NB }, () => ({ a: (Math.random() - 0.5) * 2.7, v: 0.35 + Math.random() * 0.5, f: Math.random(), r: 0.008 + Math.random() * 0.013 })); bolle.frustumCulled = false;
  const NG = small ? 70 : 120, gocce = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#fff7e6', roughness: 0.05, transparent: true, opacity: 0.38, clearcoat: 1 }), NG); gocce.renderOrder = 8; gocce.frustumCulled = false;
  const gs = Array.from({ length: NG }, () => { let a; do a = (Math.random() - 0.5) * 2.9; while (Math.abs(a) < la * 0.62); return { a, y: 0.35 + Math.random() * 2.3, r: 0.012 + Math.pow(Math.random(), 3) * 0.034 }; });

  // la spina in ottone
  const ottone = new THREE.MeshStandardMaterial({ color: '#e2a93f', metalness: 1, roughness: 0.17 }), tubo = (r1, r2, h, q = 40) => new THREE.CylinderGeometry(r1, r2, h, q), S = new THREE.Group(), met = (g, px, py, rz = 0) => { const m = new THREE.Mesh(g, ottone); m.position.set(px, py, 0); m.rotation.z = rz; S.add(m); return m; };
  const via = new THREE.CatmullRomCurve3([[0.72, 0.5], [0.42, 0.49], [0.14, 0.43], [0.01, 0.27], [0, 0.0]].map(([a, b]) => new THREE.Vector3(a, b, 0)));
  met(new THREE.TubeGeometry(via, 40, 0.115, 24), 0, 0); met(tubo(0.135, 0.12, 0.09), 0, 0.03); met(tubo(0.2, 0.2, 0.52), 0.78, 0.5); met(tubo(0.235, 0.235, 0.07), 0.78, 0.74); met(tubo(0.235, 0.235, 0.07), 0.78, 0.27); met(tubo(0.13, 0.13, 9), 5.35, 0.5, Math.PI / 2); met(tubo(0.2, 0.2, 0.1), 1.12, 0.5, Math.PI / 2); met(tubo(0.17, 0.17, 0.07), 1.27, 0.5, Math.PI / 2);
  const leva = new THREE.Group(); leva.position.set(0.78, 0.78, 0); S.add(leva); const gambo = new THREE.Mesh(tubo(0.05, 0.06, 0.24), ottone); gambo.position.y = 0.1; const ghiera = new THREE.Mesh(tubo(0.115, 0.1, 0.07), ottone); ghiera.position.y = 0.22;
  const manico = new THREE.Mesh(new THREE.LatheGeometry(new THREE.CatmullRomCurve3([[0.085, 0.25], [0.1, 0.36], [0.135, 0.62], [0.17, 0.86], [0.155, 0.99], [0.08, 1.05], [0, 1.06]].map(([a, b]) => new THREE.Vector3(a, b, 0))).getPoints(40).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), 48), new THREE.MeshPhysicalMaterial({ color: '#b01c08', roughness: 0.38, envMapIntensity: 0.45, clearcoat: 0.8, clearcoatRoughness: 0.08, side: THREE.DoubleSide })); leva.add(gambo, ghiera, manico); S.position.y = BECCO;

  const ombra = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){gl_FragColor=vec4(0.,.02,.01,.5*pow(max(0.,1.-length(u)*2.),1.6));}' })); ombra.renderOrder = -2; ombra.position.y = -0.01;
  G.add(ombra, retro, liquido, schiuma, cupola, getto, bolle, base, fronte, orlo, logo, gocce, S);
  gs.forEach((g, i) => { const r = raggio(g.y) + 0.004; o.position.set(Math.sin(g.a) * r, g.y, Math.cos(g.a) * r); o.rotation.set(0, g.a, 0); o.scale.set(g.r, g.r * 1.25, g.r * 0.5); o.updateMatrix(); gocce.setMatrixAt(i, o.matrix); });

  let t0 = null, svuota = false, liv0 = FONDO; const DUR = 4.6; let W = 1, H = 1;
  return {
    versa(ancora) { t0 = performance.now(); svuota = !!ancora; liv0 = birraA.value; },
    pieno() { t0 = -1e7; svuota = false; },
    // x e base in frazioni dello schermo, alto = altezza totale (con la spina) in frazione dello schermo. Rende dove cade il bicchiere, in pixel.
    misura(w, h, { x: px, base: b, alto }) { W = w; H = h; gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const vh = 2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.z, s = (alto * vh) / 5.35; G.scale.setScalar(s); G.position.set((px - 0.5) * vh * cam.aspect, (0.5 - b) * vh, 0); return { x: px * w, r: (s / vh) * h }; },
    disegna(now) {
      let t = t0 == null ? 0 : (now - t0) / 1000; let liv, sch, tira = 0, cade = 0, taglia = 0;
      if (svuota && t < 0.7) { liv = mix(liv0, FONDO, sm(t / 0.7)); sch = mix(ALTO - liv0, 0, sm(t / 0.7)); } else {
        if (svuota) t -= 0.7; tira = t0 == null ? 0 : sm(t / 0.35) * (1 - sm((t - DUR + 0.1) / 0.35)); cade = cl((t - 0.3) / 0.28); taglia = cl((t - DUR - 0.05) / 0.22);
        const q = cl((t - 0.5) / (DUR - 0.5)), e = 1 - Math.pow(1 - q, 1.35); sch = Math.min(1, q * 7) * 0.62 + 0.22 * Math.sin(q * Math.PI); const cima = mix(FONDO, ALTO, e); liv = Math.max(FONDO, cima - sch); if (q >= 1) { liv = mix(ALTO - 0.62, PIENO, sm((t - DUR) / 2.2)); } sch = Math.max(0, cima - liv);
      }
      const cima = liv + sch, su = sm((cima - ALTO + 0.25) / 0.25); uT.value = (now / 1000) % 1000; birraA.value = liv; schDa.value = liv; schA.value = cima; liquido.visible = liv > FONDO + 0.002; schiuma.visible = cupola.visible = sch > 0.01;
      const rc = mix(dentro(cima) - 0.004, raggio(ALTO) + 0.015, su); cupola.position.y = cima - 0.01; cupola.scale.set(rc, mix(0.1, 0.36, su) * cl(sch * 4) * (1 + 0.012 * Math.sin(now / 700)), rc);
      getto.visible = cade > 0 && taglia < 1; const fine = BECCO - Math.max(FONDO, cima - 0.05), da = fine * taglia, a = fine * cade; getto.position.y = BECCO + 0.02 - da; getto.scale.set(1 + 0.05 * Math.sin(now / 47), Math.max(0.001, a - da), 1); getto.position.x = 0.004 * Math.sin(now / 61);
      leva.rotation.z = tira * 0.62;
      semi.forEach((q, i) => { const alta = liv - FONDO - 0.05, y = FONDO + 0.04 + ((q.f + (now / 1000) * q.v * 0.42) % 1) * 2.2, r = dentro(y) + 0.004, v = y < FONDO + alta ? q.r * (0.7 + (y / ALTO) * 0.8) : 0; o.rotation.set(0, 0, 0); o.position.set(Math.sin(q.a + 0.02 * Math.sin(now / 300 + i)) * r, y, Math.cos(q.a) * r); o.scale.setScalar(v); o.updateMatrix(); bolle.setMatrixAt(i, o.matrix); }); bolle.instanceMatrix.needsUpdate = true;
      G.rotation.x = 0.09; gl.render(scena, cam); return t0 != null && t > DUR + 0.4;
    },
  };
}
