// Salvataggio dello stato nel localStorage (persistenza dei preferiti)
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
    return { liked: { items: salvato.liked.items } }
  } catch {
    return undefined
  }
}

// Salva solo la parte da ricordare (per ora i preferiti).
// Se il salvataggio fallisce (spazio pieno, modalità privata) l'app continua.
export function saveState(state) {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify({ liked: { items: state.liked.items } }))
  } catch {
    // niente da fare: si perde solo la persistenza
  }
}
