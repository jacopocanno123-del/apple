import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { SEDI } from './data.js';
import { intro } from './intro.js';
import { creaBirra, creaPanino, creaPorte, versabile, quanti } from './scene.js';
import { mio, premio } from './sconto.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, unit = (v) => Math.min(1, Math.max(0, v));
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
document.documentElement.classList.toggle('calmo', calmo);

/* ---------- navigazione ---------- */
const lenis = calmo ? null : new Lenis({ lerp: 0.12 });
const vai = (t) => { if (lenis) lenis.scrollTo(t, { duration: 1.1, offset: -72 }); else t.scrollIntoView(); };
const bar = $('.bar'), apri = $('.apri'), nav = (o) => { bar.classList.toggle('open', o); apri.setAttribute('aria-expanded', o); apri.textContent = o ? 'Chiudi' : 'Menu'; };
apri.onclick = () => nav(!bar.classList.contains('open')); addEventListener('keydown', (e) => e.key === 'Escape' && nav(false));
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const h = a.getAttribute('href').slice(1);
  e.preventDefault(); nav(false); if (a.dataset.sede) scegliSede(a.dataset.sede);
  if (h === 'main') { const m = $('main'); m.tabIndex = -1; return m.focus({ preventScroll: true }); }
  if (VISTE.includes(h) && !(h === 'prenota' && !$('#prenota').hidden)) {
    if (h === vista) return vai(0);
    document.documentElement.style.setProperty('--da', !a.classList.contains('porta') ? '50%' : h === 'birra' ? '25%' : '75%');
    return passa(h);
  }
  vai($('#' + h));
});

/* ---------- la home: all'ingresso il bicchiere si riempie e il panino si compone, poi ogni metà risponde al passaggio ---------- */
const porte = creaPorte($('.p-birra .scatto'), $('.p-burger .scatto')), home = { da: null, nata: performance.now(), apri: 0, su: false, versa: 0 };
$('.p-burger').addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && (home.su = true)); $('.p-burger').addEventListener('pointerleave', () => (home.su = false));
$('.p-birra').addEventListener('pointerenter', (e) => { const n = performance.now(); if (e.pointerType === 'mouse' && !calmo && home.da && n - home.da > 3000 && n > home.versa) home.versa = n + 3200; });
function disegnaHome(now) {
  if (vista !== 'home' || scrollY > innerHeight) return;
  if (home.attesa) { porte.birra(0); porte.burger(0, 0); return; }
  if (home.da == null) { if (!calmo && !versabile() && now - home.nata < 6000) { porte.birra(0); porte.burger(0, 0); return; } home.da = now; home.fatto = home.fattoH = ''; }
  const t = calmo ? 1 : unit((now - home.da - 150) / 2600), m = 3200 - (home.versa - now), svuota = m < 400, mesce = m < 3200 ? (svuota ? 1 - m / 400 : unit((m - 400) / 2700)) : t; home.apri += ((home.su ? 1 : 0) - home.apri) * (1 - (1 - morbo) ** 0.4); if (home.apri < 0.002) home.apri = 0;
  const fb = `${mesce} ${quanti()}`, fh = `${t} ${home.apri.toFixed(3)}`; // ogni metà si ridisegna solo quando cambia lei
  if (fb !== home.fatto) { home.fatto = fb; porte.birra(mesce, svuota); } if (fh !== home.fattoH) { home.fattoH = fh; porte.burger(t, home.apri); }
}

