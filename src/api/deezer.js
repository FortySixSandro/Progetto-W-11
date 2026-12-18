// Proxy Deezer di Strive School (per ora funziona senza chiave)
const URL_BASE = 'https://striveschool-api.herokuapp.com/api/deezer/search?q='

// Cerca i brani. "signal" serve per poter annullare la richiesta.
export async function cercaBrani(query, signal) {
  const risposta = await fetch(URL_BASE + encodeURIComponent(query), { signal })
  if (!risposta.ok) {
    throw new Error('Errore ' + risposta.status + ' dal server')
  }
  const dati = await risposta.json()
  return dati.data || []
}
