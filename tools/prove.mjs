// Prove dei percorsi veri: node tools/prove.mjs (con vite preview attivo)
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), URL = process.env.URL || 'http://localhost:4173/'; let ko = 0;
const ok = (c, t, x = '') => { if (!c) ko++; console.log(c ? 'ok ' : 'NO ', t, x); };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const apri = async (o, u = URL) => { const c = await b.newContext({ locale: 'it-IT', ...o }), p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(String(e))); p.on('requestfailed', (r) => p.errs.push(r.url())); p.on('response', (r) => r.status() >= 400 && p.errs.push(r.status() + ' ' + r.url())); await p.goto(u); return p; };
const phone = { viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true };
await Promise.all([
  (async () => { // prenotazione a Faenza con lo sconto
    const p = await apri({ viewport: { width: 1280, height: 760 }, reducedMotion: 'reduce' }, URL + '#boccale'); await p.waitForSelector('.boccale'); await p.click('.boccale'); const cod = await p.textContent('.codice'); ok(/^LB-[A-Z2-9]{5}$/.test(cod), 'boccale, codice', cod); await p.click('.premio .rosso');
    await p.click('#invia'); ok((await p.textContent('.c-err')).includes('giorno'), 'avvisa se manca il giorno'); await p.click('#quanti button:nth-child(4)'); await p.click('#giorni button:nth-child(3)'); await p.click('#ore button:nth-child(6)'); await p.click('#invia'); ok((await p.textContent('.c-err')).includes('nome'), 'avvisa se manca il nome'); await p.fill('#nome', 'Prova'); await p.fill('#note', 'Tavolo fuori');
    const h = await p.getAttribute('#invia', 'href'), t = decodeURIComponent(h.split('text=')[1]); ok(h.startsWith('https://wa.me/393382827542?') && t.includes('4 persone') && t.includes('20:30') && t.includes(cod) && t.includes('Tavolo fuori'), 'messaggio WhatsApp', JSON.stringify(t));
    await p.click('label:has(#s-forli)'); ok((await p.getAttribute('#invia', 'href')).startsWith('https://forms2.pienissimo.com/'), 'Forlì apre Pienissimo'); await p.reload(); ok((await p.textContent('.c-buono')).includes(cod), 'codice ricordato'); ok(!p.errs.length, 'nessun errore', p.errs.join());
  })(),
  (async () => { // menù e ricerca
    const p = await apri({ viewport: { width: 1280, height: 760 }, reducedMotion: 'reduce' }), vis = () => p.$$eval('.carta:not([hidden]) li:not([hidden])', (l) => l.length); await p.waitForTimeout(500);
    ok(await vis() === 93, 'Faenza cibo 93'); await p.click('.menu [data-set=forli]'); ok(await vis() === 68, 'Forlì cibo 68'); await p.click('[data-kind=bere]'); ok(await vis() === 122, 'Forlì bere 122', await vis()); await p.fill('#cerca', 'guinness'); ok(await vis() >= 1, 'cerca guinness'); await p.fill('#cerca', 'tagliata'); ok(await p.isVisible('#vuoto button'), 'propone l’altra carta'); await p.click('#vuoto button'); ok(await vis() > 0, 'trova tagliata', await vis());
    await p.fill('#cerca', ''); const ids = await p.$$eval('[id]', (e) => e.map((x) => x.id)); ok(new Set(ids).size === ids.length, 'id unici'); ok(await p.$$eval('a[href^="#"]', (a) => a.every((x) => document.querySelector(x.getAttribute('href')))), 'ancore valide'); ok(await p.$$eval('h1', (h) => h.length) === 1, 'un solo H1');
    for (const w of [360, 700, 820, 1024, 1920]) { await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(150); ok(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'larghezza ' + w); }
  })(),
  (async () => { // tutti i panini, peso della pagina
    const p = await apri(phone); let kb = 0; await p.waitForSelector('html.ready'); await p.waitForTimeout(2500); kb = await p.evaluate(() => performance.getEntriesByType('resource').reduce((s, r) => s + r.encodedBodySize, performance.getEntriesByType('navigation')[0].encodedBodySize) / 1024); ok(kb < 3000, 'primo caricamento KB (non compressi dal server)', Math.round(kb));
    ok(await p.evaluate(() => document.querySelectorAll('.lista button').length) === 15, '15 hamburger'); await p.evaluate(() => scrollTo(0, document.querySelector('.panini').offsetTop + 100)); await p.waitForTimeout(800); const nomi = [];
    for (let i = 0; i < 15; i++) { await p.evaluate((i) => document.querySelectorAll('.lista button')[i].click(), i); await p.waitForTimeout(120); nomi.push(await p.$eval('.scheda', (s) => s.querySelector('h3').textContent + ' ' + s.querySelector('.dove').textContent)); } console.log('   ' + nomi.join(' | ')); ok(nomi.every((n) => /\d+,\d\d €/.test(n)), 'ogni panino ha il prezzo'); ok(!p.errs.length, 'nessun errore', p.errs.join());
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.click('.apri'); await p.waitForTimeout(400); await p.screenshot({ path: process.argv[2] + '/menu-aperto.jpg', type: 'jpeg' }); ok(await p.isVisible('#nav a'), 'menu telefono');
  })(),
]);
// a parte: con troppe pagine 3D insieme il processore si satura
await (async () => { // le due aperture
    const p = await apri({ viewport: { width: 1280, height: 760 } }); await p.waitForSelector('html.spillata', { state: 'attached' }); ok(await p.isVisible('.motto') && await p.isVisible('#spina'), 'apre con la birra'); await p.waitForSelector('.ancora.on', { timeout: 40000 }); ok(true, 'il bicchiere si riempie'); await p.click('.ancora'); await p.waitForFunction(() => !document.querySelector('.ancora.on')); ok(true, 'ne versa un’altra');
    await p.click('[data-ap=hamburger]'); ok(!(await p.isVisible('.motto')) && !(await p.isVisible('.poi')) && (await p.evaluate(() => location.hash)) === '#apertura-hamburger', 'passa all’hamburger'); await p.reload(); ok(!(await p.isVisible('.motto')), 'il link diretto apre l’hamburger'); await p.click('[data-ap=birra]'); ok(await p.isVisible('.motto'), 'torna alla birra'); ok(!p.errs.length, 'nessun errore', p.errs.join());
  })();
const L = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722; }, K = (a, c) => { const [x, y] = [L(a), L(c)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const [n, a, c, m] of [['bianco su rosso', '#ffffff', '#d63a20', 4.5], ['inchiostro su ambra', '#1a1a12', '#f5a51b', 4.5], ['schiuma su verde', '#fff3d6', '#12382a', 4.5], ['rosso su schiuma (titoli)', '#d63a20', '#fff3d6', 3], ['allergeni', '#5b5540', '#fff3d6', 4.5]]) ok(K(a, c) >= m, 'contrasto ' + n, K(a, c).toFixed(2));
await b.close(); console.log(ko ? `${ko} DA SISTEMARE` : 'tutto a posto'); process.exit(ko ? 1 : 0);
