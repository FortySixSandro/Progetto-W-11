import { useDispatch, useSelector } from 'react-redux'
import { goToTrack, selectQueue, selectQueueIndex } from '../redux/playerSlice'

// Lista "In coda": i brani della coda del player. Si può cliccare per saltare a un brano.
function QueueList() {
  const dispatch = useDispatch()
  const coda = useSelector(selectQueue)
  const indice = useSelector(selectQueueIndex)

  if (coda.length === 0) return null

  return (
    <section className="queue-list mt-4" aria-label="Brani in coda">
      <h2 className="fs-6 fw-bold px-2 mb-2">In coda</h2>
      <ul className="list-unstyled mb-0">
        {coda.map((brano, i) => (
          <li key={brano.id + '-' + i}>
            <button
              type="button"
              className={'queue-item' + (i === indice ? ' corrente' : '')}
              onClick={() => dispatch(goToTrack(i))}
              aria-current={i === indice ? 'true' : undefined}
            >
              <img src={brano.album?.cover_small} alt="" width="40" height="40" className="rounded" />
              <span className="queue-testo">
                <span className="queue-titolo">{brano.title}</span>
                <small className="queue-artista">{brano.artist?.name}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default QueueList
