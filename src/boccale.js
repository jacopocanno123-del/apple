// Il boccale che scivola sul bancone: chi lo prende ha il 10%.
const CASA = 'lb-buono', el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
export const buono = () => { try { return JSON.parse(localStorage.getItem(CASA)); } catch { return null; } };
let mano = null; export const mio = () => mano || buono();
const FIGURA = `<svg viewBox="0 0 150 160" aria-hidden="true"><path d="M104 56h14a17 17 0 0 1 17 17v32a17 17 0 0 1-17 17h-14" fill="none" stroke="#fff6e0" stroke-width="11"/><path d="M22 38h84l-6 108a8 8 0 0 1-8 7H36a8 8 0 0 1-8-7z" fill="#f5a51b"/><path d="M22 38h84l-6 108a8 8 0 0 1-8 7H78z" fill="#d97f0c" opacity=".55"/><g fill="#fff6e0" opacity=".8"><circle cx="44" cy="128" r="3"/><circle cx="58" cy="104" r="2.5"/><circle cx="80" cy="120" r="3"/><circle cx="70" cy="84" r="2"/></g><path d="M16 46C8 28 24 16 37 22c5-15 27-17 34-4 11-10 29-3 29 10 15 0 17 19 6 25-4 10-16 8-18 1-4 15-17 14-19 1-7 8-18 7-22-2-7 7-26 7-31-7z" fill="#fff6e0"/><text x="63" y="122" text-anchor="middle" font-family="Anybody, sans-serif" font-weight="900" font-size="31" fill="#12382a">10%</text></svg>`;
let corsa = false;
export function passa(fatto) {
  if (corsa) return; corsa = true;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, b = el('button', 'boccale'); b.type = 'button'; b.setAttribute('aria-label', 'Prendi il boccale: 10% di sconto'); b.innerHTML = FIGURA; const pista = el('div', 'pista'); pista.append(b); document.body.append(pista);
  const via = () => { pista.remove(); corsa = false; }, w = document.documentElement.clientWidth;
  const a = calmo ? null : b.animate([{ transform: 'translateX(-190px) rotate(-7deg)', easing: 'cubic-bezier(.1,.7,.3,1)' }, { transform: `translateX(${w / 2 - 85}px) rotate(3deg)`, offset: 0.4, easing: 'ease-in-out' }, { transform: `translateX(${w / 2 - 65}px) rotate(0)`, offset: 0.68, easing: 'cubic-bezier(.7,0,.9,.4)' }, { transform: `translateX(${w + 60}px) rotate(9deg)` }], { duration: 8500, fill: 'both' });
  if (a) a.finished.then(via, () => {}); else { b.style.left = '50%'; b.style.marginLeft = '-85px'; setTimeout(via, 12000); }
  b.onfocus = () => a?.pause(); b.onblur = () => a?.play();
  b.onclick = () => { b.onblur = null; a?.cancel(); via(); premio(fatto); };
}
export function premio(fatto) {
  let b = mio(); if (!b) b = { codice: 'LB-' + [...crypto.getRandomValues(new Uint8Array(5))].map((x) => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[x % 31]).join('') };
  mano = b; try { localStorage.setItem(CASA, JSON.stringify(b)); } catch { /* resta valido per questa visita */ }
  const d = el('dialog', 'premio'), t = el('h2', '', 'Preso al volo'), ok = el('a', 'btn rosso', 'Prenota con lo sconto'), no = el('button', 'btn filo', 'Continua a guardare'); t.id = 'pr-t'; d.setAttribute('aria-labelledby', 'pr-t'); no.type = 'button'; ok.href = '#prenota';
  d.append(t, el('p', 'cento', '10%'), el('p', '', 'di sconto sulla tua serata a La Birreria. Mostra questo codice al locale.'), el('p', 'codice', b.codice), ok, no); document.body.append(d);
  no.onclick = () => d.close(); ok.onclick = (e) => { e.preventDefault(); d.close(); fatto?.(true); }; d.onclick = (e) => { if (e.target === d) d.close(); }; d.onclose = () => { d.remove(); fatto?.(); }; d.showModal();
}
