import { menuHTML, daHTML, ldJSON } from './src/render.js';
const dati = { name: 'dati', transformIndexHtml: { order: 'pre', handler: (h) => h.replace('<!--MENU-->', () => menuHTML()).replace('<!--DA-BIRRA-->', () => daHTML('birra')).replace('<!--DA-HAMBURGER-->', () => daHTML('hamburger')).replace('<!--LD-->', () => `<script type="application/ld+json">${ldJSON()}</script>`) } };
// Su GitHub Pages la cartella principale contiene i sorgenti: quella riga porta a docs/, dove c'è il sito pronto. Nel sito pronto non serve.
const pagine = { name: 'pagine', transformIndexHtml: { order: 'pre', handler: (h) => h.replace(/<!--SORGENTE-->[\s\S]*?<!--\/SORGENTE-->\n/, '') } };
export default { base: './', plugins: [dati, pagine], build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 } };