/* ---------- il racconto della home: tre foto e una parola che gira ---------- */
const storia = { el: $('.storia'), foto: $$('.scatti picture'), img: $$('.scatti img'), parole: $$('.ruota span'), righe: $$('.righe p'), tacche: $$('.tacche i'), a: 0, h: 1, q: null };
const morbido = (v) => { v = unit(v); return v * v * (3 - 2 * v); };
let morbo = 1; // quanto ci si avvicina allo scroll in questo fotogramma: stesso effetto a 60 e a 120 Hz
const insegui = (da, a) => (da == null || Math.abs(a - da) < 0.0003 ? a : da + (a - da) * morbo);
function racconta(y, H) {
  if (vista === 'home' && !calmo) { const p = unit(y / H), e = $('.scelta'); if (p !== storia.p) { storia.p = p; e.style.transform = p ? `scale(${(1 - 0.07 * p).toFixed(4)})` : ''; e.style.opacity = p ? (1 - 0.65 * p).toFixed(3) : ''; } } // la scelta arretra mentre il racconto le sale sopra
  if (vista !== 'home' || calmo || y < storia.a - H * 1.1 || y > storia.a + storia.h + H * 1.1) return;
  const q = (y - storia.a) / storia.h; storia.q = insegui(storia.q, q); if (storia.q === storia.visto) return; storia.visto = storia.q; const x = storia.q * 3;
  for (let i = 0; i < 3; i++) {
    const entra = i ? morbido((x - i + 0.28) / 0.5) : 1, esce = i < 2 ? morbido((x - i - 0.72) / 0.5) : 0; // la foto dopo sale come un sipario, quella prima arretra
    storia.foto[i].style.transform = `translate3d(0,${((1 - entra) * 100).toFixed(2)}%,0)`; storia.foto[i].style.visibility = entra > 0 && esce < 1 ? '' : 'hidden'; storia.img[i].style.transform = `translate3d(0,${((1 - entra) * -82 - esce * 12).toFixed(2)}%,0) scale(${(1.22 - 0.16 * unit((x - i + 0.6) / 1.6)).toFixed(4)})`;
    storia.parole[i].style.transform = `translateY(${((1 - entra) * 115 - esce * 125).toFixed(1)}%)`; const o = Math.min(i ? unit((entra - 0.55) / 0.45) : 1, unit(1 - esce / 0.45)); storia.righe[i].style.opacity = o; storia.righe[i].style.transform = `translateY(${((1 - entra) * 24 - esce * 24).toFixed(1)}px)`;
    storia.tacche[i].style.setProperty('--v', unit(x - i).toFixed(3));
  }
}

/* ---------- le viste: la home fa scegliere, ogni scelta ha il suo percorso ---------- */
const VISTE = ['home', 'birra', 'hamburger', 'menu', 'prenota']; let vista = '';
const TITOLI = { birra: 'Scegli la tua birra', hamburger: 'Scegli il tuo hamburger' };
const daHash = () => { const h = location.hash.slice(1).replace('apertura-', ''); return VISTE.includes(h) ? h : 'home'; };
function entra(v, nuova) {
  vista = v; document.documentElement.dataset.vista = v; if (nuova) try { history.pushState(null, '', '#' + v); } catch { /* resta com'è */ }
  $$('[data-in]').forEach((s) => (s.hidden = !s.dataset.in.split(' ').includes(v))); home.da = null;
  $$('#nav a').forEach((a) => (a.getAttribute('href') === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  $('#titolo-carta').textContent = TITOLI[v] || 'Il menù'; $('#cerca').value = ''; mostra({ k: v === 'birra' ? 'bere' : 'cibo', q: '', s: null });
  if (lenis) { lenis.resize(); lenis.scrollTo(0, { immediate: true, force: true }); } scrollTo(0, 0); misura();
  if (nuova) { const m = $('main'); m.tabIndex = -1; m.focus({ preventScroll: true }); if (!calmo && !document.startViewTransition) m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350 }); }
}
// il passaggio tra una vista e l'altra: la scelta si avvicina e lascia il posto alla scena, senza scatti
function passa(v) { if (calmo || !document.startViewTransition) return entra(v, true); const t = document.startViewTransition(() => entra(v, true)); t.ready.catch(() => {}); t.finished.catch(() => {}); }
addEventListener('popstate', () => entra(daHash())); history.scrollRestoration = 'manual';

