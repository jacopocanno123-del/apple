import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import menu from './menu.json';
import { SEDI, PANINI, STRATI } from './data.js';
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
let scelto = 0, panino = null, montato = '';
const monta = (k, cade) => { if (!panino || montato === k) return; montato = k; panino.build(PANINI[k].s, cade && !calmo); };
const lista = $('.lista'), scheda = $('.scheda');
PANINI.forEach((p, i) => { const b = el('button', p.veg ? 'veg' : '', p.t); b.type = 'button'; b.setAttribute('role', 'radio'); b.onclick = () => prendi(i); b.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + PANINI.length) % PANINI.length; prendi(n); lista.children[n].focus(); } }; lista.append(b); });
function prendi(i, cade = true) {
  scelto = i; const p = PANINI[i], [[, a]] = Object.entries(p.voce), cc = Object.keys(p.voce);
  [...lista.children].forEach((b, j) => { b.setAttribute('aria-checked', i === j); b.tabIndex = i === j ? 0 : -1; });
  if (cade) { const b = lista.children[i]; lista.scrollTo({ left: b.offsetLeft - (lista.clientWidth - b.offsetWidth) / 2, behavior: calmo ? 'auto' : 'smooth' }); }
  $('h3', scheda).textContent = p.t; $('.ing', scheda).textContent = a.d;
  const pr = [...new Set(cc.map((c) => p.voce[c].p))]; $('.dove', scheda).replaceChildren(el('b', '', pr.map(euro).join(' / ')), ` ${cc.length > 1 ? 'a Faenza e a Forlì' : 'solo a ' + SEDI[cc[0]].nome}`);
  yaw = 0; if (cade) monta(i, true);
}

/* etichette del panino smontato */
const ordine = PANINI[0].s, etichette = $('#etichette'), nomi = ordine.map((k, i) => { if (!STRATI[k]) return null; const l = el('li', '', STRATI[k]); l.dataset.i = i; return l; });
etichette.append(...nomi.filter(Boolean).reverse()); nomi.filter(Boolean).forEach((l, i) => l.classList.add(i % 2 ? 'dx' : 'sx'));

