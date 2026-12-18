import { Card, Button } from 'react-bootstrap'
import { Link, useInRouterContext } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toggleLike, selectIsLiked } from '../redux/likedSlice'
import { togglePlay, selectIsCurrentSong, selectIsSongPlaying } from '../redux/playerSlice'

// Una card con copertina, titolo, artista, play e cuore dei preferiti.
// onPlay (facoltativo): cosa fare quando si preme play.
function SongCard({ song, onPlay }) {
  const dispatch = useDispatch()
  const piace = useSelector(selectIsLiked(song.id))
  // se questo brano è quello del player, il tasto fa play/pausa invece di ripartire
  const corrente = useSelector(selectIsCurrentSong(song.id))
  const inRiproduzione = useSelector(selectIsSongPlaying(song.id))
  const premiPlay = () => (corrente ? dispatch(togglePlay()) : onPlay())
  // i link ad artista e album funzionano solo dentro il Router
  const dentroRouter = useInRouterContext()

  return (
    <Card className="song-card h-100">
      <div className="cover-wrap">
        {dentroRouter && song.album.id !== undefined ? (
          <Link to={'/album/' + song.album.id} aria-label={'Vai all\'album ' + song.album.title}>
            <Card.Img variant="top" src={song.album.cover_medium} alt={song.album.title} />
          </Link>
        ) : (
          <Card.Img variant="top" src={song.album.cover_medium} alt={song.album.title} />
        )}
        {/* tasto play: compare sopra la copertina quando si passa il mouse */}
        {onPlay && (
          <Button
            className={'play-fab' + (inRiproduzione ? ' in-riproduzione' : '')}
            aria-label={(inRiproduzione ? 'Pausa ' : 'Riproduci ') + song.title}
            onClick={premiPlay}
          >
            <i
              className={'bi ' + (inRiproduzione ? 'bi-pause-fill' : 'bi-play-fill')}
              aria-hidden="true"
              style={{ fontSize: 22 }}
            />
          </Button>
        )}
      </div>
      <Card.Body className="d-flex justify-content-between align-items-start gap-2">
        <div className="min-w-0">
          <Card.Title className="fs-6 fw-bold text-truncate mb-0">{song.title}</Card.Title>
          <Card.Text className="small text-truncate mb-0 text-muted-sf">
            {dentroRouter ? (
              <Link to={'/artista/' + encodeURIComponent(song.artist.name)} className="artist-link">
                {song.artist.name}
              </Link>
            ) : (
              song.artist.name
            )}
          </Card.Text>
        </div>
        <Button
          variant="link"
          className={'like-btn p-0' + (piace ? ' attivo' : '')}
          aria-label={piace ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}
          onClick={() => dispatch(toggleLike(song))}
        >
          <i className={'bi ' + (piace ? 'bi-heart-fill' : 'bi-heart')} aria-hidden="true" style={{ fontSize: 18 }} />
        </Button>
      </Card.Body>
    </Card>
  )
}

export default SongCard
