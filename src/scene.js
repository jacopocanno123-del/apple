// Le due scene dell'apertura: q va da 0 a 1 con lo scroll.
import { STRATI } from './data.js';
const unit = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, BARRA = 64;

/* La spina: 73 fotogrammi (public/spina). Scorrendo la leva è giù e la birra scende dal beccuccio, tornando indietro il bicchiere si svuota. */
const N = 73, foto = []; let avviato = false, pronti = 0;
export const versabile = () => pronti > N / 2; // c'è almeno un fotogramma su due
export function caricaSpina() {
  if (avviato) return; avviato = true; const dir = matchMedia('(max-width: 819px)').matches ? 'p' : 'g';
  const ordine = [...new Set([0, ...[8, 4, 2, 1].flatMap((k) => Array.from({ length: N }, (_, i) => i).filter((i) => i % k === 0))])]; let j = 0; // prima uno ogni otto, poi quelli in mezzo
  const prossimo = () => { const i = ordine[j++]; if (i == null) return; const f = new Image(); f.src = `./spina/${dir}/${String(i + 1).padStart(2, '0')}.webp`; f.decode().then(() => { foto[i] = f; if (++pronti === N) document.documentElement.classList.add('ready'); }, () => {}).then(prossimo); };
  for (let k = 0; k < 6; k++) prossimo();
}
/* I fotogrammi attorno a quello mostrato restano già decodificati (una finestra piccola, per non riempire la memoria): così lo scorrimento non aspetta mai. */
const pronte = new Map(), RAGGIO = 7;
function prepara(c) {
  for (const [i, b] of pronte) if (Math.abs(i - c) > RAGGIO + 3) { pronte.delete(i); b.close?.(); }
  let nuove = 0;
  for (let d = 0; d <= RAGGIO && nuove < 1; d++) for (const i of d ? [c + d, c - d] : [c]) if (foto[i] && !pronte.has(i)) { nuove++; pronte.set(i, {}); createImageBitmap(foto[i]).then((b) => (pronte.has(i) ? pronte.set(i, b) : b.close()), () => pronte.delete(i)); }
}
const figura = (i) => { const b = pronte.get(i); return b?.width ? b : foto[i]; };
const vicino = (i) => { for (let d = 0; d < N; d++) { if (foto[i - d]) return figura(i - d); if (foto[i + d]) return figura(i + d); } };
/* Il logo è stampato sul bicchiere: chiaro sul vetro vuoto, scuro dove è arrivata la birra. Livello della birra misurato sui fotogrammi, in centesimi. */
const LIVELLO = [[0, 90], [4, 88], [7, 80], [12, 78], [16, 73.5], [23, 66.3], [30, 59.7], [36, 54.4], [44, 49.5], [54, 46.3], [73, 46]], timbri = new Map();
const livello = (p) => { const k = LIVELLO.findIndex(([i]) => i > p), [a, x] = LIVELLO[k - 1], [b, y] = LIVELLO[k]; return mix(x, y, (p - a) / (b - a)) / 100; };
function timbro(lato, colore) {
  const h = Math.max(2, Math.round(lato * 0.29)), chiave = h + colore; if (timbri.has(chiave)) return timbri.get(chiave);
  if (timbri.size > 7) timbri.clear();
  const c = document.createElement('canvas'), x = c.getContext('2d'), k = h / 402; c.height = h; c.width = Math.ceil(100 * k); x.translate(c.width, 0); x.rotate(Math.PI / 2); x.scale(k, k); x.translate(-17, -10); x.fillStyle = colore; x.fill(new Path2D(document.querySelector('#logo path').getAttribute('d')), 'evenodd'); timbri.set(chiave, c); return c;
}
/* La leva è separata dallo sfondo (piastra + leva), così ruota in modo continuo e insieme al getto: scende quando la birra parte, risale quando si ferma.
   Misure in millesimi del fotogramma da 1080: perno 539,276, inclinazione 18,3 gradi. */