/* pose del panino lungo la pagina */
const C = { ambra: [245, 165, 27], verde: [18, 56, 42], pomodoro: [214, 58, 32], schiuma: [255, 243, 214] };
let apertura = 'birra', spina = null, onda = $('.onda');
let K = [], fine = 0, yaw = 0, yawV = 0, H = innerHeight, S = {};
function misura() {
  H = innerHeight; const m = small(), a = top($('.strati')), ah = $('.strati').offsetHeight - H, b = top($('.panini')), bh = $('.panini').offsetHeight - H;
  const P = (y, c, o) => ({ y, c, p: { x: 0, y: 0, w: 0.4, open: 0, tall: 0.6, tilt: 0.2, yaw: 0, roll: 0, vero: 0, ...o } });
  const chiuso = m ? { y: 0.0, w: 0.79 } : { y: 0.3, w: Math.min(0.31, (0.56 * H) / LW()) }, aperto = m ? { x: -0.34, y: 0.05, w: 0.5, open: 1, tall: 0.62, tilt: 0.3 } : { y: 0.1, w: 0.3, open: 1, tall: 0.8, tilt: 0.28 }, sc = m ? { x: 0, y: -0.04, w: 0.62, tilt: 0.24 } : { x: 0, y: 0.08, w: Math.min(0.31, (0.62 * H) / LW()), tilt: 0.24 };
  K = [P(0, C.ambra, { ...chiuso, y: m ? 0 : 0.25, vero: 1 }), P(a - H * 0.35, C.ambra, { ...chiuso, vero: 1, yaw: 0.9 }), P(a + ah * 0.12, C.verde, { ...chiuso, w: m ? 0.7 : 0.34, yaw: 1.5 }), P(a + ah * 0.6, C.verde, { ...aperto, yaw: 2.6 }), P(a + ah * 0.95, C.verde, { ...aperto, yaw: 3.3 }), P(b - H * 0.1, C.pomodoro, { ...sc, yaw: 4.6 }), P(b + bh, C.pomodoro, { ...sc, yaw: 5.2 })];
  fine = b + bh; S = { a, ah, b }; giro.rifai = true;
  if (apertura === 'birra') { const q = top($('.poi')), su = { ...chiuso, y: -3, vero: 1 }; K.splice(0, 1, P(0, C.verde, su), P(H * 1.2, C.verde, su), P(H * 1.21, C.ambra, su), P(q - H * 0.08, C.ambra, { ...chiuso, y: m ? 0 : 0.27, vero: 1 }), P(q + H * 0.02, C.ambra, { ...chiuso, y: m ? 0 : 0.27, vero: 1 })); }
  if (spina && apertura === 'birra') { const pal = $('.palco'), h = pal.offsetHeight, piede = $('.hero .piede').offsetHeight, l = $('.hero h1').getBoundingClientRect().bottom - pal.getBoundingClientRect().top, g = m ? { x: 0.5, base: 1 - (piede + 46) / h, alto: Math.min(0.62, (h - piede - 46 - l - 14) / h) } : { x: 0.735, base: 0.945, alto: 0.83 }, d = spina.misura(LW(), h, g); $('.hero').style.setProperty('--ax', `${d.x + d.r * 1.15}px`); }
  if (panino) panino.resize(LW(), H);
}
const apre = $('.apre'), ground = $('.ground'), canvas = $('#burger'); let bg = '', dol = scrollY, etOn = null;
function giro(now) {
  lenis?.raf(now); const y = scrollY, dopo = y - fine; dol = y;
  let i = 0; while (i < K.length - 2 && y > K[i + 1].y) i++; const A = K[i], B = K[i + 1], t = unit((y - A.y) / Math.max(1, B.y - A.y)), e = t * t * (3 - 2 * t);
  const p = {}; for (const k in A.p) p[k] = mix(A.p[k], B.p[k], e); if (dopo > 0) p.y -= (2 * dopo) / H;
  const c = `rgb(${A.c.map((v, j) => Math.round(mix(v, B.c[j], unit(t * 1.6 - 0.3)))).join()})`; if (c !== bg) ground.style.backgroundColor = bg = c;
  if (apertura === 'birra') {
    const s = unit((y / H - 0.3) / 0.85), su = s > 0 && y < H * 1.22; if (su !== giro.su) onda.style.visibility = (giro.su = su) ? 'visible' : 'hidden';
    if (su) { onda.style.transform = `translateY(${((1 - s) * (H + 130)).toFixed(1)}px)`; [...onda.children].forEach((n, j) => (n.style.transform = `translateX(${(Math.sin(now / 1400 + j * 2 + s * 5) * 70).toFixed(1)}px)`)); }
    if (spina && y < H * 1.2 && (!calmo || giro.rifai)) { giro.rifai = false; const ok = spina.disegna(now); if (ok !== giro.ok) $('.ancora').classList.toggle('on', (giro.ok = ok)); }
  }
  if (panino) {
    const via = dopo > H * 1.1; if (via !== giro.via) panino.hide((giro.via = via));
    if (!via) {
      monta(y > S.b - H * 0.75 ? scelto : 0, y > S.b - H * 0.5); if (!tira) { yaw += yawV; yawV *= 0.94; }
      p.yaw += p.y < -2.5 ? 0 : yaw + (calmo ? 0 : Math.sin(now / 2600) * 0.12); /* fuori schermo: fermo, non si ridisegna */ panino.pose(p, now);
      const vedi = p.open > 0.12 && y < S.b - H * 0.3; if (vedi !== etOn) etichette.classList.toggle('on', (etOn = vedi));
      if (vedi) { const q = panino.anchors(); const o = etichette.getBoundingClientRect(), r = panino.edge() + (small() ? 4 : 0) - LW() * 0.5; nomi.forEach((l, j) => { if (!l || !q[j]) return; l.style.transform = `translateY(${(q[j].y - o.top).toFixed(1)}px) translateY(-50%)`; l.style.opacity = unit((p.open * ordine.length - (ordine.length - j) * 0.55) * 1.4); }); etichette.style.setProperty('--r', `${r.toFixed(0)}px`); }
    }
  }
  const sv = apertura === 'birra' ? 1 : unit((0.74 - y / H) / 0.2); if (sv !== giro.sv) { giro.sv = sv; const q = $('.hero .piede'); q.style.opacity = sv; q.style.visibility = sv ? '' : 'hidden'; } bar.classList.toggle('via', y < H * 0.45); const dopo3d = y > top0.birre - 30, giu = y > giro.y + 1 ? true : y < giro.y - 1 ? false : giro.giu; giro.y = y; giro.giu = giu;
  bar.classList.toggle('scura', y > S.a - H * 0.02 || (apertura === 'birra' && y < H * 1.08)); apre.classList.toggle('no', y > H * 0.45 || bar.classList.contains('open')); bar.classList.toggle('solida', dopo3d); bar.classList.toggle('su', dopo3d && !bar.classList.contains('open') && (giu || (y > top0.menu - 90 && y < top0.live))); $('.dock').classList.toggle('on', y > H * 0.9 && y < top0.prenota - H * 0.8);
  requestAnimationFrame(giro);
}
const top0 = { birre: 1e9, menu: 1e9, live: 1e9, prenota: 1e9 }; const rimisura = () => { misura(); top0.birre = top($('.birre')); top0.menu = top($('.menu')); top0.live = top($('.live')); top0.prenota = top($('.prenota')); };
new ResizeObserver(rimisura).observe($('main')); addEventListener('resize', rimisura);

