import { Button, Row, Col } from 'react-bootstrap'
import { useParams } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import {
  useSearchByArtistQuery,
  useGetArtistQuery,
  useGetArtistTopQuery,
  useGetArtistAlbumsQuery,
} from '../api/artistApi'
import { playQueue } from '../redux/playerSlice'
import SongGrid from '../components/SongGrid'
import AlbumCard from '../components/AlbumCard'
import BackButton from '../components/BackButton'
import StatoCaricamento from '../components/StatoCaricamento'

// Numeri all'italiana: 1234567 -> "1.234.567"
const formatoNumero = new Intl.NumberFormat('it-IT')

// Pagina /artista/:nome. Prima cerco il nome (la ricerca dà anche l'id dell'artista),
// poi con l'id chiedo info, brani più ascoltati e album. Tutto con RTK Query.
function ArtistPage() {
  const { nome } = useParams() // già decodificato dal router
  const dispatch = useDispatch()
  const { data = [], isLoading, isError, error } = useSearchByArtistQuery(nome)

  // la ricerca restituisce anche brani di altri: tengo quelli dell'artista (se ce ne sono)
  const dellArtista = data.filter((b) => b.artist.name.toLowerCase() === nome.toLowerCase())
  const brani = dellArtista.length > 0 ? dellArtista : data

  // id dell'artista, preso dai brani trovati (se manca, le info extra non si mostrano)
  const artistaId = dellArtista.find((b) => b.artist.id !== undefined)?.artist.id
  const saltaInfo = { skip: artistaId === undefined } // senza id non parte la richiesta
  const { data: artista } = useGetArtistQuery(artistaId, saltaInfo)
  const top = useGetArtistTopQuery(artistaId, saltaInfo)
  const album = useGetArtistAlbumsQuery(artistaId, saltaInfo)

  // brani più ascoltati; se l'API non li dà uso quelli della ricerca
  const branoTop = top.data && top.data.length > 0 ? top.data : brani
  const albumArtista = album.data ?? []

  return (
    <>
      <BackButton />
      <div className="artist-header d-flex flex-wrap align-items-end gap-4 mb-4">
        {artista?.picture && (
          <img
            src={artista.picture}
            alt={artista.name}
            width="192"
            height="192"
            className="artist-photo rounded-circle"
          />
        )}
        <div className="flex-grow-1">
          <h2 className="display-5 fw-bold mb-1">{artista?.name ?? nome}</h2>
          {artista && (
            <p className="mb-2 text-muted-sf">
              {formatoNumero.format(artista.nb_fan)} fan · {formatoNumero.format(artista.nb_album)} album
            </p>
          )}
          <div className="d-flex flex-wrap align-items-center gap-3">
            {branoTop.length > 0 && (
              <Button variant="success" onClick={() => dispatch(playQueue({ queue: branoTop, index: 0 }))}>
                Riproduci tutti
              </Button>
            )}
            {artista?.link && (
              <a href={artista.link} target="_blank" rel="noopener noreferrer" className="artist-link fw-bold">
                Apri su Deezer
              </a>
            )}
          </div>
        </div>
      </div>

      <StatoCaricamento
        status={isLoading ? 'loading' : isError ? 'failed' : 'succeeded'}
        error={error?.status ? 'Errore ' + error.status : error?.error}
      />
      {!isLoading && !isError && brani.length === 0 && <p>Nessun brano trovato.</p>}

      {branoTop.length > 0 && (
        <section className="mb-5">
          <h3 className="fs-3 fw-bold mb-3">Brani più ascoltati</h3>
          <SongGrid songs={branoTop} />
        </section>
      )}

      {albumArtista.length > 0 && (
        <section className="mb-5">
          <h3 className="fs-3 fw-bold mb-3">Album</h3>
          <Row xs={2} sm={3} lg={4} xxl={5} className="g-2 g-md-3">
            {albumArtista.map((a) => (
              <Col key={a.id}>
                <AlbumCard album={a} />
              </Col>
            ))}
          </Row>
        </section>
      )}
    </>
  )
}

export default ArtistPage