const pezzo = (n) => Object.assign(new Image(), { src: `./spina/${n}.webp` }), dolce = (v) => { v = unit(v); return v * v * (3 - 2 * v); }; let piastra, leva;
const passo = (q) => (q < 0.14 ? (q / 0.14) * 6 : 6 + unit((q - 0.14) / 0.79) * (N - 7)); // l'inizio va più piano: si vede la leva che scende
export const tiro = (q) => { const x = passo(q); return dolce(x / 4.5) * (1 - dolce((x - 51) / 6)); }; // 0 leva dritta, 1 leva giù
function versa(ctx, q, x, y, lato, ferma) { // q da 0 (vuoto) a 1 (pieno), sfumando tra un fotogramma e l'altro
  piastra ??= pezzo('piastra'); leva ??= pezzo('leva');
  const p = passo(q), i = Math.floor(p), k = lato / 1080; prepara(i); const a = vicino(i); if (!a) return; ctx.globalAlpha = 1; ctx.drawImage(a, x, y, lato, lato); if (p > i && foto[i] && foto[i + 1]) { ctx.globalAlpha = p - i; ctx.drawImage(figura(i + 1), x, y, lato, lato); ctx.globalAlpha = 1; }
  const alto = lato * 0.29, largo = (alto * 100) / 402, sx = x + lato * 0.5 - largo / 2, su = y + lato * 0.56, pieno = unit((0.85 - livello(p)) / 0.29), vero = lato * ctx.getTransform().a; // pieno: quanta parte del logo è già nella birra
  for (const [colore, da, fino, o] of [['#f6f3ee', 0, 1 - pieno, 0.78], ['#150c03', 1 - pieno, 1, 0.86]]) if (fino - da > 0.002) { const t = timbro(vero, colore); ctx.globalAlpha = o; ctx.drawImage(t, 0, da * t.height, t.width, (fino - da) * t.height, sx, su + da * alto, largo, (fino - da) * alto); }
  ctx.globalAlpha = 1;
  if (!piastra.naturalWidth || !leva.naturalWidth) return;
  ctx.drawImage(piastra, x + 390 * k, y, 260 * k, 262 * k); ctx.save(); ctx.translate(x + 539.3 * k, y + 276.2 * k); ctx.rotate((ferma ? 0 : tiro(q)) * -0.319); ctx.drawImage(leva, -49.3 * k, -252.2 * k, 100 * k, 238 * k); ctx.restore();
}
export function creaBirra(box) {
  const tela = box.querySelector('canvas'), ctx = tela.getContext('2d', { alpha: false }); let lato = 0, visti = -1;
  return {
    carica: caricaSpina, nuovo: () => visti !== pronti,
    misura(w, h, testo) { const m = w < 820; lato = m ? Math.min(Math.max(w, h * 0.55), h - BARRA - testo - 12) : h - BARRA; box.parentNode.style.setProperty('--fine', `${(BARRA + lato).toFixed(0)}px`); const px = Math.round(Math.min(m ? 760 : 1080, lato * Math.min(devicePixelRatio, 2))); if (tela.width !== px) tela.width = tela.height = px; box.parentNode.style.setProperty('--lato', `${lato.toFixed(0)}px`); visti = -1; },
    disegna(q, ferma) {
      visti = pronti; versa(ctx, q, 0, 0, tela.width, ferma);
    },
  };
}

/* L'hamburger: gli ingredienti cadono uno alla volta e il loro nome si accende. Pane e carne ci sono già dall'inizio. */
export function creaPanino(box, lista) {
  const S = [...STRATI].reverse(), PASSO = 0.115; let G = null, fatto = false; // dal basso verso l'alto
  const voci = S.slice(1).map(([, nome]) => { const l = document.createElement('li'); l.textContent = nome; lista.append(l); return l; });
  const img = S.map(([, , w, h], i) => { const o = Object.assign(new Image(w, h), { alt: '', decoding: 'async' }); o.style.zIndex = i; box.append(o); return o; });
  const sotto = S.map((_, i) => S.slice(0, i).reduce((t, x) => t + x[3], 0));
  return {
    carica() { if (fatto) return; fatto = true; S.forEach(([k], i) => (img[i].src = `./panini/s-${k}.webp`)); },
    misura(w, h, testo) { const m = w < 820, spazio = m ? h - BARRA - testo - 28 : h - BARRA; G = { h, w: Math.min(m ? w * 0.74 : w * 0.4, spazio * (m ? 0.9 : 0.72)), x: m ? w / 2 : w * 0.71, base: BARRA + spazio * (m ? 1 : 0.93) }; box.parentNode.style.setProperty('--fine', `${(BARRA + spazio).toFixed(0)}px`); const [, , , c, z] = S[1]; box.parentNode.style.setProperty('--carne', `${(G.base - (mix(z, sotto[1], 0.16) + c) * G.w / 1000).toFixed(0)}px`); },
    disegna(q) {
      const aria = 0.16 * (1 - unit((q - 0.86) / 0.1)); // all'ultimo il panino si chiude
      S.forEach(([, , w, h, z], i) => {
        const t = i > 1 ? unit((q - 0.03 - (i - 2) * PASSO) / 0.13) : 1, e = 1 - (1 - t) ** 3, k = G.w / 1000, su = mix(z, sotto[i], aria) * k;
        img[i].style.transform = `translate(${(G.x - (w * k) / 2).toFixed(1)}px,${(G.base - su - h * k - (1 - e) * G.h * 1.05).toFixed(1)}px) rotate(${((1 - e) * (i % 2 ? -9 : 9)).toFixed(2)}deg) scale(${k.toFixed(4)})`;
        if (i) voci[i - 1].classList.toggle('on', t > 0.7);
      });
    },
  };
}