/* si gira con il dito o il mouse */
let tira = null; const presa = $('.presa');
presa.addEventListener('pointerdown', (e) => { tira = e.clientX; presa.setPointerCapture(e.pointerId); });
presa.addEventListener('pointermove', (e) => { if (tira == null) return; yawV = (e.clientX - tira) * 0.009; yaw += yawV; tira = e.clientX; });
for (const x of ['pointerup', 'pointercancel']) presa.addEventListener(x, () => (tira = null));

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
function apriCon(quale, sposta) {
  apertura = quale; document.documentElement.classList.toggle('birra', quale === 'birra'); $$('[data-ap]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.ap === quale)); giro.sv = null;
  if (sposta) { if (lenis) lenis.scrollTo(0, { immediate: true }); else scrollTo(0, 0); }
  rimisura(); lenis?.resize(); const via = () => { if (calmo) spina.pieno(); else spina.versa(); };
  if (quale === 'birra') { if (spina) via(); else attesa ||= import('./spina.js').then(({ creaSpina }) => { spina = creaSpina($('#spina'), { small: small() }); rimisura(); via(); document.documentElement.classList.add('spillata'); }).catch((e) => console.warn('spina non disponibile', e)); }
}
$$('[data-ap]').forEach((b) => (b.onclick = () => { try { history.replaceState(null, '', '#apertura-' + b.dataset.ap); } catch { /* resta com'è */ } apriCon(b.dataset.ap, true); }));
$('.ancora').onclick = () => (calmo ? spina?.pieno() : spina?.versa(true));
const daHash = () => location.hash.match(/^#apertura-(birra|hamburger)$/)?.[1]; addEventListener('hashchange', () => { const q = daHash(); if (q && q !== apertura) apriCon(q, true); });

/* ---------- si parte ---------- */
prendi(0, false); mostra({}); apriCon(daHash() || 'birra');
import('./burger.js').then(({ createBurger }) => { const b = createBurger(canvas, { small: small() }), giu = scrollY < H && !calmo && apertura === 'hamburger';
  // in apertura si aspetta il panino della foto, al massimo 6 secondi; se non arriva resta quello costruito
  const v = b.vero('./3d/hamburger.json', giu).catch((e) => console.warn('modello non caricato', e)), via = () => { if (panino) return; panino = b; rimisura(); monta(0, false); document.documentElement.classList.add('ready'); };
  if (scrollY > H || apertura === 'birra') via(); else Promise.race([v, new Promise((r) => setTimeout(r, 6000))]).then(via); }).catch((e) => { console.warn('3D non disponibile', e); document.documentElement.classList.add('ready', 'no3d'); });
requestAnimationFrame(giro);
document.fonts?.ready.then(rimisura);
