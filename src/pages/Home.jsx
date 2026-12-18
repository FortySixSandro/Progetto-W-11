import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchSezione, SEZIONI_HOME } from '../redux/songsSlice'
import SongGrid from '../components/SongGrid'
import StatoCaricamento from '../components/StatoCaricamento'

function Home() {
  const dispatch = useDispatch()
  const sezioni = useSelector((state) => state.songs.sezioni)

  useEffect(() => {
    // Avvia le 3 richieste; il cleanup le annulla se lasci la pagina
    const richieste = SEZIONI_HOME.map((s) => dispatch(fetchSezione(s)))
    return () => richieste.forEach((r) => r.abort())
  }, [dispatch])

  return (
    <>
      {SEZIONI_HOME.map((s) => {
        const dati = sezioni[s.key]
        return (
          <section key={s.key} className="mb-5">
            <h2 className="fs-4 mb-3">{s.titolo}</h2>
            <StatoCaricamento status={dati?.status} error={dati?.error} />
            {dati?.items.length > 0 && <SongGrid songs={dati.items} />}
          </section>
        )
      })}
    </>
  )
}

export default Home