/* La home: le due metà dello schermo. t va da 0 (bicchiere vuoto, solo la base) a 1 (pieno, composto); apri solleva gli strati. */
export function creaPorte(birra, burger) {
  const tela = birra.querySelector('canvas'), ctx = tela.getContext('2d'), S = [...STRATI].reverse(); let B = null, P = null;
  const img = S.map(([k, , w, h], i) => { const o = Object.assign(new Image(w, h), { alt: '', decoding: 'async', src: `./panini/s-${k}.webp` }); o.style.zIndex = i; burger.append(o); return o; });
  const sotto = S.map((_, i) => S.slice(0, i).reduce((t, x) => t + x[3], 0)), ALTO = 1000, TUTTO = sotto.at(-1) + S.at(-1)[3];
  return {
    misura() {
      const w = birra.clientWidth, h = birra.clientHeight, W = innerWidth, d = Math.min(devicePixelRatio, 2); // la tela è larga quanto lo schermo, così quando la metà si allarga lo sfondo c'è già
      const lato = Math.min(h * 1.04, w * 2.6); B = { lato, d, W, y: h - lato * 0.985 }; const pw = Math.round(W * d), ph = Math.round(h * d); if (tela.width !== pw || tela.height !== ph) { tela.width = pw; tela.height = ph; } tela.style.width = `${W}px`; tela.style.height = `${h}px`;
      const bw = burger.clientWidth, bh = burger.clientHeight, lungo = bh / bw > 1.5; // nelle metà strette e alte il panino resta aperto, e riempie lo spazio
      const k = Math.min((bw * (lungo ? 0.9 : 0.66)) / 1081, (bh * 0.9) / (ALTO * 1.12)), spazio = Math.max(0, bh * 0.93 / k - ALTO) / (TUTTO - ALTO); P = { h: bh, k, x: bw / 2, base: bh * 0.965, fermo: lungo ? Math.min(0.62, spazio) : 0, su: Math.min(lungo ? 0.8 : 0.1, spazio) };
    },
    birra(t, ferma) {
      const { lato, d, W, y } = B, x = (W - lato) / 2; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, tela.height);
      versa(ctx, t, x, y, lato, ferma);
      if (x > 0) { // schermi larghi: il tubo prosegue fino al bordo, a sinistra lo sfondo sfuma
        const s = lato * 0.15, X = x + lato; for (let n = 0; X + n * s < W; n++) { ctx.save(); if (n % 2) ctx.translate(X + n * s - 1, 0); else { ctx.translate(X + (n + 1) * s - 1, 0); ctx.scale(-1, 1); } ctx.drawImage(tela, (X - s) * d, 0, s * d, tela.height, 0, 0, s + 1, tela.height / d); ctx.restore(); }
        const g = ctx.createLinearGradient(x, 0, x + lato * 0.3, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g; ctx.fillRect(0, 0, x + lato * 0.3, tela.height); ctx.globalCompositeOperation = 'source-over';
      }
    },
    burger(t, apri) {
      const o = mix(P.fermo, P.su, apri), { k } = P;
      S.forEach(([, , w, h, z], i) => { const v = i ? unit((t - (i - 1) * 0.09) / 0.28) : 1, e = 1 - (1 - v) ** 3; img[i].style.transform = `translate(${(P.x - (w * k) / 2).toFixed(1)}px,${(P.base - (mix(z, sotto[i], o) + h) * k - (1 - e) * P.h * 1.1).toFixed(1)}px) rotate(${((1 - e) * (i % 2 ? -8 : 8)).toFixed(2)}deg) scale(${k.toFixed(4)})`; });
    },
  };
}
