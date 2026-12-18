import { Button } from 'react-bootstrap'
import { useParams } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useSearchByArtistQuery } from '../api/artistApi'
import { playQueue } from '../redux/playerSlice'
import SongGrid from '../components/SongGrid'
import StatoCaricamento from '../components/StatoCaricamento'

// Pagina /artista/:nome, i dati arrivano da RTK Query
function ArtistPage() {
  const { nome } = useParams() // già decodificato dal router
  const dispatch = useDispatch()
  const { data = [], isLoading, isError, error } = useSearchByArtistQuery(nome)

  // la ricerca restituisce anche brani di altri: tengo quelli dell'artista (se ce ne sono)
  const dellArtista = data.filter((b) => b.artist.name.toLowerCase() === nome.toLowerCase())
  const brani = dellArtista.length > 0 ? dellArtista : data

  return (
    <>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h2 className="fs-3 mb-0">{nome}</h2>
        {brani.length > 0 && (
          <Button variant="success" onClick={() => dispatch(playQueue({ queue: brani, index: 0 }))}>
            Riproduci tutti
          </Button>
        )}
      </div>
      <StatoCaricamento
        status={isLoading ? 'loading' : isError ? 'failed' : 'succeeded'}
        error={error?.status ? 'Errore ' + error.status : error?.error}
      />
      {!isLoading && !isError && brani.length === 0 && <p>Nessun brano trovato.</p>}
      {brani.length > 0 && <SongGrid songs={brani} />}
    </>
  )
}

export default ArtistPage
