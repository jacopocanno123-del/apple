import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import menu from './menu.json';
import { SEDI, PANINI, STRATI } from './data.js';
import { creaSpina } from './spina.js';
import { mio, passa } from './boccale.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, LW = () => document.documentElement.clientWidth, small = () => LW() < 820, unit = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t;
const euro = (n) => n.toFixed(2).replace('.', ',') + ' €';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

/* ---------- scorrimento ---------- */
const lenis = calmo ? null : new Lenis({ lerp: 0.11 });
const top = (e) => e.getBoundingClientRect().top + scrollY;
const vai = (t) => { if (lenis) lenis.scrollTo(t, { duration: 1.2 }); else t.scrollIntoView(); };
const bar = $('.bar'), apri = $('.apri'), nav = (o) => { bar.classList.toggle('open', o); apri.setAttribute('aria-expanded', o); apri.textContent = o ? 'Chiudi' : 'Menu'; };
apri.onclick = () => nav(!bar.classList.contains('open')); addEventListener('keydown', (e) => e.key === 'Escape' && nav(false));
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); nav(false); if (a.dataset.sede) scegliSede(a.dataset.sede); if (a.dataset.menu) { mostra({ k: 'cibo', q: '' }); $('#cerca').value = ''; return vai($(`#${st.c}-${a.dataset.menu}`) || $('#menu')); } if (a.dataset.kind) mostra({ k: a.dataset.kind }); vai(t); if (a.classList.contains('skip')) { t.tabIndex = -1; t.focus(); }
});

/* ---------- sede e menù ---------- */
const st = { c: 'faenza', k: 'cibo', q: '' };
function mostra(n) {
  Object.assign(st, n);
  $$('[data-set]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.set === st.c)); $$('button[data-kind]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === st.k));
  $$('.spine').forEach((u) => (u.hidden = u.dataset.c !== st.c));
  const q = st.q.trim().toLowerCase(); let tot = 0, altrove = 0;
  $$('.carta').forEach((c) => {
    const qui = c.dataset.c === st.c && c.dataset.k === st.k; c.hidden = !qui; if (c.dataset.c !== st.c) return;
    $$('.fogli section', c).forEach((s) => { const t = $('h3', s).textContent.toLowerCase().includes(q); let k = 0; $$('li', s).forEach((l) => { const ok = !q || t || l.textContent.toLowerCase().includes(q); l.hidden = !ok; k += ok; }); s.hidden = !k; $(`.salti a[href="#${s.id}"]`, c).hidden = !k; if (qui) tot += k; else altrove += k; });
  });
  const v = $('#vuoto'); v.replaceChildren();
  if (q && !tot) { v.append(`Niente “${st.q.trim()}” qui. `); if (altrove) { const b = el('button', 'btn', `Guarda in ${st.k === 'cibo' ? 'Bere' : 'Mangiare'} (${altrove})`); b.type = 'button'; b.onclick = () => mostra({ k: st.k === 'cibo' ? 'bere' : 'cibo' }); v.append(b); } }
  misura();
}
$$('[data-set]').forEach((b) => (b.onclick = () => { mostra({ c: b.dataset.set }); })); $$('button[data-kind]').forEach((b) => (b.onclick = () => mostra({ k: b.dataset.kind })));
$('#cerca').oninput = (e) => mostra({ q: e.target.value });
$$('.frecce button').forEach((b) => (b.onclick = () => { const u = $('.spine:not([hidden])'); u.scrollBy({ left: +b.dataset.v * u.clientWidth * 0.75, behavior: calmo ? 'auto' : 'smooth' }); }));

