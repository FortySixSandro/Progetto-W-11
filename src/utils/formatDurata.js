// Trasforma i secondi in testo: 212 -> "3:32", 4000 -> "1 h 06 min"
export function formatDurata(secondi) {
  const ore = Math.floor(secondi / 3600)
  const minuti = Math.floor((secondi % 3600) / 60)
  const sec = secondi % 60
  if (ore > 0) return `${ore} h ${String(minuti).padStart(2, '0')} min`
  return `${minuti}:${String(sec).padStart(2, '0')}`
}
