// La birra che scivola sul bancone: chi lo prende ha il 10%.
const CASA = 'lb-buono', el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
export const buono = () => { try { return JSON.parse(localStorage.getItem(CASA)); } catch { return null; } };
let mano = null; export const mio = () => mano || buono();
const FIGURA = '<img src="./bicchieri/chiara.webp" width="432" height="810" alt="" draggable="false"><span>10%</span>';
let corsa = false;
export function passa(fatto) {
  if (corsa) return; corsa = true;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, b = el('button', 'boccale'); b.type = 'button'; b.setAttribute('aria-label', 'Prendi la birra: 10% di sconto'); b.innerHTML = FIGURA; const pista = el('div', 'pista'); pista.append(b); document.body.append(pista);
  const via = () => { pista.remove(); corsa = false; }, w = document.documentElement.clientWidth;
  const a = calmo ? null : b.animate([{ transform: 'translateX(-190px) rotate(-7deg)', easing: 'cubic-bezier(.1,.7,.3,1)' }, { transform: `translateX(${w / 2 - 60}px) rotate(3deg)`, offset: 0.4, easing: 'ease-in-out' }, { transform: `translateX(${w / 2 - 40}px) rotate(0)`, offset: 0.68, easing: 'cubic-bezier(.7,0,.9,.4)' }, { transform: `translateX(${w + 60}px) rotate(9deg)` }], { duration: 8500, fill: 'both' });
  if (a) a.finished.then(via, () => {}); else { b.style.left = '50%'; b.style.marginLeft = '-60px'; setTimeout(via, 12000); }
  b.onfocus = () => a?.pause(); b.onblur = () => a?.play();
  b.onclick = () => { b.onblur = null; a?.cancel(); via(); premio(fatto); };
}
export function premio(fatto) {
  let b = mio(); if (!b) b = { codice: 'LB-' + [...crypto.getRandomValues(new Uint8Array(5))].map((x) => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[x % 31]).join('') };
  mano = b; try { localStorage.setItem(CASA, JSON.stringify(b)); } catch { /* resta valido per questa visita */ }
  const d = el('dialog', 'premio'), t = el('h2', '', 'Preso al volo'), ok = el('a', 'btn primo', 'Prenota con lo sconto'), no = el('button', 'btn filo', 'Continua a guardare'); t.id = 'pr-t'; d.setAttribute('aria-labelledby', 'pr-t'); no.type = 'button'; ok.href = '#prenota';
  d.append(t, el('p', 'cento', '10%'), el('p', '', 'di sconto sulla tua serata a La Birreria. Mostra questo codice al locale.'), el('p', 'codice', b.codice), ok, no); document.body.append(d);
  no.onclick = () => d.close(); ok.onclick = (e) => { e.preventDefault(); d.close(); fatto?.(true); }; d.onclick = (e) => { if (e.target === d) d.close(); }; d.onclose = () => { d.remove(); fatto?.(); }; d.showModal();
}
