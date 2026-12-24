// Pezzi di HTML costruiti dai dati: servono al build, così menù e birre sono già nella pagina.
import menu from './menu.json' with { type: 'json' };
import { SEDI, ALLERGENI, PANINI, tono, medaglia } from './data.js';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const euro = (n) => n.toFixed(2).replace('.', ',') + ' €';
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const pulito = (s) => s.replace(/^"([^"]+)"/, '$1').replace(/^([A-ZÀ-Ý][^a-z]{4,})$/, (x) => x[0] + x.slice(1).toLowerCase());
const nomeBirra = (s) => s.replace(/MENEBREA/, 'MENABREA').toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, a, l) => a + l.toUpperCase());
const taglia = (s) => s.replace(/^(\d+) cl$/, (_, n) => (n / 100).toString() + ' L').replace(/^0\.(\d)0 L/, '0.$1 L').replace('.', ',');
const allerg = (a) => a?.length ? `<small class="al">Allergeni: ${a.map((n) => ALLERGENI[n]).join(', ')}</small>` : '';

// Quando il nome contiene già la spiegazione, la parte dopo i due punti o la parentesi va sotto.
const dividi = (x) => { const m = !x.d && x.n.length > 44 && x.n.match(/^([^:(]{4,48}?)\s*(?::\s*(.+)|\((.+)\))$/s); return m ? { ...x, n: m[1], d: (m[2] || m[3]).replace(/\s*\/\/\s*/g, ', ') } : x; };
const panino = (c, n) => { const i = PANINI.findIndex((p) => p.c[c] === n); return i < 0 ? '' : `<img class="foto" src="./panini/m${i}.webp" width="320" height="320" alt="" loading="lazy">`; };
const piatto = (y, f = '', x = dividi(y)) => `<li class="${f ? 'con' : ''}${x.no ? ' no' : ''}">${f}<div><h4>${esc(pulito(x.n))}${x.nuovo ? ' <em>novità</em>' : ''}${x.veg ? ' <em class="v">veg</em>' : ''}${x.gf ? ' <em>anche senza glutine</em>' : ''}</h4>${x.d ? `<p>${esc(x.d)}</p>` : ''}${x.doppia ? `<p>Doppia carne: + ${euro(x.doppia)}</p>` : ''}${allerg(x.a)}</div><b>${x.p != null ? euro(x.p) : (x.s || []).map(([k, p]) => `${k ? `<i>${esc(k)}</i> ` : ''}${euro(p)}`).join('<br>')}</b></li>`;
const SPINA = ['Alla spina', 'Novità e fuori menù', 'Birra del mese'];
const bicchiere = (b) => { const m = medaglia(b.n); return `<span class="bic"><img src="./bicchieri/${tono(b.tipo)}${m ? '' : '-logo'}.webp" width="432" height="810" alt="" loading="lazy">${m ? `<img class="marca" src="./birre/${m}.webp" width="340" height="340" alt="" loading="lazy">` : ''}</span>`; };
const birraRiga = (x) => `<li class="${SPINA.includes(x.g) ? 'con' : ''}${x.no ? ' no' : ''}">${SPINA.includes(x.g) ? bicchiere(x) : ''}<div><h4>${esc(nomeBirra(x.n))}${x.g === 'Birra del mese' ? ' <em>birra del mese</em>' : x.g === 'Novità e fuori menù' ? ' <em>novità</em>' : ''}${x.no ? ' <em>ora non disponibile</em>' : ''}</h4><p>${[x.tipo, x.da, x.vol != null && String(x.vol).replace('.', ',') + '% vol.'].filter(Boolean).map(esc).join(', ')}</p>${allerg(x.a)}</div><b>${x.s.map(([k, p, g]) => `<span><i>${esc(taglia(k))}${g ? ' giraffa' : ''}</i> ${euro(p)}</span>`).join('<br>')}</b></li>`;
const blocco = (id, t, righe, nota, varr, foto) => `<section id="${id}"><h3>${esc(t)}</h3>${nota ? `<p class="nota">${esc(nota)}</p>` : ''}<ul>${righe}</ul>${varr ? `<p class="nota">${varr.map(esc).join('. ')}</p>` : ''}${foto ? '<p class="nota">Le immagini sono dimostrative.</p>' : ''}</section>`;
export function menuHTML() {
  return Object.keys(menu).map((c) => {
    const m = menu[c], gr = [...new Set(m.birre.map((b) => b.g))].filter((g) => !SPINA.includes(g)), spina = m.birre.filter((b) => SPINA.includes(b.g));
    const parti = { cibo: m.food.map((s) => [s.t, s.v.map((v) => piatto(v, /^Hamburger/.test(s.t) ? panino(c, v.n) : '')).join(''), s.nota, s.var, /^Hamburger/.test(s.t)]), bere: [['Birre alla spina', spina.map(birraRiga).join(''), , , true], ...gr.map((g) => [g, m.birre.filter((b) => b.g === g).map(birraRiga).join('')]), ...m.altre.map((s) => [s.t.replace(/!$/, ''), s.v.map((v) => piatto(v)).join('')])] };
    return Object.entries(parti).map(([k, ss]) => `<div class="carta" data-c="${c}" data-k="${k}"${c === 'faenza' && k === 'cibo' ? '' : ' hidden'}><h3 class="sr">${k === 'cibo' ? 'Da mangiare' : 'Da bere'}, ${SEDI[c].nome}</h3><div class="salti" role="group" aria-label="Sezioni del menù">${ss.map(([t]) => `<button type="button" data-sez="${c}-${slug(t)}">${esc(t)}</button>`).join('')}</div><div class="fogli">${ss.map(([t, r, n, v, f]) => blocco(`${c}-${slug(t)}`, t, r, n, v, f)).join('')}</div></div>`).join('');
  }).join('');
}
export const ldJSON = () => JSON.stringify({ '@context': 'https://schema.org', '@graph': Object.values(SEDI).map((s) => ({ '@type': 'BarOrPub', name: `La Birreria ${s.nome}`, telephone: s.num, email: s.mail, address: { '@type': 'PostalAddress', streetAddress: s.via, postalCode: s.cap.slice(0, 5), addressLocality: s.nome, addressCountry: 'IT' }, openingHours: 'Mo-Su 18:00-02:00', image: 'anteprima.jpg', servesCuisine: ['Hamburger', 'Pinsa', 'Cucina romagnola', 'Birra artigianale'], acceptsReservations: true, sameAs: [s.ig, s.fb] })) });

// Le due righe della home, contate sulla carta: quante sono in ogni sede e da quale prezzo partono.
export function daHTML(cosa) {
  const di = (c) => (cosa === 'birra' ? menu[c].birre.filter((b) => SPINA.includes(b.g) && !b.no) : menu[c].food.filter((s) => /^Hamburger/.test(s.t)).flatMap((s) => s.v));
  const prezzi = Object.keys(menu).flatMap(di).flatMap((x) => (x.p != null ? [x.p] : x.s.map((s) => s[1])));
  return `<span>${Object.keys(menu).map((c) => `${di(c).length} a ${SEDI[c].nome}`).join(', ')}</span> <strong>da ${euro(Math.min(...prezzi))}</strong>`;
}
