# La Birreria, Faenza e Forlì

Bozza del nuovo sito. Vite e Lenis, nessun framework.

- `npm i && npm run dev` per lavorarci, `npm run build` per la versione finale in `dist/`.
- `data/*.md`: menù originali letti da labirreria.pub il 24 dicembre 2026. `node tools/build_menu.mjs` li trasforma in `src/menu.json`, da cui nascono menù, birre e prezzi.
- `src/scene.js`: le due scene guidate dallo scroll, la birra che si versa e l'hamburger che si compone. `src/data.js`: gli hamburger, gli strati e il bicchiere giusto per ogni tipo di birra.
- `src/sconto.js`: il codice del 10%, che si prende nella prenotazione.
- `public/foto`, `public/birre`, `public/logo.svg`: materiale del sito attuale (il logo è ricalcato in vettoriale).
- Prove, con `npx vite preview --port 4173` attivo: `node tools/prove.mjs <cartella>`, schermate con `node tools/shoot.mjs <cartella> desktop .hero`.

## Prima di andare online

- Sconto del 10%: il codice si mostra in cassa. Più avanti, collegare un CRM per raccogliere i contatti di chi lo prende.
- Confermare che il 338 2827542 riceve le prenotazioni su WhatsApp e in quali orari.
- Menù e prezzi da ricontrollare con il locale.
- Verificare i diritti delle foto: alcune portano la firma del fotografo.
- Informativa privacy, dominio, e togliere `noindex` da `index.html`.

## Due aperture

Il sito si apre con la birra che si versa oppure con l'hamburger che si compone: le due scene si scambiano di posto. Link diretti: `#apertura-birra` e `#apertura-hamburger`. L'interruttore nel piè di pagina (`.apre`) serve solo per far scegliere il locale: va tolto quando la scelta è fatta.

## Immagini create con l'IA

Create con Higgsfield a partire dalla carta. Non sono foto dei piatti veri: il locale deve approvarle o sostituirle.

- `public/panini/m0.webp` ... `m15.webp`: gli hamburger del menù, nell'ordine di `PANINI`. `s-*.webp`: gli strati dell'Hamburger de La Birreria.
- `public/spina`: 73 fotogrammi della spina, `g` per computer e `p` per telefono. Il logo sul bicchiere è l'SVG vero, sovrapposto dal CSS.
- `public/bicchieri`: il bicchiere pieno ritagliato, in quattro colori di birra.

## Stile

Nero, bianco caldo e un solo accento, il colore della birra. I colori stanno in `:root` dentro `src/style.css`.
