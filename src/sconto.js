// Lo sconto del 10%: chi lo prende riceve un codice, che resta nel suo browser.
const CASA = 'lb-buono', el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
export const buono = () => { try { return JSON.parse(localStorage.getItem(CASA)); } catch { return null; } };
let mano = null; export const mio = () => mano || buono();
export function premio(fatto) {
  let b = mio(); if (!b) b = { codice: 'LB-' + [...crypto.getRandomValues(new Uint8Array(5))].map((x) => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[x % 31]).join('') };
  mano = b; try { localStorage.setItem(CASA, JSON.stringify(b)); } catch { /* resta valido per questa visita */ }
  const d = el('dialog', 'premio'), t = el('h2', '', 'Il tuo codice'), ok = el('a', 'btn primo', 'Prenota con lo sconto'), no = el('button', 'btn filo', 'Chiudi'); t.id = 'pr-t'; d.setAttribute('aria-labelledby', 'pr-t'); no.type = 'button'; ok.href = '#prenota';
  d.append(t, el('p', 'cento', '10%'), el('p', '', 'di sconto sulla tua serata a La Birreria. Mostra questo codice al locale.'), el('p', 'codice', b.codice), ok, no); document.body.append(d);
  no.onclick = () => d.close(); ok.onclick = (e) => { e.preventDefault(); d.close(); fatto?.(true); }; d.onclick = (e) => { if (e.target === d) d.close(); }; d.onclose = () => { d.remove(); fatto?.(); }; d.showModal();
}
