import { Button } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { selectLiked, selectNumeroLiked, selectDurataTotale, clearLiked } from '../redux/likedSlice'
import { formatDurata } from '../utils/formatDurata'
import SongGrid from '../components/SongGrid'

function Preferiti() {
  const dispatch = useDispatch()
  const preferiti = useSelector(selectLiked)
  const numero = useSelector(selectNumeroLiked)
  const durataTotale = useSelector(selectDurataTotale)

  return (
    <>
      <h2 className="fs-4 mb-3">Preferiti</h2>
      {numero === 0 ? (
        <p>Non hai ancora brani preferiti. Premi il cuore su un brano!</p>
      ) : (
        <>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <p className="mb-0 text-secondary">
              {numero} {numero === 1 ? 'brano' : 'brani'} · {formatDurata(durataTotale)}
            </p>
            <Button variant="outline-danger" size="sm" onClick={() => dispatch(clearLiked())}>
              Svuota
            </Button>
          </div>
          <SongGrid songs={preferiti} />
        </>
      )}
    </>
  )
}

export default Preferiti
