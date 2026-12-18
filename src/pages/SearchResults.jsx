import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Form } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { searchSongs } from '../redux/songsSlice'
import SongGrid from '../components/SongGrid'
import BackButton from '../components/BackButton'
import StatoCaricamento from '../components/StatoCaricamento'
import { CRITERI, ordinaBrani } from '../utils/ordina'

function SearchResults() {
  const [params] = useSearchParams()
  const q = params.get('q') || ''
  const [ordine, setOrdine] = useState('rilevanza')
  const dispatch = useDispatch()
  const { items, status, error } = useSelector((state) => state.songs.ricerca)

  useEffect(() => {
    if (!q) return
    const richiesta = dispatch(searchSongs(q))
    // Il cleanup annulla la ricerca precedente quando q cambia
    return () => richiesta.abort()
  }, [q, dispatch])

  // lista ordinata calcolata al volo (lo state resta intatto)
  const ordinati = ordinaBrani(items, ordine)

  if (!q) return <p>Scrivi qualcosa nella barra di ricerca.</p>

  return (
    <>
      <BackButton />
      <h2 className="fs-4 mb-3">Risultati per “{q}”</h2>
      <StatoCaricamento status={status} error={error} />
      {status === 'succeeded' && items.length === 0 && <p>Nessun risultato.</p>}
      {items.length > 0 && (
        <>
          <Form.Select
            size="sm"
            className="w-auto mb-3"
            aria-label="Ordina i risultati"
            value={ordine}
            onChange={(e) => setOrdine(e.target.value)}
          >
            {CRITERI.map((c) => (
              <option key={c.value} value={c.value}>Ordina per: {c.label}</option>
            ))}
          </Form.Select>
          <SongGrid songs={ordinati} />
        </>
      )}
    </>
  )
}

export default SearchResults