/* ---------- menù: una sezione alla volta, oppure i risultati della ricerca. Nei percorsi si vedono solo le sezioni della scelta ---------- */
const SOLO = { birra: /-(birre-alla-spina|in-bottiglia-e-lattina|senza-glutine|analcoliche)$/, hamburger: /-hamburger[a-z-]*$/ };
const st = { c: 'faenza', k: 'cibo', q: '', s: null };
function mostra(n) {
  Object.assign(st, n); if (n.c || n.k) st.s = n.s ?? null;
  $$('[data-set]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.set === st.c)); $$('button[data-kind]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === st.k));
  const q = st.q.trim().toLowerCase(); let tot = 0, altrove = 0;
  $$('.carta').forEach((c) => {
    const qui = c.dataset.c === st.c && c.dataset.k === st.k; c.hidden = !qui; if (c.dataset.c !== st.c) return;
    const ss = $$('.fogli section', c), aperta = q ? null : (qui && ss.find((s) => s.id === st.s)) || ss.find((s) => /-(hamburger|birre-alla-spina)$/.test(s.id)) || ss[0];
    ss.forEach((s) => { const t = $('h3', s).textContent.toLowerCase().includes(q); let k = 0; $$('li', s).forEach((l) => { const ok = !q || t || l.textContent.toLowerCase().includes(q); l.hidden = !ok; k += ok; }); s.hidden = q ? !k : s !== aperta; if (qui) tot += k; else altrove += k; });
    $$('.salti button', c).forEach((b) => { b.setAttribute('aria-pressed', b.dataset.sez === aperta?.id); b.hidden = !!SOLO[vista] && !SOLO[vista].test(b.dataset.sez); }); const barra = $('.salti', c), su = $('[aria-pressed=true]', barra); barra.hidden = !!q;
    if (qui && su) barra.scrollLeft = su.offsetLeft - (barra.clientWidth - su.offsetWidth) / 2;
  });
  $('.menu').classList.toggle('cercando', !!q);
  const v = $('#vuoto'); v.replaceChildren();
  if (q && !tot) { v.append(`Niente “${st.q.trim()}” qui. `); if (altrove) { const b = el('button', 'btn', `Guarda in ${st.k === 'cibo' ? 'Bere' : 'Mangiare'} (${altrove})`); b.type = 'button'; b.onclick = () => mostra({ k: st.k === 'cibo' ? 'bere' : 'cibo' }); v.append(b); } }
}
$$('[data-set]').forEach((b) => (b.onclick = () => { mostra({ c: b.dataset.set }); scegliSede(b.dataset.set); })); $$('button[data-kind]').forEach((b) => (b.onclick = () => mostra({ k: b.dataset.kind })));
$$('[data-sez]').forEach((b) => (b.onclick = () => mostra({ s: b.dataset.sez }))); $('#cerca').oninput = (e) => mostra({ q: e.target.value });

