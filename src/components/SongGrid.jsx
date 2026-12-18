import { Row, Col } from 'react-bootstrap'
import SongCard from './SongCard'

// Griglia di brani, usata in Home, ricerca e preferiti
function SongGrid({ songs }) {
  return (
    <Row xs={2} md={3} xl={4} className="g-3">
      {songs.map((song) => (
        <Col key={song.id}>
          <SongCard song={song} />
        </Col>
      ))}
    </Row>
  )
}

export default SongGrid
