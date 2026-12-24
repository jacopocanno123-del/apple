// L'apertura con la birra: un video riempie il bicchiere, poi resta fermo sull'ultimo fotogramma.
export function creaSpina(box, { small, calmo }) {
  const v = box.querySelector('video'), stato = (s) => (box.dataset.stato = s); let pieno = () => {};
  // si scarica intero e si apre da memoria: così Safari non ha bisogno di un server che risponda a pezzi
  const pronto = calmo ? Promise.reject(new Error('movimento ridotto')) : fetch(small ? './spina/spina-720.mp4' : './spina/spina-1080.mp4').then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((b) => { v.src = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); });
  const finito = () => { stato('pieno'); pieno(true); };
  v.addEventListener('ended', finito);
  return {
    quandoPieno: (f) => (pieno = f),
    // se il video manca o il telefono non lo fa partire, si vede il bicchiere già pieno
    versa: () => { pieno(false); return pronto.then(() => { v.currentTime = 0; return v.play(); }).then(() => stato('versa')).catch(finito); },
  };
}