/* ---------- le due scene guidate dallo scroll ---------- */
const scene = [{ el: $('#scena-birra'), ...creaBirra($('#scena-birra .vista')) }, { el: $('#scena-burger'), ...creaPanino($('#scena-burger .vista'), $('.strati')) }];
let prenotaY = 1e9, inizioDock = 0;
function misura() {
  if (vista === 'home') { porte.misura(); home.fatto = home.fattoH = ''; storia.a = storia.el.getBoundingClientRect().top + scrollY; storia.h = Math.max(1, storia.el.offsetHeight - $('.palco').offsetHeight); storia.visto = null; }
  for (const s of scene) { if (s.el.hidden) continue; const p = $('.pin', s.el); s.a = s.el.getBoundingClientRect().top + scrollY; s.h = Math.max(1, s.el.offsetHeight - p.offsetHeight); const alti = calmo ? 250 : Math.max($('.intro', s.el).offsetHeight, $('.suo', s.el).offsetHeight) + 21; /* su telefono la figura finisce sempre sopra il testo */ s.misura(p.clientWidth, calmo ? Math.max(540, innerHeight) : p.clientHeight, alti); s.visto = -1; }
  const qui = scene.find((s) => !s.el.hidden); inizioDock = qui ? qui.a + qui.h + innerHeight * 0.6 : vista === 'home' ? storia.a + (calmo ? 0 : storia.h + innerHeight * 0.5) : innerHeight * 0.2; // mai sopra le animazioni
  prenotaY = $('#prenota').hidden ? 1e9 : $('#prenota').getBoundingClientRect().top + scrollY;
}
const mostraBlocco = (e, o) => { e.style.opacity = o; e.style.visibility = o > 0.01 ? '' : 'hidden'; };
scene.forEach((s) => { $('.invito', s.el).onclick = () => lenis?.scrollTo(s.a + s.h, { duration: 4.5, easing: (t) => t }); }); // chi tocca l'invito vede l'animazione da sola
$('.ancora').onclick = () => { scene[0].auto = { da: performance.now(), y: scrollY }; };
let prima = 0; const TAU = matchMedia('(hover: none)').matches ? 75 : 45;
function giro(now) {
  morbo = 1 - Math.exp(-Math.min(100, now - prima) / TAU); prima = now;
  lenis?.raf(now); const y = scrollY, H = innerHeight; disegnaHome(now); racconta(y, H);
  for (const s of scene) {
    if (s.el.hidden) { s.q = s.auto = null; continue; } s.carica(); if (y > s.a + s.h + H * 1.1) continue;
    const q = calmo ? 1 : unit((y - s.a) / s.h); s.q = insegui(s.q, q); // un filo di inerzia, anche col dito
    if (s.auto) { // "Ne voglio un'altra": il bicchiere si svuota e si riempie da solo, finché non si scorre
      const t = now - s.auto.da; if (t < 4600 && Math.abs(y - s.auto.y) < 30) { s.disegna(t < 600 ? 1 - Math.max(0, t) / 600 : unit((t - 600) / 4000), t < 600); continue; }
      s.q = t < 4600 ? unit((t - 600) / 4000) : q; s.auto = null; s.visto = -1;
    }
    if (s.q !== s.visto || s.nuovo?.()) { s.visto = s.q; s.disegna(s.q); if (!calmo) { mostraBlocco($('.intro', s.el), unit((0.34 - s.q) / 0.1)); mostraBlocco($('.suo', s.el), unit((s.q - 0.46) / 0.1)); mostraBlocco($('.invito', s.el), unit(1 - s.q * 22)); } }
  }
  $('.dock').classList.toggle('on', vista !== 'prenota' && y > inizioDock && y < prenotaY - H * 0.8);
  requestAnimationFrame(giro);
}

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
  $('.c-buono').hidden = !b; $('.sconto').hidden = !!b; if (b) $('.c-buono').textContent = `Sconto del 10%, codice ${b.codice}` + (s.wa ? '' : '. Mostralo al locale.');
  $('.solo-faenza').hidden = !s.wa; $('.c-err').textContent = '';
  const a = $('#invia'); if (s.wa) a.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg>Manda la richiesta su WhatsApp'; else a.textContent = 'Continua e conferma';
  a.href = s.wa ? `https://wa.me/${s.wa}?text=${encodeURIComponent(`Ciao! Vorrei prenotare a La Birreria ${s.nome}.\n${persone()}, ${quando}, ore ${pren.o}.\nNome: ${nome}${note ? `\nRichieste: ${note}` : ''}${b ? `\nHo lo sconto del 10%, codice ${b.codice}` : ''}`)}` : s.form;
  $('.c-nota').replaceChildren(s.wa ? 'Si apre WhatsApp con il messaggio già scritto: il tavolo è tuo quando il locale ti risponde. Oppure chiama il ' : 'Si apre il modulo di prenotazione del locale di Forlì, dove inserisci i tuoi dati. Oppure chiama il ', Object.assign(el('a', '', s.tel), { href: 'tel:' + s.num }), '.', ...(s.form && pren.o && +pren.o.slice(0, 2) < 19 ? [' La cucina apre alle 19:00.'] : []));
}
$('#invia').onclick = (e) => {
  if (!SEDI[pren.sede].wa) return; const manca = pren.g == null ? ['il giorno', '#giorni button'] : !pren.o ? ['l’ora', '#ore button:enabled'] : !$('#nome').value.trim() ? ['il tuo nome', '#nome'] : null;
  if (manca) { e.preventDefault(); $('.c-err').textContent = `Manca ${manca[0]}.`; $(manca[1])?.focus(); }
};
aggiorna();

$('.sconto').onclick = () => premio(() => aggiorna());

/* ---------- si parte ---------- */
entra(daHash()); requestAnimationFrame(giro);
const prepara = () => scene.forEach((s) => s.carica()); // dalla home si preparano già i due percorsi
if (document.readyState === 'complete') prepara(); else addEventListener('load', prepara);
new ResizeObserver(misura).observe($('main')); addEventListener('resize', misura); document.fonts?.ready.then(misura);

/* ---------- l'intro: solo quando si arriva sulla home, un tocco la salta ---------- */
{ const s = $('.sipario');
  if (calmo || vista !== 'home') s.remove();
  else { home.attesa = true; lenis?.stop(); intro(s, $('#logo path').getAttribute('d'), () => { home.attesa = false; home.da = null; home.nata = performance.now(); lenis?.start(); $('.scelta').animate([{ transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.16, 1, .3, 1)' }); }); }
}
