// Dati del locale: tutto preso da labirreria.pub il 24 dicembre 2026.
export const SEDI = {
  faenza: { nome: 'Faenza', via: 'Via Granarolo 17/C', cap: '48018 Faenza (RA)', tel: '338 2827542', num: '+393382827542', mail: 'labirreria.faenza@gmail.com', wa: '393382827542', ig: 'https://www.instagram.com/labirreria.pub.restaurant/', fb: 'https://www.facebook.com/Labirreriafaenza/', lavoro: 'https://www.labirreria.pub/lavora-con-noi-faenza' },
  forli: { nome: 'Forlì', via: 'Viale Italia 12', cap: '47121 Forlì (FC)', tel: '388 9944809', num: '+393889944809', mail: 'labirreria.forli@gmail.com', form: 'https://forms2.pienissimo.com/?hash=uwfluafgbkw4jbkib2ezovpspwzahe5k&id=Fl7E3J', ig: 'https://www.instagram.com/labirreria.forli/', fb: 'https://www.facebook.com/labirreria.pub.forli', lavoro: 'https://www.labirreria.pub/lavora-con-noi-forl%C3%AC' },
};
export const ALLERGENI = ['', 'glutine', 'crostacei', 'uova', 'pesce', 'arachidi', 'soia', 'latte', 'frutta a guscio', 'sedano', 'senape', 'sesamo', 'solfiti', 'lupini', 'molluschi'];
// I panini della carta, dal basso verso l'alto. Prezzo e descrizione arrivano da menu.json tramite il nome.
const B = (...x) => ['sotto', ...x, 'sopra'];
export const PANINI = [
  { t: 'La Birreria', c: { faenza: 'Hamburger de La Birreria', forli: 'Hamburger La Birreria' }, s: B('chianina', 'edamer', 'pomodoro', 'pancetta', 'caramellata', 'misticanza', 'uovo') },
  { t: 'Classico', c: { faenza: 'Hamburger Classico', forli: 'Hamburger Classico' }, s: B('chianina', 'edamer', 'pomodoro', 'misticanza') },
  { t: 'Bacon Zola', c: { faenza: 'Bacon Zola Burger', forli: 'Bacon Zola' }, s: B('chianina', 'zola', 'pomodoro', 'pancetta', 'misticanza') },
  { t: 'Spaccalegna', c: { faenza: '"Spaccalegna"', forli: 'Spaccalegna' }, s: B('prezzemolo', 'patatine', 'chianina', 'taleggio', 'porcini', 'pancetta') },
  { t: 'Bufalo Burger', c: { faenza: '"Bufalo Burger"' }, s: B('rucola', 'chianina', 'pancetta', 'ciliegini', 'bufala', 'misticanza') },
  { t: 'El Diablo', c: { faenza: '"El Diablo"' }, s: B('fuoco', 'chianina', 'cheddar', 'peperone', 'pancetta', 'cetriolini', 'cipollotto', 'misticanza') },
  { t: 'Chicchirichì Birreria', c: { faenza: 'CHICCHIRICHí BIRRERIA' }, s: B('tiger', 'pollo', 'edamer', 'pancetta', 'cetriolini', 'pico', 'avocado') },
  { t: 'Chicken Forest', c: { faenza: '"CHICKEN FOREST"' }, s: B('filetto', 'pomodoro', 'porcini', 'fonduta', 'misticanza') },
  { t: 'San Gennaro', c: { faenza: '"SAN GENNARO"' }, s: B('chianina', 'pomodoro', 'friarielli', 'fonduta') },
  { t: 'USA Burger', c: { faenza: '"USA BURGER"' }, s: B('smash', 'cheddar', 'baconjam', 'pomodoro', 'cetriolini', 'misticanza') },
  { t: 'Sfilacciato Ribelle', c: { forli: 'Lo Sfilacciato Ribelle' }, s: B('algerina', 'sfilacciato', 'scamorza', 'anelli', 'cipolla') },
  { t: 'Cherry Crunch', c: { forli: 'Cherry Crunch' }, s: B('arachidi', 'chianina', 'ciliegie', 'pancetta', 'croccante') },
  { t: 'Slaw & Crispy', c: { forli: 'Slaw & Crispy' }, s: B('pollo', 'bbq', 'coleslaw') },
  { t: 'Il Rubino', c: { forli: 'IL RUBINO' }, veg: 1, s: B('maio', 'ceci', 'cetriolini', 'menta', 'caramellata') },
  { t: 'E Cuntadèn', c: { faenza: 'E Cuntadèn' }, veg: 1, s: ['cerealiGiu', 'rapa', 'patate', 'edamer', 'pomodoro', 'misticanza', 'cerealiSu'] },
];
export const STRATI = { // etichette del panino smontato
  sopra: 'Pane di San Patrignano, con lievito madre', uovo: 'Uovo all’occhio di bue', misticanza: 'Misticanza', caramellata: 'Cipolla caramellata', pancetta: 'Pancetta', pomodoro: 'Pomodoro', edamer: 'Edamer filante', chianina: 'Chianina, 200 g',
};
// Medaglie originali delle spine, dal sito attuale.
const MEDAGLIE = [[/baladin/i, 'baladin'], [/jimmy/i, 'jimmy'], [/strong lager/i, 'strong'], [/psch.*gold/i, 'gold'], [/auer/i, 'auer'], [/menabrea non/i, 'menabrea'], [/weiss/i, 'weisse'], [/leffe/i, 'leffe'], [/extrema/i, 'extrema'], [/mcfarland/i, 'mcfarland'], [/hoegaarden/i, 'hoegaarden'], [/guinness/i, 'guinness'], [/controfiocco/i, 'controfiocco'], [/caput/i, 'caput'], [/chouffe/i, 'nice']];
export const medaglia = (n) => (MEDAGLIE.find(([r]) => r.test(n)) || [])[1];
const TONI = [[/blanche|weiss?e|weizen/i, '#f2cf63'], [/chocolate|stout/i, '#1f120c'], [/strong dark|dark strong|natale/i, '#4a1c0e'], [/ross|red|belgian/i, '#96300f'], [/pale|bock|keller/i, '#c56a12'], [/ipa|ddh/i, '#e39a1d'], [/sidro|gose|berliner|panach/i, '#f0d070']];
export const tono = (tipo = '') => (TONI.find(([r]) => r.test(tipo)) || [0, '#f0b323'])[1];
