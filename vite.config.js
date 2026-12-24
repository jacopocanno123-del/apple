import { menuHTML, birreHTML, ldJSON } from './src/render.js';
const dati = { name: 'dati', transformIndexHtml: { order: 'pre', handler: (h) => h.replace('<!--MENU-->', () => menuHTML()).replace('<!--BIRRE-->', () => birreHTML()).replace('<!--LD-->', () => `<script type="application/ld+json">${ldJSON()}</script>`) } };
export default { base: './', plugins: [dati], build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 } };