/* ---------- hamburger ---------- */
const voci = (c) => menu[c].food.filter((s) => /^Hamburger/.test(s.t)).flatMap((s) => s.v);
for (const p of PANINI) p.voce = Object.fromEntries(Object.entries(p.c).map(([c, n]) => [c, voci(c).find((x) => x.n === n)]));
let scelto = -1, panino = null;
const lista = $('.lista'), scheda = $('.scheda');
PANINI.forEach((p, i) => { const b = el('button', p.veg ? 'veg' : '', p.t); b.type = 'button'; b.setAttribute('role', 'radio'); b.onclick = () => prendi(i); b.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + PANINI.length) % PANINI.length; prendi(n); lista.children[n].focus(); } }; lista.append(b); });
const presa = $('.presa'), foto = (i) => './panini/' + i + '.webp';
function servi(i, verso) { // il nuovo panino cade al posto di quello vecchio
  const n = Object.assign(new Image(), { src: foto(i), alt: `Hamburger ${PANINI[i].t}`, width: 1100, height: 1100, draggable: false, decoding: 'async' }), via = presa.querySelector('img:not(.via)');
  if (!via) { n.loading = 'lazy'; presa.append(n); return; }
  const metti = () => { if (scelto !== i) return; presa.querySelectorAll('img').forEach((x) => { x.classList.add('via'); setTimeout(() => x.remove(), calmo ? 0 : 260); }); if (verso) n.className = 'cade'; presa.append(n); };
  n.decode().then(metti, metti); for (const j of [i + 1, i - 1]) new Image().src = foto((j + PANINI.length) % PANINI.length);
}
function prendi(i, cade = true) {
  if (i === scelto) return; scelto = i; const p = PANINI[i], [[, a]] = Object.entries(p.voce), cc = Object.keys(p.voce);
  [...lista.children].forEach((b, j) => { b.setAttribute('aria-checked', i === j); b.tabIndex = i === j ? 0 : -1; });
  if (cade) { const b = lista.children[i]; lista.scrollTo({ left: b.offsetLeft - (lista.clientWidth - b.offsetWidth) / 2, behavior: calmo ? 'auto' : 'smooth' }); }
  $('h3', scheda).textContent = p.t; $('.ing', scheda).textContent = a.d;
  const pr = [...new Set(cc.map((c) => p.voce[c].p))]; $('.dove', scheda).replaceChildren(el('b', '', pr.map(euro).join(' / ')), ` ${cc.length > 1 ? 'a Faenza e a Forlì' : 'solo a ' + SEDI[cc[0]].nome}`);
  servi(i, cade);
}

/* il panino smontato: uno strato per immagine, dal basso verso l'alto */
const torre = $('.torre'), etichette = $('#etichette'), ALTI = STRATI.reduce((s, x) => s + x[3], 0);
const strati = STRATI.map(([k, nome, w, h, z], i) => { const o = Object.assign(new Image(), { src: `./panini/s-${k}.webp`, alt: '', width: w, height: h, decoding: 'async' }); o.style.zIndex = STRATI.length - i; torre.append(o); const l = nome ? el('li', i % 2 ? 'dx' : 'sx', nome) : null; if (l) etichette.append(l); const sotto = STRATI.slice(i + 1).reduce((s, x) => s + x[3], 0); return { o, l, w, h, z, sotto }; });
let T = { w0: 1 };
function smonta(y) {
  const q = unit((y - S.a) / S.ah), e0 = unit((q - 0.1) / 0.5), e = e0 * e0 * (3 - 2 * e0), firma = e.toFixed(4) + T.w0 + H; if (firma === smonta.f) return; smonta.f = firma;
  const f = (T.alto / T.w1 - 0.455) / (ALTI / 1000 - 0.455), hf = (mix(strati[0].z, strati[0].sotto * f, e) + 455) / 1000; // altezza della pila per ogni pixel di larghezza
  const w = Math.min(mix(T.w0, T.w1, e), T.alto / hf), cx = mix(0.5, T.x1, e) * LW(), base = mix(T.c0, T.c1, e) * H + (hf * w) / 2, oy = etichette.getBoundingClientRect().top - torre.getBoundingClientRect().top;
  for (const s of strati) { const giu = (mix(s.z, s.sotto * f, e) / 1000) * w, sw = (s.w / 1000) * w, sh = (s.h / 1000) * w, x = cx - sw / 2, top = base - giu - sh; s.o.style.transform = `translate(${x.toFixed(1)}px,${top.toFixed(1)}px) scale(${(sw / s.w).toFixed(4)})`; if (s.l) { s.l.style.transform = `translateY(${(top + sh * 0.52 - oy).toFixed(1)}px) translateY(-50%)`; s.l.style.opacity = unit(e * 3.4 - 1.4 - (s.sotto / ALTI) * 0.9); } }
  etichette.classList.toggle('on', e > 0.3); etichette.style.setProperty('--r', `${(cx + w * 0.55 - LW() / 2).toFixed(0)}px`);
}

