import { Card, Button } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { toggleLike, selectIsLiked } from '../redux/likedSlice'

// Una card con copertina, titolo, artista e cuore dei preferiti
function SongCard({ song }) {
  const dispatch = useDispatch()
  const piace = useSelector(selectIsLiked(song.id))

  return (
    <Card className="song-card h-100">
      <Card.Img variant="top" src={song.album.cover_medium} alt={song.album.title} />
      <Card.Body className="d-flex flex-column">
        <Card.Title className="fs-6 text-truncate">{song.title}</Card.Title>
        <Card.Text className="small text-secondary text-truncate">{song.artist.name}</Card.Text>
        <Button
          variant="link"
          className="like-btn mt-auto align-self-end p-0"
          aria-label={piace ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}
          onClick={() => dispatch(toggleLike(song))}
        >
          {piace ? '♥' : '♡'}
        </Button>
      </Card.Body>
    </Card>
  )
}

export default SongCard
