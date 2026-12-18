import { Card } from 'react-bootstrap'
import { Link } from 'react-router-dom'

// Card di un album: porta a /album/:id
function AlbumCard({ album }) {
  const anno = album.release_date ? album.release_date.slice(0, 4) : ''

  return (
    <Card className="song-card h-100">
      <Link to={'/album/' + album.id} className="album-link" aria-label={'Vai all\'album ' + album.title}>
        <Card.Img variant="top" src={album.cover_medium} alt={album.title} />
        <Card.Body>
          <Card.Title className="fs-6 fw-bold text-truncate mb-0">{album.title}</Card.Title>
          {anno && <Card.Text className="small mb-0 text-muted-sf">{anno}</Card.Text>}
        </Card.Body>
      </Link>
    </Card>
  )
}

export default AlbumCard
