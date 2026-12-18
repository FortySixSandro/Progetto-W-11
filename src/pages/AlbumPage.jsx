import { Button } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useGetAlbumQuery } from '../api/artistApi'
import { playQueue } from '../redux/playerSlice'
import SongGrid from '../components/SongGrid'
import BackButton from '../components/BackButton'
import StatoCaricamento from '../components/StatoCaricamento'

// Pagina /album/:id con i brani dell'album (dati da RTK Query)
function AlbumPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { data: album, isLoading, isError, error } = useGetAlbumQuery(id)
  const brani = album?.brani ?? []

  return (
    <>
      <BackButton />
      <StatoCaricamento
        status={isLoading ? 'loading' : isError ? 'failed' : 'succeeded'}
        error={error?.status ? 'Errore ' + error.status : error?.error}
      />
      {album && (
        <>
          <div className="d-flex align-items-end gap-3 mb-4">
            <img src={album.cover} alt={album.title} width="180" height="180" className="rounded cover-album" />
            <div>
              <h2 className="display-6 fw-bold mb-1">{album.title}</h2>
              {album.artist?.name && (
                <Link to={'/artista/' + encodeURIComponent(album.artist.name)} className="artist-link fw-bold">
                  {album.artist.name}
                </Link>
              )}
              <p className="mb-2 text-muted-sf">{brani.length} brani</p>
              {brani.length > 0 && (
                <Button variant="success" onClick={() => dispatch(playQueue({ queue: brani, index: 0 }))}>
                  Riproduci tutti
                </Button>
              )}
            </div>
          </div>
          {brani.length === 0 ? <p>Nessun brano in questo album.</p> : <SongGrid songs={brani} />}
        </>
      )}
    </>
  )
}

export default AlbumPage
