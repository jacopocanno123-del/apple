// Pezzi di HTML costruiti dai dati: servono al build, così menù e birre sono già nella pagina.
import menu from './menu.json' with { type: 'json' };
import { SEDI, ALLERGENI, tono, medaglia } from './data.js';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const euro = (n) => n.toFixed(2).replace('.', ',') + ' €';
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const pulito = (s) => s.replace(/^"([^"]+)"/, '$1').replace(/^([A-ZÀ-Ý][^a-z]{4,})$/, (x) => x[0] + x.slice(1).toLowerCase());
const nomeBirra = (s) => s.replace(/MENEBREA/, 'MENABREA').toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, a, l) => a + l.toUpperCase());
const taglia = (s) => s.replace(/^(\d+) cl$/, (_, n) => (n / 100).toString() + ' L').replace(/^0\.(\d)0 L/, '0.$1 L').replace('.', ',');
const allerg = (a) => a?.length ? `<small class="al">Allergeni: ${a.map((n) => ALLERGENI[n]).join(', ')}</small>` : '';

// Quando il nome contiene già la spiegazione, la parte dopo i due punti o la parentesi va sotto.
const dividi = (x) => { const m = !x.d && x.n.length > 44 && x.n.match(/^([^:(]{4,48}?)\s*(?::\s*(.+)|\((.+)\))$/s); return m ? { ...x, n: m[1], d: (m[2] || m[3]).replace(/\s*\/\/\s*/g, ', ') } : x; };
const piatto = (y, x = dividi(y)) => `<li${x.no ? ' class="no"' : ''}><div><h4>${esc(pulito(x.n))}${x.nuovo ? ' <em>novità</em>' : ''}${x.veg ? ' <em class="v">veg</em>' : ''}${x.gf ? ' <em>anche senza glutine</em>' : ''}</h4>${x.d ? `<p>${esc(x.d)}</p>` : ''}${x.doppia ? `<p>Doppia carne: + ${euro(x.doppia)}</p>` : ''}${allerg(x.a)}</div><b>${x.p != null ? euro(x.p) : (x.s || []).map(([k, p]) => `${k ? `<i>${esc(k)}</i> ` : ''}${euro(p)}`).join('<br>')}</b></li>`;
const birraRiga = (x) => `<li${x.no ? ' class="no"' : ''}><div><h4>${esc(x.n)}${x.no ? ' <em>ora non disponibile</em>' : ''}</h4><p>${[x.tipo, x.da, x.vol != null && String(x.vol).replace('.', ',') + '% vol.'].filter(Boolean).map(esc).join(', ')}</p>${allerg(x.a)}</div><b>${x.s.map(([k, p, g]) => `<i>${esc(taglia(k))}${g ? ' giraffa' : ''}</i> ${euro(p)}`).join('<br>')}</b></li>`;
const blocco = (id, t, righe, nota, varr) => `<section id="${id}"><h3>${esc(t)}</h3>${nota ? `<p class="nota">${esc(nota)}</p>` : ''}<ul>${righe}</ul>${varr ? `<p class="nota">${varr.map(esc).join('. ')}</p>` : ''}</section>`;
export function menuHTML() {
  return Object.keys(menu).map((c) => {
    const m = menu[c], gr = [...new Set(m.birre.map((b) => b.g))];
    const parti = { cibo: m.food.map((s) => [s.t, s.v.map((v) => piatto(v)).join(''), s.nota, s.var]), bere: [...gr.map((g) => [g === 'Alla spina' ? 'Birre alla spina' : g, m.birre.filter((b) => b.g === g).map(birraRiga).join('')]), ...m.altre.map((s) => [s.t.replace(/!$/, ''), s.v.map((v) => piatto(v)).join('')])] };
    return Object.entries(parti).map(([k, ss]) => `<div class="carta" data-c="${c}" data-k="${k}"${c === 'faenza' && k === 'cibo' ? '' : ' hidden'}><h3 class="sr">${k === 'cibo' ? 'Da mangiare' : 'Da bere'}, ${SEDI[c].nome}</h3><nav class="salti" aria-label="Sezioni del menù">${ss.map(([t]) => `<a href="#${c}-${slug(t)}">${esc(t)}</a>`).join('')}</nav><div class="fogli">${ss.map(([t, r, n, v]) => blocco(`${c}-${slug(t)}`, t, r, n, v)).join('')}</div></div>`).join('');
  }).join('');
}
const bicchiere = (c) => `<img class="vetro" src="./bicchieri/${c}.webp" width="432" height="810" alt="" loading="lazy">`;
export const birreHTML = () => Object.keys(menu).map((c) => `<ul class="spine" data-c="${c}" tabindex="0" aria-label="Birre alla spina a ${SEDI[c].nome}"${c === 'faenza' ? '' : ' hidden'}>${menu[c].birre.filter((b) => ['Alla spina', 'Novità e fuori menù', 'Birra del mese'].includes(b.g)).map((b) => `<li><div class="bic">${bicchiere(tono(b.tipo))}${medaglia(b.n) ? `<img class="marca" src="./birre/${medaglia(b.n)}.webp" width="340" height="340" alt="" loading="lazy"${medaglia(b.n) === 'nice' ? ' style="border-radius:0;box-shadow:none;object-fit:contain"' : ''}>` : ''}</div><h3>${esc(nomeBirra(b.n))}</h3><p class="tipo">${esc(b.tipo)}, ${String(b.vol).replace('.', ',')}%${b.g !== 'Alla spina' ? `<em>${b.g === 'Birra del mese' ? 'birra del mese' : 'novità'}</em>` : ''}</p><dl>${b.s.map(([k, p, g]) => `<div><dt>${esc(taglia(k))}${g ? ' giraffa' : ''}</dt><dd>${euro(p)}</dd></div>`).join('')}</dl></li>`).join('')}</ul>`).join('');
export const ldJSON = () => JSON.stringify({ '@context': 'https://schema.org', '@graph': Object.values(SEDI).map((s) => ({ '@type': 'BarOrPub', name: `La Birreria ${s.nome}`, telephone: s.num, email: s.mail, address: { '@type': 'PostalAddress', streetAddress: s.via, postalCode: s.cap.slice(0, 5), addressLocality: s.nome, addressCountry: 'IT' }, openingHours: 'Mo-Su 18:00-02:00', image: 'anteprima.jpg', servesCuisine: ['Hamburger', 'Pinsa', 'Cucina romagnola', 'Birra artigianale'], acceptsReservations: true, sameAs: [s.ig, s.fb] })) });
