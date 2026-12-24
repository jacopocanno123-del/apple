import { menuHTML, daHTML, ldJSON } from './src/render.js';
const dati = { name: 'dati', transformIndexHtml: { order: 'pre', handler: (h) => h.replace('<!--MENU-->', () => menuHTML()).replace('<!--DA-BIRRA-->', () => daHTML('birra')).replace('<!--DA-HAMBURGER-->', () => daHTML('hamburger')).replace('<!--LD-->', () => `<script type="application/ld+json">${ldJSON()}</script>`) } };
// npm run pagine: copia pronta per GitHub Pages in docs/, con l'anteprima all'indirizzo completo (WhatsApp e i social non leggono quelli relativi)
const SITO = 'https://jacopocanno123-del.github.io/apple/';
const pagine = { name: 'pagine', transformIndexHtml: { order: 'post', handler: (h) => (process.env.PAGINE ? h.replace('content="./anteprima.jpg"', `content="${SITO}anteprima.jpg"`) : h) } };
export default { base: './', plugins: [dati, pagine], build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 } };