/* pose del panino lungo la pagina */
let apertura = 'birra', spina = null;
let K = [], fine = 1e9, yaw = 0, yawV = 0, H = innerHeight, S = {};
function misura() {
  H = innerHeight; const m = small(), a = top($('.strati')), ah = $('.strati').offsetHeight - H, b = top($('.panini')), bh = $('.panini').offsetHeight - H;
  const P = (y, o) => ({ y, p: { x: 0, y: 0, w: 0.4, tilt: 0.2, yaw: 0, ...o } }), chiuso = m ? { y: 0, w: 0.79 } : { y: 0.25, w: Math.min(0.31, (0.56 * H) / LW()) };
  K = [P(0, chiuso), P(a - H * 0.35, { ...chiuso, yaw: 1.4 }), P(a + H * 0.2, { ...chiuso, yaw: 1.6 })];
  fine = a - H; S = { a, ah, b }; T = m ? { w0: LW() * 0.82, w1: Math.min(LW() * 0.56, H * 0.25), x1: 0.31, alto: H * 0.62, c0: 0.5, c1: 0.5 } : { w0: Math.min(LW() * 0.36, H * 0.66), w1: H * 0.36, x1: 0.5, alto: H * 0.84, c0: 0.53, c1: 0.53 };
  if (apertura === 'birra') { const q = top($('.poi')); K.splice(0, 1, P(q - H, { ...chiuso, y: chiuso.y + 2, yaw: -1.2 }), P(q, chiuso)); /* sale insieme alla sua sezione */ }
  if (apertura === 'birra' && LW() < 700) { const pal = $('.palco'), h = pal.offsetHeight, piede = $('.hero .piede').offsetHeight + 40, l = $('.hero h1').getBoundingClientRect().bottom - pal.getBoundingClientRect().top, lato = Math.max(LW(), (h - piede - l) / 0.93); $('#spina').style.cssText = `--lato:${lato.toFixed(0)}px;--giu:${(piede - lato * 0.035).toFixed(0)}px`; } else $('#spina').style.cssText = '';
  if (panino) panino.resize(LW(), H);
}
const apre = $('.apre'), canvas = $('#burger');
function giro(now) {
  lenis?.raf(now); const y = scrollY, dopo = y - fine;
  let i = 0; while (i < K.length - 2 && y > K[i + 1].y) i++; const A = K[i], B = K[i + 1], t = unit((y - A.y) / Math.max(1, B.y - A.y)), e = t * t * (3 - 2 * t);
  const p = {}; for (const k in A.p) p[k] = mix(A.p[k], B.p[k], e); if (dopo > 0) p.y -= (2 * dopo) / H;
  if (panino) {
    const via = Math.abs(p.y) > 2; if (via !== giro.via) canvas.style.visibility = (giro.via = via) ? 'hidden' : 'visible';
    if (!via) { if (tira == null) { yaw += yawV; yawV *= 0.94; } p.yaw += yaw + (calmo ? 0 : Math.sin(now / 2600) * 0.12); panino.pose(p, now); }
  }
  if (y > S.a - H * 1.2 && y < S.b) smonta(y);
  const sv = apertura === 'birra' ? 1 : unit((0.74 - y / H) / 0.2); if (sv !== giro.sv) { giro.sv = sv; const q = $('.hero .piede'); q.style.opacity = sv; q.style.visibility = sv ? '' : 'hidden'; } bar.classList.toggle('via', y < H * 0.45); const dopo3d = y > top0.birre - 30, giu = y > giro.y + 1 ? true : y < giro.y - 1 ? false : giro.giu; giro.y = y; giro.giu = giu;
  apre.classList.toggle('no', y > H * 0.45 || bar.classList.contains('open')); bar.classList.toggle('solida', dopo3d); bar.classList.toggle('su', dopo3d && !bar.classList.contains('open') && (giu || (y > top0.menu - 90 && y < top0.live))); $('.dock').classList.toggle('on', y > H * 0.9 && y < top0.prenota - H * 0.8);
  requestAnimationFrame(giro);
}
const top0 = { birre: 1e9, menu: 1e9, live: 1e9, prenota: 1e9 }; const rimisura = () => { misura(); top0.birre = top($('.birre')); top0.menu = top($('.menu')); top0.live = top($('.live')); top0.prenota = top($('.prenota')); };
new ResizeObserver(rimisura).observe($('main')); addEventListener('resize', rimisura);

