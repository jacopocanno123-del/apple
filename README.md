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

## Il percorso

0. Intro (`src/intro.js`): il logo si monta in verticale, si corica e lo zoom entra nella home. Solo arrivando sulla home; un tocco la salta.
1. Home: "Cosa ti va stasera?", Birra o Hamburger.
2. `#birra` o `#hamburger`: l'animazione guidata dallo scroll, poi solo la lista di quella scelta. "Ne voglio un'altra" riempie il bicchiere da solo.
3. L'abbinamento ("E da mangiare?", "E da bere?") porta all'altro percorso.
   Sotto la scelta: "Good beer, food, mood" guidato dallo scroll (`racconta` in `src/main.js`) e le due sedi.
4. Prenotazione. `#menu` è il menù completo, `#prenota` la prenotazione diretta.

La leva della spina è separata dai fotogrammi (`public/spina/piastra.webp` e `leva.webp`) e ruota insieme al getto: vedi `tiro` in `src/scene.js`.

Ogni sezione di `index.html` dichiara in `data-in` in quali viste compare.

## Immagini create con l'IA

Create con Higgsfield a partire dalla carta. Non sono foto dei piatti veri: il locale deve approvarle o sostituirle.

- `public/panini/m0.webp` ... `m15.webp`: gli hamburger del menù, nell'ordine di `PANINI`. `s-*.webp`: gli strati dell'Hamburger de La Birreria.
- `public/spina`: 73 fotogrammi della spina, `g` per computer e `p` per telefono. Il logo sul bicchiere è l'SVG vero, sovrapposto dal CSS.
- `public/bicchieri`: il bicchiere pieno ritagliato, in quattro colori di birra.

## Stile

Nero, bianco caldo e un solo accento, il colore della birra. I colori stanno in `:root` dentro `src/style.css`.

## Link pubblico con GitHub Pages

`npm run pagine` prepara il sito in `docs/`. In GitHub: Settings, Pages, "Deploy from a branch", ramo `claude/lucid-ritchie-xiqv55`, cartella `/ (root)`: `index.html` porta da solo a `docs/`. Dopo ogni modifica va rilanciato il comando e va fatto il push di `docs/`.
