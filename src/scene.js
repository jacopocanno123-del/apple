// Le due scene dell'apertura: q va da 0 a 1 con lo scroll.
import { STRATI } from './data.js';
const unit = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, BARRA = 64;

/* La spina: 73 fotogrammi (public/spina). Scorrendo la leva è giù e la birra scende dal beccuccio, tornando indietro il bicchiere si svuota.
   Tra un fotogramma e l'altro cambiano solo bicchiere e getto: del primo si tiene tutto (il fondo), degli altri solo quel ritaglio, già decodificato. Così disegnare costa poco e non si aspetta mai.
   Misure in millesimi del fotogramma da 1080. */
const N = 73, foto = [], ZONA = [344, 236, 392, 844]; let avviato = false, pronti = 0, fondo, orlo;
export const versabile = () => pronti > N / 2, quanti = () => pronti; // versabile: c'è almeno un fotogramma su due
const immagine = (u) => { const f = new Image(); f.src = u; return f.decode().then(() => f); };
export function caricaSpina() {
  if (avviato) return; avviato = true; const dir = matchMedia('(max-width: 819px)').matches ? 'p' : 'g';
  const ordine = [...new Set([0, ...[8, 4, 2, 1].flatMap((k) => Array.from({ length: N }, (_, i) => i).filter((i) => i % k === 0))])]; let j = 0; // prima uno ogni otto, poi quelli in mezzo
  const prossimo = async () => {
    const i = ordine[j++]; if (i == null) return; const u = `./spina/${dir}/${String(i + 1).padStart(2, '0')}.webp`, k = (dir === 'p' ? 760 : 1080) / 1080, taglio = ZONA.map((v) => Math.round(v * k));
    try {
      const dati = await fetch(u).then((r) => (r.ok ? r.blob() : Promise.reject())).catch(() => immagine(u)); // dal file la decodifica avviene fuori dal filo principale
      if (!i) { fondo = await createImageBitmap(dati); orlo = sfuma(); }
      foto[i] = await createImageBitmap(dati, ...taglio); if (++pronti === N) document.documentElement.classList.add('ready');
    } catch { /* un fotogramma in meno: si usa il vicino */ }
    return prossimo();
  };
  for (let k = 0; k < 6; k++) prossimo();
}
/* Il bordo del ritaglio, preso dal fondo e sfumato: nasconde la giunta dove la luce sul tubo cambia un po'. */
function sfuma() {
  const c = document.createElement('canvas'), x = c.getContext('2d'), k = fondo.width / 1080, [X, Y, W, H] = ZONA.map((v) => v * k); c.width = Math.round(W); c.height = Math.round(H); x.drawImage(fondo, X, Y, W, H, 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, 0, c.width, 0); for (const [p, o] of [[0, 1], [0.04, 0], [0.86, 0], [0.985, 1], [1, 1]]) g.addColorStop(p, `rgb(0 0 0 / ${o})`); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); return c;
}
const vicino = (i) => { for (let d = 0; d < N; d++) { if (foto[i - d]) return foto[i - d]; if (foto[i + d]) return foto[i + d]; } };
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
function versa(ctx, q, x, y, lato, ferma, tutto) { // q da 0 (vuoto) a 1 (pieno), sfumando tra un fotogramma e l'altro
  piastra ??= pezzo('piastra'); leva ??= pezzo('leva');
  const p = passo(q), i = Math.floor(p), k = lato / 1080, a = vicino(i); if (!a || !fondo) return false; const Z = [x + ZONA[0] * k, y + ZONA[1] * k, ZONA[2] * k, ZONA[3] * k], f = fondo.width / 1080; ctx.globalAlpha = 1;
  if (tutto) ctx.drawImage(fondo, x, y, lato, lato); else ctx.drawImage(fondo, 340 * f, 0, 400 * f, 270 * f, x + 340 * k, y, 400 * k, 270 * k); // il resto del fondo è già lì
  ctx.drawImage(a, ...Z); if (p > i && foto[i] && foto[i + 1]) { ctx.globalAlpha = p - i; ctx.drawImage(foto[i + 1], ...Z); ctx.globalAlpha = 1; } ctx.drawImage(orlo, ...Z);
  const alto = lato * 0.29, largo = (alto * 100) / 402, sx = x + lato * 0.5 - largo / 2, su = y + lato * 0.56, pieno = unit((0.85 - livello(p)) / 0.29); // pieno: quanta parte del logo è già nella birra
  for (const [colore, da, fino, o] of [['#f6f3ee', 0, 1 - pieno, 0.78], ['#150c03', 1 - pieno, 1, 0.86]]) if (fino - da > 0.002) { const t = timbro(lato, colore); ctx.globalAlpha = o; ctx.drawImage(t, 0, da * t.height, t.width, (fino - da) * t.height, sx, su + da * alto, largo, (fino - da) * alto); }
  ctx.globalAlpha = 1;
  if (!piastra.naturalWidth || !leva.naturalWidth) return true;
  ctx.drawImage(piastra, x + 390 * k, y, 260 * k, 262 * k); ctx.save(); ctx.translate(x + 539.3 * k, y + 276.2 * k); ctx.rotate((ferma ? 0 : tiro(q)) * -0.319); ctx.drawImage(leva, -49.3 * k, -252.2 * k, 100 * k, 238 * k); ctx.restore(); return true;
}
export function creaBirra(box) {
  const tela = box.querySelector('canvas'), ctx = tela.getContext('2d', { alpha: false }); let lato = 0, visti = -1, tutto = true;
  return {
    carica: caricaSpina, nuovo: () => visti !== pronti,
    misura(w, h, testo) { const m = w < 820; lato = m ? Math.min(Math.max(w, h * 0.55), h - BARRA - testo - 12) : h - BARRA; box.parentNode.style.setProperty('--fine', `${(BARRA + lato).toFixed(0)}px`); const px = Math.round(Math.min(m ? 760 : 1080, lato * Math.min(devicePixelRatio, 2))); if (tela.width !== px) tela.width = tela.height = px; box.parentNode.style.setProperty('--lato', `${lato.toFixed(0)}px`); visti = -1; tutto = true; },
    disegna(q, ferma) {
      visti = pronti; if (versa(ctx, q, 0, 0, tela.width, ferma, tutto)) tutto = false;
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
  const [tubo, tela] = birra.querySelectorAll('canvas'), ctx = tela.getContext('2d', { alpha: false }), S = [...STRATI].reverse(); let B = null, P = null, tutto = true;
  const img = S.map(([k, , w, h], i) => { const o = Object.assign(new Image(w, h), { alt: '', decoding: 'async', src: `./panini/s-${k}.webp` }); o.style.zIndex = i; burger.append(o); return o; });
  const sotto = S.map((_, i) => S.slice(0, i).reduce((t, x) => t + x[3], 0)), ALTO = 1000, TUTTO = sotto.at(-1) + S.at(-1)[3];
  return {
    misura() {
      const w = birra.clientWidth, h = birra.clientHeight, d = Math.min(devicePixelRatio, 2), lato = Math.min(h * 1.04, w * 2.6), px = Math.round(Math.min(1080, lato * d)), y = h - lato * 0.985, x = (w - lato) / 2, resto = Math.max(0, Math.ceil(x) + 1);
      if (tela.width !== px) tela.width = tela.height = px; Object.assign(tela.style, { width: `${lato}px`, height: `${lato}px`, left: `${x}px`, top: `${y}px` }); B = { px, lato, resto }; tutto = true;
      Object.assign(tubo.style, { width: `${resto}px`, height: `${lato}px`, left: `${x + lato - 1}px`, top: `${y}px` }); tubo.width = Math.max(1, Math.round((resto * px) / lato)); tubo.height = px;
      birra.style.setProperty('--sx', `${Math.max(0, x)}px`); birra.style.setProperty('--sf', x > 0 ? `${lato * 0.3}px` : '0px');
      const bw = burger.clientWidth, bh = burger.clientHeight, lungo = bh / bw > 1.5; // nelle metà strette e alte il panino resta aperto, e riempie lo spazio
      const k = Math.min((bw * (lungo ? 0.9 : 0.66)) / 1081, (bh * 0.9) / (ALTO * 1.12)), spazio = Math.max(0, bh * 0.93 / k - ALTO) / (TUTTO - ALTO); P = { h: bh, k, x: bw / 2, base: bh * 0.965, fermo: lungo ? Math.min(0.62, spazio) : 0, su: Math.min(lungo ? 0.8 : 0.1, spazio) };
    },
    birra(t, ferma) {
      if (!versa(ctx, t, 0, 0, B.px, ferma, tutto) || !tutto) return; tutto = false; if (!B.resto) return;
      const c = tubo.getContext('2d', { alpha: false }), s = B.px * 0.15, o = fondo.width; // schermi larghi: il tubo prosegue fino al bordo, a specchio. Si disegna una volta sola
      for (let n = 0; n * s < tubo.width; n++) { c.setTransform(n % 2 ? 1 : -1, 0, 0, 1, (n % 2 ? n : n + 1) * s, 0); c.drawImage(fondo, o * 0.85, 0, o * 0.15, o, 0, 0, s + 1, B.px); }
    },
    burger(t, apri) {
      const o = mix(P.fermo, P.su, apri), { k } = P;
      S.forEach(([, , w, h, z], i) => { const v = i ? unit((t - (i - 1) * 0.09) / 0.28) : 1, e = 1 - (1 - v) ** 3; img[i].style.transform = `translate(${(P.x - (w * k) / 2).toFixed(1)}px,${(P.base - (mix(z, sotto[i], o) + h) * k - (1 - e) * P.h * 1.1).toFixed(1)}px) rotate(${((1 - e) * (i % 2 ? -8 : 8)).toFixed(2)}deg) scale(${k.toFixed(4)})`; });
    },
  };
}
