// Salvataggio dello stato nel localStorage (persistenza di preferiti e recenti)
const CHIAVE = 'spotify-redux'

// Legge lo stato salvato. Se non c'è o è rovinato, restituisce undefined
// (così lo store parte con lo stato iniziale normale).
export function loadState() {
  try {
    const testo = localStorage.getItem(CHIAVE)
    if (testo === null) return undefined
    const salvato = JSON.parse(testo)
    // controllo minimo: i preferiti devono essere una lista
    if (!salvato || !Array.isArray(salvato.liked?.items)) return undefined
    const stato = { liked: { items: salvato.liked.items } }
    // i recenti sono facoltativi (non c'erano nelle versioni precedenti)
    if (Array.isArray(salvato.recent?.items)) {
      stato.recent = { items: salvato.recent.items }
    }
    return stato
  } catch {
    return undefined
  }
}

// Salva solo la parte da ricordare (preferiti e, se non vuoti, recenti).
// Se il salvataggio fallisce (spazio pieno, modalità privata) l'app continua.
export function saveState(state) {
  try {
    const daSalvare = { liked: { items: state.liked.items } }
    // i recenti vuoti non si salvano (non c'è nulla da ricordare)
    if (state.recent?.items.length > 0) daSalvare.recent = { items: state.recent.items }
    localStorage.setItem(CHIAVE, JSON.stringify(daSalvare))
  } catch {
    // niente da fare: si perde solo la persistenza
  }
}