/* si gira con il dito o il mouse */
let tira = null;
for (const z of [$('.hero'), $('.poi')]) {
  z.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button')) return; tira = e.clientX; });
  z.addEventListener('pointermove', (e) => { if (tira == null) return; yawV = (e.clientX - tira) * 0.009; yaw += yawV; tira = e.clientX; });
}
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, () => (tira = null));
/* i panini della carta si sfogliano trascinando */
let da = null; presa.addEventListener('pointerdown', (e) => { da = e.clientX; presa.setPointerCapture(e.pointerId); });
presa.addEventListener('pointerup', (e) => { const d = da == null ? 0 : e.clientX - da; da = null; if (Math.abs(d) > 36) prendi((scelto + (d < 0 ? 1 : -1) + PANINI.length) % PANINI.length); });
presa.addEventListener('pointercancel', () => (da = null));

/* ---------- prenotazione ---------- */
const pren = { sede: 'faenza', n: 2, g: null, o: null };
const oggi = new Date(); const giorni = Array.from({ length: 21 }, (_, i) => new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate() + i, 12)); const ORE = Array.from({ length: 11 }, (_, i) => `${18 + (i >> 1)}:${i % 2 ? '30' : '00'}`);
const gg = (d, o) => d.toLocaleDateString('it-IT', o), chip = (box, testo, v, k, nome) => { const b = el('button'); b.type = 'button'; b.append(...[testo].flat()); if (nome) b.setAttribute('aria-label', nome); b.onclick = () => { pren[k] = v; aggiorna(); }; b.v = v; box.append(b); };
for (let n = 1; n <= 10; n++) chip($('#quanti'), n < 10 ? String(n) : '10 o più', n, 'n', n === 1 ? '1 persona' : n < 10 ? `${n} persone` : '10 o più persone');
giorni.forEach((d, i) => chip($('#giorni'), [el('span', '', i === 0 ? 'oggi' : i === 1 ? 'domani' : gg(d, { weekday: 'short' })), el('b', '', d.getDate()), el('span', '', gg(d, { month: 'short' }))], i, 'g', gg(d, { weekday: 'long', day: 'numeric', month: 'long' })));
ORE.forEach((o) => chip($('#ore'), o, o, 'o'));
$$('[name=sede]').forEach((r) => (r.onchange = () => { pren.sede = r.value; aggiorna(); })); ['nome', 'note'].forEach((i) => ($('#' + i).oninput = aggiorna));
function scegliSede(s) { pren.sede = s; $('#s-' + s).checked = true; aggiorna(); }
const persone = () => (pren.n === 1 ? '1 persona' : pren.n === 10 ? '10 o più persone' : pren.n + ' persone');
function aggiorna() {
  const s = SEDI[pren.sede], ora = new Date(), tardi = (o) => pren.g === 0 && +o.split(':')[0] * 60 + +o.split(':')[1] <= ora.getHours() * 60 + ora.getMinutes();
  if (pren.o && tardi(pren.o)) pren.o = null;
  for (const [id, k] of [['quanti', 'n'], ['giorni', 'g'], ['ore', 'o']]) for (const b of $('#' + id).children) { b.setAttribute('aria-pressed', b.v === pren[k]); if (k === 'o') b.disabled = tardi(b.v); }
  const quando = pren.g == null ? '' : gg(giorni[pren.g], { weekday: 'long', day: 'numeric', month: 'long' }), b = mio(), nome = $('#nome').value.trim(), note = $('#note').value.trim();
  $('.c-dove').textContent = `La Birreria ${s.nome}`; $('.c-quando').textContent = quando ? quando + (pren.o ? `, ore ${pren.o}` : '') : 'Scegli giorno e ora'; $('.c-chi').textContent = persone();
  $('.c-buono').hidden = !b; if (b) $('.c-buono').textContent = `Sconto del 10%, codice ${b.codice}` + (s.wa ? '' : '. Mostralo al locale.');
  $('.solo-faenza').hidden = !s.wa; $('.c-err').textContent = '';
  const a = $('#invia'); a.textContent = s.wa ? 'Manda la richiesta su WhatsApp' : 'Continua e conferma';
  a.href = s.wa ? `https://wa.me/${s.wa}?text=${encodeURIComponent(`Ciao! Vorrei prenotare a La Birreria ${s.nome}.\n${persone()}, ${quando}, ore ${pren.o}.\nNome: ${nome}${note ? `\nRichieste: ${note}` : ''}${b ? `\nHo lo sconto del 10%, codice ${b.codice}` : ''}`)}` : s.form;
  $('.c-nota').replaceChildren(s.wa ? 'Si apre WhatsApp con il messaggio già scritto: il tavolo è tuo quando il locale ti risponde. Oppure chiama il ' : 'Si apre il modulo di prenotazione del locale di Forlì, dove inserisci i tuoi dati. Oppure chiama il ', Object.assign(el('a', '', s.tel), { href: 'tel:' + s.num }), '.', ...(s.form && pren.o && +pren.o.slice(0, 2) < 19 ? [' La cucina apre alle 19:00.'] : []));
}
$('#invia').onclick = (e) => {
  if (!SEDI[pren.sede].wa) return; const manca = pren.g == null ? ['il giorno', '#giorni button'] : !pren.o ? ['l’ora', '#ore button:enabled'] : !$('#nome').value.trim() ? ['il tuo nome', '#nome'] : null;
  if (manca) { e.preventDefault(); $('.c-err').textContent = `Manca ${manca[0]}.`; $(manca[1])?.focus(); }
};
aggiorna();

