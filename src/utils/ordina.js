// Criteri di ordinamento dei risultati di ricerca
export const CRITERI = [
  { value: 'rilevanza', label: 'Rilevanza' },
  { value: 'titolo', label: 'Titolo' },
  { value: 'durata', label: 'Durata' },
]

// Restituisce una NUOVA lista ordinata (toSorted non modifica l'array originale,
// importante perché quello nello state di Redux non va mutato).
export function ordinaBrani(brani, criterio) {
  if (criterio === 'titolo') {
    return brani.toSorted((a, b) => a.title.localeCompare(b.title, 'it'))
  }
  if (criterio === 'durata') {
    return brani.toSorted((a, b) => a.duration - b.duration)
  }
  // rilevanza = l'ordine in cui li ha mandati Deezer
  return brani
}
