// L'intro: il logo è una bottiglia. In piedi si monta dalla base al collo, poi si corica nella sua posizione vera e lo zoom ci entra dentro: il collo diventa la finestra sulla home.
const unit = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, dolce = (v) => { v = unit(v); return v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2; };
const rimbalzo = (v) => { v = unit(v) - 1; return 1 + 2.1 * v ** 3 + 1.1 * v ** 2; };
// pezzi: tracciati del logo e fetta da mostrare (da x a x), dalla base al collo
const PEZZI = [[[1], 380, 420], [[5, 9, 13], 364.6, 397], [[5, 9, 13], 345.6, 364.9], [[5, 9, 13], 311, 345.9], [[4, 11, 12], 278.3, 311.4], [[4, 11, 12], 245.6, 278.6], [[4, 11, 12], 212.3, 245.9], [[3], 194, 212.6], [[2, 6, 14], 161, 194], [[0, 7, 8, 10], 17, 161]];
const CADE = 0.46, PASSO = 0.11, MONTA = PASSO * (PEZZI.length - 1) + CADE, GIRA = MONTA + 0.18, ZOOM = GIRA + 0.85, FINE = ZOOM + 1;
const COLLO = [63, 60]; // il punto pieno del logo in cui si entra

export function intro(box, d, apre) { // apre: chiamata quando comincia lo zoom
  const tela = box.querySelector('canvas'), ctx = tela.getContext('2d'), sub = d.match(/M[^M]*/g), tutto = new Path2D(d), pezzi = PEZZI.map(([n, a, b]) => [new Path2D(n.map((i) => sub[i]).join('')), a, b]);
  let W, H, D, t = 0, prima = null, aperto = false, finito = false;
  const misura = () => { W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio, 2); tela.width = W * D; tela.height = H * D; };
  const salta = () => { if (t < ZOOM) t = ZOOM; }, chiudi = () => { if (finito) return; finito = true; box.remove(); for (const e of ['keydown', 'wheel', 'touchmove']) removeEventListener(e, salta); removeEventListener('resize', misura); if (!aperto) apre(); };
  function passo(now) {
    if (finito) return; t += prima == null ? 0 : Math.min(0.1, (now - prima) / 1000); prima = now; if (t >= FINE) return chiudi();
    const g = dolce((t - GIRA) / 0.7), z = unit((t - ZOOM) / (FINE - ZOOM)), kv = Math.min(H * 0.66, W * 2.2) / 402, ko = Math.min(W * 0.82, 980) / 402, k0 = mix(kv, ko, g), k1 = Math.max(W / 78, H / 40) * 1.1, k = k0 * (k1 / k0) ** (z * z * (1.6 - 0.6 * z));
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#0c0b0a'; ctx.fillRect(0, 0, W, H);
    if (z > 0) { // il logo diventa trasparente e cresce attorno al collo
      if (!aperto) { aperto = true; box.style.background = 'none'; apre(); }
      const c = 1 - (1 - z) ** 3, x = mix(W / 2 + (COLLO[0] - 218) * k0, W / 2, c); ctx.translate(x, H / 2); ctx.scale(k, k); ctx.translate(-COLLO[0], -COLLO[1]);
      ctx.globalCompositeOperation = 'destination-out'; ctx.fill(tutto, 'evenodd'); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1 - dolce(z / 0.6); ctx.fillStyle = '#f6f3ee'; ctx.fill(tutto, 'evenodd');
    } else {
      ctx.translate(W / 2, H / 2); ctx.rotate((1 - g) * Math.PI / 2); ctx.scale(k, k); ctx.translate(-218, -60); ctx.fillStyle = '#f6f3ee';
      if (t >= MONTA) ctx.fill(tutto, 'evenodd');
      else pezzi.forEach(([p, a, b], i) => { const v = unit((t - i * PASSO) / CADE); if (!v) return; ctx.save(); ctx.globalAlpha = unit(v * 3); ctx.translate((rimbalzo(v) - 1) * 120, 0); ctx.beginPath(); ctx.rect(a, 0, b - a, 120); ctx.clip(); ctx.fill(p, 'evenodd'); ctx.restore(); });
    }
    requestAnimationFrame(passo);
  }
  setTimeout(chiudi, 6000); // sui telefoni lenti non si aspetta oltre
  misura(); addEventListener('resize', misura); box.addEventListener('pointerdown', salta); for (const e of ['keydown', 'wheel', 'touchmove']) addEventListener(e, salta, { passive: true }); requestAnimationFrame(passo);
}
