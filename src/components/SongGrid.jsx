import { Row, Col } from 'react-bootstrap'
import { useDispatch } from 'react-redux'
import { playQueue } from '../redux/playerSlice'
import SongCard from './SongCard'

// Griglia di brani, usata in Home, ricerca, preferiti e artista.
// Premendo play su un brano, la coda diventa TUTTA la lista mostrata.
function SongGrid({ songs }) {
  const dispatch = useDispatch()

  return (
    <Row xs={2} sm={3} lg={4} xxl={5} className="g-2 g-md-3">
      {songs.map((song, index) => (
        <Col key={song.id}>
          <SongCard song={song} onPlay={() => dispatch(playQueue({ queue: songs, index }))} />
        </Col>
      ))}
    </Row>
  )
}

export default SongGrid
