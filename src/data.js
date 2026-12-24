// Dati del locale: tutto preso da labirreria.pub il 24 dicembre 2026.
export const SEDI = {
  faenza: { nome: 'Faenza', via: 'Via Granarolo 17/C', cap: '48018 Faenza (RA)', tel: '338 2827542', num: '+393382827542', mail: 'labirreria.faenza@gmail.com', wa: '393382827542', ig: 'https://www.instagram.com/labirreria.pub.restaurant/', fb: 'https://www.facebook.com/Labirreriafaenza/', lavoro: 'https://www.labirreria.pub/lavora-con-noi-faenza' },
  forli: { nome: 'Forlì', via: 'Viale Italia 12', cap: '47121 Forlì (FC)', tel: '388 9944809', num: '+393889944809', mail: 'labirreria.forli@gmail.com', form: 'https://forms2.pienissimo.com/?hash=uwfluafgbkw4jbkib2ezovpspwzahe5k&id=Fl7E3J', ig: 'https://www.instagram.com/labirreria.forli/', fb: 'https://www.facebook.com/labirreria.pub.forli', lavoro: 'https://www.labirreria.pub/lavora-con-noi-forl%C3%AC' },
};
export const ALLERGENI = ['', 'glutine', 'crostacei', 'uova', 'pesce', 'arachidi', 'soia', 'latte', 'frutta a guscio', 'sedano', 'senape', 'sesamo', 'solfiti', 'lupini', 'molluschi'];
// I panini della carta: l'ordine è quello delle immagini public/panini/m0.webp, m1.webp... Il nome in ogni sede li collega a menu.json.
export const PANINI = [
  { t: 'La Birreria', c: { faenza: 'Hamburger de La Birreria', forli: 'Hamburger La Birreria' } },
  { t: 'Classico', c: { faenza: 'Hamburger Classico', forli: 'Hamburger Classico' } },
  { t: 'Bacon Zola', c: { faenza: 'Bacon Zola Burger', forli: 'Bacon Zola' } },
  { t: 'Spaccalegna', c: { faenza: '"Spaccalegna"', forli: 'Spaccalegna' } },
  { t: 'Bufalo Burger', c: { faenza: '"Bufalo Burger"' } },
  { t: 'El Diablo', c: { faenza: '"El Diablo"' } },
  { t: 'Chicchirichì Birreria', c: { faenza: 'CHICCHIRICHí BIRRERIA' } },
  { t: 'Chicken Forest', c: { faenza: '"CHICKEN FOREST"' } },
  { t: 'San Gennaro', c: { faenza: '"SAN GENNARO"' } },
  { t: 'USA Burger', c: { faenza: '"USA BURGER"' } },
  { t: 'Sfilacciato Ribelle', c: { forli: 'Lo Sfilacciato Ribelle' } },
  { t: 'Cherry Crunch', c: { forli: 'Cherry Crunch' } },
  { t: 'Slaw & Crispy', c: { forli: 'Slaw & Crispy' } },
  { t: 'Il Rubino', c: { forli: 'IL RUBINO' }, veg: 1 },
  { t: 'E Cuntadèn', c: { faenza: 'E Cuntadèn' }, veg: 1 },
  { t: 'Bacon Cheeseburger', c: { faenza: 'Bacon Cheeseburger', forli: 'Bacon Cheeseburger' } },
];
// Gli strati dell'Hamburger de La Birreria, dall'alto: file, etichetta, larghezza, altezza e quanto sta sollevato dalla base a panino chiuso (il pane è largo 1000).
export const STRATI = [
  ['sopra', 'Pane di San Patrignano, con lievito madre', 1006, 455, 545], ['uovo', 'Uovo all’occhio di bue', 965, 283, 470], ['misticanza', 'Misticanza', 1081, 349, 385], ['caramellata', 'Cipolla caramellata', 943, 252, 415],
  ['pancetta', 'Pancetta', 1039, 300, 350], ['pomodoro', 'Pomodoro', 968, 248, 330], ['edamer', 'Edamer filante', 983, 391, 165], ['chianina', 'Chianina, 200 g', 995, 416, 115], ['sotto', '', 1010, 420, 0],
];
// Medaglie originali delle spine, dal sito attuale.
const MEDAGLIE = [[/baladin/i, 'baladin'], [/jimmy/i, 'jimmy'], [/strong lager/i, 'strong'], [/psch.*gold/i, 'gold'], [/auer/i, 'auer'], [/menabrea non/i, 'menabrea'], [/weiss/i, 'weisse'], [/leffe/i, 'leffe'], [/extrema/i, 'extrema'], [/mcfarland/i, 'mcfarland'], [/hoegaarden/i, 'hoegaarden'], [/guinness/i, 'guinness'], [/controfiocco/i, 'controfiocco'], [/caput/i, 'caput'], [/chouffe/i, 'nice']];
export const medaglia = (n) => (MEDAGLIE.find(([r]) => r.test(n)) || [])[1];
// Quale bicchiere (public/bicchieri) si mostra per ogni tipo di birra.
const TONI = [[/blanche|weiss?e|weizen|gose|berliner/i, 'bianca'], [/chocolate|stout|strong dark|dark strong|natale/i, 'scura'], [/ross|red|belgian|bock/i, 'rossa']];
export const tono = (tipo = '') => (TONI.find(([r]) => r.test(tipo)) || [0, 'chiara'])[1];
