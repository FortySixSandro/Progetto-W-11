import { Card, Button } from 'react-bootstrap'
import { Link, useInRouterContext } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toggleLike, selectIsLiked } from '../redux/likedSlice'

// Una card con copertina, titolo, artista, play e cuore dei preferiti.
// onPlay (facoltativo): cosa fare quando si preme play.
function SongCard({ song, onPlay }) {
  const dispatch = useDispatch()
  const piace = useSelector(selectIsLiked(song.id))
  // i link ad artista e album funzionano solo dentro il Router
  const dentroRouter = useInRouterContext()

  return (
    <Card className="song-card h-100">
      {dentroRouter && song.album.id !== undefined ? (
        <Link to={'/album/' + song.album.id} aria-label={'Vai all\'album ' + song.album.title}>
          <Card.Img variant="top" src={song.album.cover_medium} alt={song.album.title} />
        </Link>
      ) : (
        <Card.Img variant="top" src={song.album.cover_medium} alt={song.album.title} />
      )}
      <Card.Body className="d-flex flex-column">
        <Card.Title className="fs-6 text-truncate">{song.title}</Card.Title>
        <Card.Text className="small text-secondary text-truncate">
          {dentroRouter ? (
            <Link to={'/artista/' + encodeURIComponent(song.artist.name)} className="artist-link">
              {song.artist.name}
            </Link>
          ) : (
            song.artist.name
          )}
        </Card.Text>
        <div className="d-flex justify-content-between align-items-center mt-auto">
          {onPlay ? (
            <Button
              variant="success"
              size="sm"
              className="rounded-circle"
              aria-label={'Riproduci ' + song.title}
              onClick={onPlay}
            >
              ▶
            </Button>
          ) : (
            <span />
          )}
          <Button
            variant="link"
            className="like-btn p-0"
            aria-label={piace ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}
            onClick={() => dispatch(toggleLike(song))}
          >
            {piace ? '♥' : '♡'}
          </Button>
        </div>
      </Card.Body>
    </Card>
  )
}

export default SongCard
