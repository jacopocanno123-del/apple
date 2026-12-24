# La Birreria, Faenza e Forlì

Bozza del nuovo sito. Vite, three.js e Lenis, nessun framework.

- `npm i && npm run dev` per lavorarci, `npm run build` per la versione finale in `dist/`.
- `data/*.md`: menù originali letti da labirreria.pub il 24 dicembre 2026. `node tools/build_menu.mjs` li trasforma in `src/menu.json`, da cui nascono menù, birre e prezzi.
- `src/burger.js`: ogni ingrediente è un pezzo 3D costruito dal codice; `src/data.js` dice quali strati ha ogni panino.
- `src/boccale.js`: il boccale che attraversa lo schermo con il 10%. Per vederlo subito: aggiungi `#boccale` all'indirizzo.
- `public/foto`, `public/birre`, `public/logo.svg`: materiale del sito attuale (il logo è ricalcato in vettoriale).
- Prove, con `npx vite preview --port 4173` attivo: `node tools/prove.mjs <cartella>`, schermate con `node tools/shoot.mjs <cartella> desktop .hero`.

## Prima di andare online

- Confermare lo sconto del 10%: condizioni, durata, come si verifica il codice in cassa.
- Confermare che il 338 2827542 riceve le prenotazioni su WhatsApp e in quali orari.
- Menù e prezzi da ricontrollare con il locale.
- Verificare i diritti delle foto: alcune portano la firma del fotografo.
- Informativa privacy, dominio, e togliere `noindex` da `index.html`.

`public/3d/hamburger.json` è il modello di apertura, creato con Higgsfield (Meshy 7) dalla foto di un hamburger de La Birreria e alleggerito con glTF-Transform (geometria dentro il .json, immagini a parte). Dove il modello non arriva, resta il panino costruito dal codice.
