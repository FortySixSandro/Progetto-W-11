import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { searchSongs } from '../redux/songsSlice'
import SongGrid from '../components/SongGrid'
import StatoCaricamento from '../components/StatoCaricamento'

function SearchResults() {
  const [params] = useSearchParams()
  const q = params.get('q') || ''
  const dispatch = useDispatch()
  const { items, status, error } = useSelector((state) => state.songs.ricerca)

  useEffect(() => {
    if (!q) return
    const richiesta = dispatch(searchSongs(q))
    // Il cleanup annulla la ricerca precedente quando q cambia
    return () => richiesta.abort()
  }, [q, dispatch])

  if (!q) return <p>Scrivi qualcosa nella barra di ricerca.</p>

  return (
    <>
      <h2 className="fs-4 mb-3">Risultati per “{q}”</h2>
      <StatoCaricamento status={status} error={error} />
      {status === 'succeeded' && items.length === 0 && <p>Nessun risultato.</p>}
      {items.length > 0 && <SongGrid songs={items} />}
    </>
  )
}

export default SearchResults
