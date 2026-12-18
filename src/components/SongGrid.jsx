import { Row, Col } from 'react-bootstrap'
import { useDispatch } from 'react-redux'
import { playQueue } from '../redux/playerSlice'
import SongCard from './SongCard'

// Griglia di brani, usata in Home, ricerca, preferiti e artista.
// Premendo play su un brano, la coda diventa TUTTA la lista mostrata.
function SongGrid({ songs }) {
  const dispatch = useDispatch()

  return (
    <Row xs={2} md={3} xl={4} className="g-3">
      {songs.map((song, index) => (
        <Col key={song.id}>
          <SongCard song={song} onPlay={() => dispatch(playQueue({ queue: songs, index }))} />
        </Col>
      ))}
    </Row>
  )
}

export default SongGrid
