// Le due scene dell'apertura: q va da 0 a 1 con lo scroll.
import { STRATI } from './data.js';
const unit = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, BARRA = 64;

/* La spina: 73 fotogrammi (public/spina). Scorrendo la leva è giù e la birra scende dal beccuccio, tornando indietro il bicchiere si svuota. */
export function creaBirra(box) {
  const N = 73, tela = box.querySelector('canvas'), marchio = box.querySelector('svg'), ctx = tela.getContext('2d'); let foto = null, arrivato = false, lato = 0;
  const carica = () => {
    if (foto) return; foto = []; const dir = matchMedia('(max-width: 819px)').matches ? 'p' : 'g';
    const ordine = [...new Set([0, ...[8, 4, 2, 1].flatMap((k) => Array.from({ length: N }, (_, i) => i).filter((i) => i % k === 0))])]; let j = 0, pronti = 0; // prima uno ogni otto, poi quelli in mezzo
    const prossimo = () => { const i = ordine[j++]; if (i == null) return; const f = new Image(); f.src = `./spina/${dir}/${String(i + 1).padStart(2, '0')}.webp`; f.decode().then(() => { foto[i] = f; arrivato = true; if (++pronti === N) document.documentElement.classList.add('ready'); }, () => {}).then(prossimo); };
    for (let k = 0; k < 6; k++) prossimo();
  };
  const vicino = (i) => { for (let d = 0; d < N; d++) { if (foto?.[i - d]) return foto[i - d]; if (foto?.[i + d]) return foto[i + d]; } };
  return {
    carica, nuovo: () => { const a = arrivato; arrivato = false; return a; },
    misura(w, h, testo) { const m = w < 820; lato = m ? Math.min(Math.max(w, h * 0.55), h - BARRA - testo - 12) : h - BARRA; box.parentNode.style.setProperty('--fine', `${(BARRA + lato).toFixed(0)}px`); const px = Math.round(Math.min(m ? 760 : 1080, lato * Math.min(devicePixelRatio, 2))); if (tela.width !== px) tela.width = tela.height = px; box.style.setProperty('--lato', `${lato.toFixed(0)}px`); arrivato = true; },
    disegna(q) {
      const x = unit(q / 0.93) * (N - 1), i = Math.floor(x), a = vicino(i); if (!a) return; const s = tela.width; ctx.globalAlpha = 1; ctx.drawImage(a, 0, 0, s, s);
      if (x > i && foto[i] && foto[i + 1]) { ctx.globalAlpha = x - i; ctx.drawImage(foto[i + 1], 0, 0, s, s); }
      marchio.style.opacity = unit((q - 0.9) / 0.08) * 0.86;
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
    misura(w, h, testo) { const m = w < 820, spazio = m ? h - BARRA - testo - 28 : h - BARRA; G = { h, w: Math.min(m ? w * 0.74 : w * 0.4, spazio * (m ? 0.9 : 0.72)), x: m ? w / 2 : w * 0.71, base: BARRA + spazio * (m ? 1 : 0.93) }; box.parentNode.style.setProperty('--fine', `${(BARRA + spazio).toFixed(0)}px`); },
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