/* ---------- il boccale del 10% ---------- */
const libero = () => !$('dialog[open]') && !bar.classList.contains('open') && !/INPUT/.test(document.activeElement?.tagName) && scrollY < top0.prenota - H * 0.6 && document.visibilityState === 'visible';
const preso = (prenota) => { aggiorna(); if (prenota) vai($('#prenota')); };
if (!mio()) { const prova = () => { if (libero()) passa(preso); else if (!mio()) setTimeout(prova, 2500); }; setTimeout(prova, 11000); }
if (location.hash === '#boccale') passa(preso);

/* ---------- due aperture da confrontare ---------- */
let attesa = null;
function caricaPanino() { // il panino 3D arriva dopo il video, così la birra parte subito
  return (attesa ||= import('./burger.js').then(({ creaBurger }) => creaBurger(canvas, { small: small(), url: './3d/hamburger.json', cade: scrollY < H && !calmo && apertura === 'hamburger' })).catch((e) => {
    console.warn('3D non disponibile', e); document.documentElement.classList.add('no3d'); const i = Object.assign(new Image(), { id: 'riserva', src: foto(1), alt: '' }); canvas.after(i); // al suo posto, l'immagine
    return { resize() {}, pose: ({ x, y, w }) => { i.style.width = `${w * 128}vw`; i.style.transform = `translate(-50%,-56%) translate(${x * 50}vw,${y * 50}vh)`; } };
  }).then((b) => { panino = b; rimisura(); document.documentElement.classList.add('ready'); }));
}
function apriCon(quale, sposta) {
  apertura = quale; document.documentElement.classList.toggle('birra', quale === 'birra'); $$('[data-ap]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.ap === quale)); giro.sv = null;
  if (sposta) { if (lenis) lenis.scrollTo(0, { immediate: true }); else scrollTo(0, 0); }
  rimisura(); lenis?.resize(); 
  if (quale !== 'birra') return caricaPanino();
  if (!spina) { spina = creaSpina($('#spina'), { small: LW() < 700, calmo }); spina.quandoPieno((si) => $('.ancora').classList.toggle('on', si && !calmo)); }
  spina.versa().finally(caricaPanino);
}
$$('[data-ap]').forEach((b) => (b.onclick = () => { try { history.replaceState(null, '', '#apertura-' + b.dataset.ap); } catch { /* resta com'è */ } apriCon(b.dataset.ap, true); }));
$('.ancora').onclick = () => spina.versa();
const daHash = () => location.hash.match(/^#apertura-(birra|hamburger)$/)?.[1]; addEventListener('hashchange', () => { const q = daHash(); if (q && q !== apertura) apriCon(q, true); });

/* ---------- si parte ---------- */
prendi(0, false); mostra({}); apriCon(daHash() || 'birra');
requestAnimationFrame(giro);
document.fonts?.ready.then(rimisura);
