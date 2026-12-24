# La Birreria, Faenza e Forlì

Bozza del nuovo sito. Vite, three.js e Lenis, nessun framework.

- `npm i && npm run dev` per lavorarci, `npm run build` per la versione finale in `dist/`.
- `data/*.md`: menù originali letti da labirreria.pub il 24 dicembre 2026. `node tools/build_menu.mjs` li trasforma in `src/menu.json`, da cui nascono menù, birre e prezzi.
- `src/burger.js`: il panino 3D dell'apertura. `src/data.js`: i 15 hamburger, gli strati e il bicchiere giusto per ogni tipo di birra.
- `src/boccale.js`: il boccale che attraversa lo schermo con il 10%. Per vederlo subito: aggiungi `#boccale` all'indirizzo.
- `public/foto`, `public/birre`, `public/logo.svg`: materiale del sito attuale (il logo è ricalcato in vettoriale).
- Prove, con `npx vite preview --port 4173` attivo: `node tools/prove.mjs <cartella>`, schermate con `node tools/shoot.mjs <cartella> desktop .hero`.

## Prima di andare online

- Sconto del 10%: il codice si mostra in cassa. Più avanti, collegare un CRM per raccogliere i contatti di chi lo prende.
- Confermare che il 338 2827542 riceve le prenotazioni su WhatsApp e in quali orari.
- Menù e prezzi da ricontrollare con il locale.
- Verificare i diritti delle foto: alcune portano la firma del fotografo.
- Informativa privacy, dominio, e togliere `noindex` da `index.html`.

`public/3d/hamburger.json` è il modello di apertura, creato con Higgsfield (Meshy 7) dalla foto di un hamburger de La Birreria e alleggerito con glTF-Transform (geometria dentro il .json, immagini a parte). Dove il modello non arriva, compare `public/panini/1.webp`.

## Due aperture

Il sito si apre con la birra alla spina (`src/spina.js`) oppure con l'hamburger. Link diretti: `#apertura-birra` e `#apertura-hamburger`. L'interruttore in alto a sinistra (`.apre`) serve solo per far scegliere il locale: va tolto quando la scelta è fatta. Il nome "Hamburger Classico" accanto al panino della foto è provvisorio.

## Immagini create con l'IA

Create con Higgsfield a partire dalla carta e dalle foto del locale. Non sono foto dei piatti veri: il locale deve approvarle o sostituirle.

- `public/panini/0.webp` ... `14.webp`: i 15 hamburger, nell'ordine di `PANINI`. `s-*.webp`: gli strati dell'Hamburger de La Birreria.
- `public/spina`: il video della spina, col primo e l'ultimo fotogramma. Il logo sul bicchiere è l'SVG vero, sovrapposto dal CSS.
- `public/bicchieri`: il bicchiere pieno ritagliato, in quattro colori di birra.

## Stile

Nero caldo, crema e un solo accento, l'ottone. I colori stanno in `:root` dentro `src/style.css`.
