// Legge le pagine del menù salvate in data/*.md e scrive src/menu.json. Nessun prezzo è scritto a mano.
// node tools/build_menu.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const EMO = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F3FB}-\u{1F3FF}]/gu;
const clean = (s) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\\/g, '').replace(EMO, '').replace(/[‬​\u00a0]/g, ' ').replace(/\s+/g, ' ').trim();
const PRICE = /€\s*\.?\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*€/;
const num = (s) => { const m = s.match(PRICE); return m ? +(m[1] ?? m[2]).replace(',', '.') : null; };
const ALL = /\(\s*\.?((?:\d{1,2}[.\s]*)+)\)/;
const lines = (f) => readFileSync(`data/${f}.md`, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('!['));

function name(raw) {
  const o = {}; let s = clean(raw.replace(/^- /, ''));
  const a = s.match(ALL); if (a) { o.a = [...new Set(a[1].split(/[.\s]+/).filter(Boolean).map(Number))].filter((n) => n < 15); s = s.replace(ALL, ' '); }
  if (/NOVIT/i.test(s)) { o.nuovo = 1; s = s.replace(/NOVIT[ÁA']+/gi, ''); }
  if (/🌿|🍃/u.test(raw)) o.veg = 1;
  if (/NON DISPONIBILE/i.test(s)) { o.no = 1; s = s.replace(/(MOMENTANEAMENTE )?NON DISPONIBILE/i, ''); }
  o.n = s.replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').replace(/\s+([,:.])/g, '$1').trim();
  return o;
}
function food(f) {
  const out = []; let sec, it, skip = false;
  for (const l of lines(f)) {
    if (/ELENCO DEGLI ALLERGENI/.test(l)) break;
    if (l.startsWith('### ')) {
      const t = clean(l.slice(4)).replace(/\s*Chiedi allo staff.*$/i, '').replace(/^\(.*\)$/, '');
      it = null; skip = false;
      if (!t) { sec.nota = clean(l.slice(4)).replace(/^\(|\)$/g, ''); continue; }
      if (/^200 grammi/.test(t)) { sec.nota = t; continue; }
      if (/^\(/.test(t)) { sec.nota = t.replace(/^\(|\)$/g, ''); continue; }
      out.push(sec = { t: /^FUORI MEN/.test(t) ? 'Fuori menù' : t, v: [] }); continue;
    }
    if (!sec) continue;
    if (/^Variazioni|^Aggiunte/.test(l)) { skip = true; continue; }
    if (l.startsWith('- ')) { skip = false; it = name(l); sec.v.push(it); continue; }
    if (skip) { (sec.var ||= []).push(clean(l)); continue; }
    if (!it) { if (/\*\*|^[A-Z .]+$|^aglio/.test(l)) continue; sec.nota = [sec.nota, clean(l)].filter(Boolean).join('. '); continue; }
    if (/GLUTEN FREE/i.test(l) && /^\\?\*/.test(l)) { it.gf = 1; continue; }
    if (/^Doppia Carne/i.test(l)) { it.doppia = num(l); continue; }
    if (/^\\?\+|^DISPONIBILITA|^NB:|^PIZZA$|^BRUSCH|^DA COND|^Dolci fuori|^🗓/u.test(l)) { (sec.var ||= []).push(clean(l)); if (!/^\\?\+/.test(l)) it = null; continue; }
    const p = num(l);
    if (p != null && it.p == null) { it.p = p; if (/GLUTEN FREE/i.test(l)) it.gf = 1; const x = l.match(/\/\/\s*(.+)$/); if (x) it.d = [it.d, clean(x[1])].filter(Boolean).join('. '); }
    else if (p == null) it.d = [it.d, clean(l)].filter(Boolean).join(' ');
  }
  return out;
}
function drink(f) {
  const L = lines(f), birre = [], altre = []; let sec = { t: '' }, group = 'Alla spina', b = null, it = null;
  const isProd = (s) => /^-?\s*PRODUZIONE\s*:|^Produzione\s*:/i.test(s);
  L.forEach((l, i) => {
    if (/^Resta sempre/.test(l)) { b = it = null; sec = null; } if (!sec) return;
    const h = l.startsWith('### ') ? clean(l.slice(4)) : null;
    if (/BIRRA DEL MESE/i.test(l)) { group = 'Birra del mese'; return; }
    if (/^BIRRE ALLA SPINA|^### Birre alla Spina/i.test(l)) { group = 'Alla spina'; b = null; return; }
    if (/^###.*NOVITA/i.test(l)) { group = 'Novità e fuori menù'; return; }
    if (h && /^Birre.*(bottiglia|lattina)/i.test(h)) { group = /GLUTEN/i.test(h) ? 'Senza glutine' : /ALCOHOL/i.test(h) ? 'Analcoliche' : 'In bottiglia e lattina'; b = null; sec = { t: h, birre: 1 }; return; }
    if (isProd(l)) { // il nome sta nelle righe subito sopra
      if (!(b && b.open)) { let j = i - 1, nm = clean(L[j].replace(/^(### |- )/, '')); if (/^PILS$/.test(nm)) nm = clean(L[j - 1].replace(/^(### |- )/, '')) + ' ' + nm; b = { ...name(nm), g: group, s: [] }; birre.push(b); }
      b.open = 0; b.da = clean(l.replace(/^-?\s*produzione\s*:\s*/i, '')); it = null; return;
    }
    if (h) { b = null; it = null; if (!isProd(L[i + 1] || '')) { sec = { t: h, v: [] }; altre.push(sec); } return; }
    if (sec.birre && l.startsWith('- ') && !/^- (IBU|Formato|Colore)/i.test(l)) { b = { ...name(l), g: group, s: [], open: 1 }; birre.push(b); return; }
    if (b) {
      let m;
      if (m = l.match(/^Tipologia\s*:\s*(.+)/i)) b.tipo = clean(m[1]);
      else if (m = l.match(/^Gradazione\s*:?\s*([\d.,]+)/i)) b.vol = +m[1].replace(',', '.');
      else if (m = l.match(/^Descrizione\s*:\s*(.+)/i)) b.d = clean(m[1]);
      else if (m = l.match(/^Formato\s*:\s*(.+)/i)) b.f = clean(m[1]);
      else if (/^(Colore|IBU)/i.test(l)) { /* non usati */ }
      else if (num(l) != null) { const sz = l.match(/^([\d.,]+)\s*(cl|l)\b/i); if (/NON DISPONIBILE/i.test(l)) b.no = 1; b.s.push([sz ? sz[1].replace(',', '.') + ' L' : /^Beer Spritz/.test(l) ? 'Beer Spritz' : b.f || '', num(l), ...(/giraffa/.test(l) ? ['giraffa'] : [])]); }
      else if (b.open && !b.da) b.da = clean(l);
      else if (b.d && !/^\(/.test(l)) b.d += ' ' + clean(l);
      return;
    }
    if (!sec.v) return;
    if (l.startsWith('- ')) { it = name(l); sec.v.push(it); return; }
    if (it) { const p = num(l); if (p != null) { (it.s ||= []).push(...clean(l).split(' - ').map((x) => [x.replace(PRICE, '').trim(), num(x)]).filter((x) => x[1] != null)); } else it.d = [it.d, clean(l)].filter(Boolean).join(' '); }
  });
  for (const x of birre) delete x.open;
  return { birre, altre: altre.filter((s) => s.v.length) };
}
const menu = {}; const bad = [];
for (const c of ['faenza', 'forli']) {
  menu[c] = { food: food(c + '-food'), ...drink(c + '-drink') };
  for (const s of menu[c].food) for (const x of s.v) if (x.p == null) bad.push(`${c} / ${s.t} / ${x.n}`);
  for (const x of menu[c].birre) if (!x.s.length) bad.push(`${c} / birra / ${x.n}`);
  for (const s of menu[c].altre) for (const x of s.v) if (!x.s) bad.push(`${c} / ${s.t} / ${x.n}`);
}
writeFileSync('src/menu.json', JSON.stringify(menu));
for (const c in menu) { console.log('\n#', c); for (const s of menu[c].food) console.log(' ', s.t, s.v.length, s.nota ? `[${s.nota}]` : ''); console.log('  BIRRE', menu[c].birre.map((b) => `${b.n} (${b.g}, ${b.da}, ${b.tipo}, ${b.vol}%, ${b.s.map((z) => z.join(' ')).join(' | ')})`).join('\n    ')); for (const s of menu[c].altre) console.log('  ', s.t, s.v.length); }
console.log('\nsenza prezzo:', bad);
