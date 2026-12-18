import { useSelector } from 'react-redux'
import { selectLiked } from '../redux/likedSlice'
import SongGrid from '../components/SongGrid'

function Preferiti() {
  const preferiti = useSelector(selectLiked)

  return (
    <>
      <h2 className="fs-4 mb-3">Preferiti</h2>
      {preferiti.length === 0 ? (
        <p>Non hai ancora brani preferiti. Premi il cuore su un brano!</p>
      ) : (
        <SongGrid songs={preferiti} />
      )}
    </>
  )
}

export default Preferiti
