import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { SEDI } from './data.js';
import { creaBirra, creaPanino } from './scene.js';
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
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); nav(false); if (a.dataset.sede) scegliSede(a.dataset.sede);
  if (a.dataset.kind) { $('#cerca').value = ''; mostra({ k: a.dataset.kind, q: '', s: null }); }
  vai(t); if (a.classList.contains('skip')) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
});

/* ---------- menù: una sezione alla volta, oppure i risultati della ricerca ---------- */
const st = { c: 'faenza', k: 'cibo', q: '', s: null };
function mostra(n) {
  Object.assign(st, n); if (n.c || n.k) st.s = n.s ?? null;
  $$('[data-set]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.set === st.c)); $$('button[data-kind]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === st.k));
  const q = st.q.trim().toLowerCase(); let tot = 0, altrove = 0;
  $$('.carta').forEach((c) => {
    const qui = c.dataset.c === st.c && c.dataset.k === st.k; c.hidden = !qui; if (c.dataset.c !== st.c) return;
    const ss = $$('.fogli section', c), aperta = q ? null : (qui && ss.find((s) => s.id === st.s)) || ss.find((s) => /-(hamburger|birre-alla-spina)$/.test(s.id)) || ss[0];
    ss.forEach((s) => { const t = $('h3', s).textContent.toLowerCase().includes(q); let k = 0; $$('li', s).forEach((l) => { const ok = !q || t || l.textContent.toLowerCase().includes(q); l.hidden = !ok; k += ok; }); s.hidden = q ? !k : s !== aperta; if (qui) tot += k; else altrove += k; });
    $$('.salti button', c).forEach((b) => b.setAttribute('aria-pressed', b.dataset.sez === aperta?.id)); const barra = $('.salti', c), su = $('[aria-pressed=true]', barra); barra.hidden = !!q;
    if (qui && su) barra.scrollLeft = su.offsetLeft - (barra.clientWidth - su.offsetWidth) / 2;
  });
  $('.menu').classList.toggle('cercando', !!q);
  const v = $('#vuoto'); v.replaceChildren();
  if (q && !tot) { v.append(`Niente “${st.q.trim()}” qui. `); if (altrove) { const b = el('button', 'btn', `Guarda in ${st.k === 'cibo' ? 'Bere' : 'Mangiare'} (${altrove})`); b.type = 'button'; b.onclick = () => mostra({ k: st.k === 'cibo' ? 'bere' : 'cibo' }); v.append(b); } }
}
$$('[data-set]').forEach((b) => (b.onclick = () => mostra({ c: b.dataset.set }))); $$('button[data-kind]').forEach((b) => (b.onclick = () => mostra({ k: b.dataset.kind })));
$$('[data-sez]').forEach((b) => (b.onclick = () => mostra({ s: b.dataset.sez }))); $('#cerca').oninput = (e) => mostra({ q: e.target.value });

/* ---------- le due scene guidate dallo scroll ---------- */
const birra = { el: $('#scena-birra'), ...creaBirra($('#scena-birra .vista')) }, burger = { el: $('#scena-burger'), ...creaPanino($('#scena-burger .vista'), $('.strati')) };
const intro = $('.intro'), giu = el('p', 'giu'); intro.append(giu);
let scene = [birra, burger], fineScene = 0, prenotaY = 1e9;
function misura() {
  for (const s of scene) { const p = $('.pin', s.el); s.a = s.el.getBoundingClientRect().top + scrollY; s.h = Math.max(1, s.el.offsetHeight - p.offsetHeight); s.misura(p.clientWidth, calmo ? Math.max(540, innerHeight) : p.clientHeight); s.visto = -1; }
  const u = scene[1]; fineScene = u.a + u.h; prenotaY = $('.prenota').getBoundingClientRect().top + scrollY;
}
const mostraBlocco = (e, o) => { e.style.opacity = o; e.style.visibility = o > 0.01 ? '' : 'hidden'; };
function giro(now) {
  lenis?.raf(now); const y = scrollY, H = innerHeight;
  scene.forEach((s, i) => {
    if (y > s.a - 2.5 * H) s.carica();
    if (y < s.a - H * 1.1 || y > s.a + s.h + H * 1.1) return;
    const q = calmo ? 1 : unit((y - s.a) / s.h); s.q = s.q == null || Math.abs(q - s.q) < 0.0004 ? q : s.q + (q - s.q) * 0.25; // un filo di inerzia, anche col dito
    if (s.q !== s.visto || s.nuovo?.()) { s.visto = s.q; s.disegna(s.q); if (!i && !calmo) { mostraBlocco(intro, unit((0.34 - s.q) / 0.1)); mostraBlocco($('.suo', s.el), unit((s.q - 0.46) / 0.1)); giu.style.opacity = unit(1 - s.q * 25); } }
  });
  $('.dock').classList.toggle('on', y > H * 0.7 && y < prenotaY - H * 0.8);
  requestAnimationFrame(giro);
}
function apriCon(quale, sposta) {
  scene = quale === 'birra' ? [birra, burger] : [burger, birra]; $('.scene').append(scene[0].el, scene[1].el);
  $$('.suo').forEach((e) => e.removeAttribute('style')); $('.testo', scene[0].el).prepend(intro); giu.textContent = quale === 'birra' ? 'Scorri e versa la birra ↓' : 'Scorri e componi l’hamburger ↓';
  $$('[data-ap]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.ap === quale));
  if (sposta) { if (lenis) lenis.scrollTo(0, { immediate: true }); else scrollTo(0, 0); } misura(); lenis?.resize();
}
$$('[data-ap]').forEach((b) => (b.onclick = () => { try { history.replaceState(null, '', '#apertura-' + b.dataset.ap); } catch { /* resta com'è */ } apriCon(b.dataset.ap, true); }));
const daHash = () => location.hash.match(/^#apertura-(birra|hamburger)$/)?.[1]; addEventListener('hashchange', () => { const q = daHash(); if (q) apriCon(q, true); });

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
  const a = $('#invia'); a.textContent = s.wa ? 'Manda la richiesta su WhatsApp' : 'Continua e conferma';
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
mostra({}); apriCon(daHash() || 'birra'); requestAnimationFrame(giro);
new ResizeObserver(misura).observe($('main')); addEventListener('resize', misura); document.fonts?.ready.then(misura);
