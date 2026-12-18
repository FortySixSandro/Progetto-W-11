import { useEffect, useRef, useState } from 'react'
import { Button, Form, ProgressBar } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import {
  selectPlayer,
  selectCurrentTrack,
  selectHasNext,
  togglePlay,
  nextTrack,
  prevTrack,
  toggleRepeat,
  toggleShuffle,
  setVolume,
} from '../redux/playerSlice'
import { formatDurata } from '../utils/formatDurata'

const ETICHETTA_REPEAT = { off: 'Ripeti: no', all: 'Ripeti: coda', one: 'Ripeti: brano' }

// Player in basso. Lo stato (coda, play, volume) sta in Redux,
// l'elemento <audio> si comanda con useRef.
function Player() {
  const dispatch = useDispatch()
  const { queue, index, isPlaying, repeat, shuffle: casuale, volume } = useSelector(selectPlayer)
  const brano = useSelector(selectCurrentTrack)
  const haSuccessivo = useSelector(selectHasNext)

  const audioRef = useRef(null)
  const [tempo, setTempo] = useState(0) // secondi già riprodotti
  const [durata, setDurata] = useState(0) // durata dell'anteprima

  // Play/pausa e cambio brano: allinea <audio> allo stato
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !brano) return
    if (isPlaying) {
      // play() può essere rifiutato dal browser: ignoro l'errore
      audio.play().catch(() => {})
    } else {
      audio.pause()
    }
  }, [isPlaying, brano])

  // Volume
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  // Evento DOM: il brano è finito
  const alTermine = () => {
    const audio = audioRef.current
    // "ripeti brano", oppure "ripeti coda" con un solo brano: riparte lo stesso
    if (repeat === 'one' || (repeat === 'all' && queue.length === 1)) {
      audio.currentTime = 0
      audio.play().catch(() => {})
    } else {
      dispatch(nextTrack()) // passa al brano dopo (o si ferma a fine coda)
    }
  }

  // Precedente: se il brano è già avanti di qualche secondo, riparte da capo
  const precedente = () => {
    const audio = audioRef.current
    if (audio.currentTime > 3 || index === 0) {
      audio.currentTime = 0
    } else {
      dispatch(prevTrack())
    }
  }

  // Clic sulla barra: calcola dove si è cliccato e salta lì
  const cliccaBarra = (e) => {
    const audio = audioRef.current
    if (!audio || !durata) return
    const rettangolo = e.currentTarget.getBoundingClientRect()
    const rapporto = (e.clientX - rettangolo.left) / rettangolo.width
    audio.currentTime = Math.min(1, Math.max(0, rapporto)) * durata
  }

  const percentuale = durata ? (tempo / durata) * 100 : 0

  return (
    <footer className="player d-flex align-items-center gap-3 px-3">
      <audio
        ref={audioRef}
        src={brano?.preview}
        onTimeUpdate={(e) => setTempo(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDurata(e.currentTarget.duration)}
        onEnded={alTermine}
      />

      <div className="player-info d-flex align-items-center gap-2">
        {brano ? (
          <>
            <img src={brano.album.cover_small} alt="" width="48" height="48" />
            <div className="text-truncate">
              <div className="text-truncate">{brano.title}</div>
              <small className="text-secondary">{brano.artist.name}</small>
            </div>
          </>
        ) : (
          <span className="text-secondary">Nessun brano in riproduzione</span>
        )}
      </div>

      <div className="player-center flex-grow-1">
        <div className="d-flex justify-content-center gap-2 mb-1">
          <Button
            variant={casuale ? 'success' : 'outline-secondary'}
            size="sm"
            onClick={() => dispatch(toggleShuffle())}
            aria-label={casuale ? 'Casuale: sì' : 'Casuale: no'}
            aria-pressed={casuale}
            title={casuale ? 'Casuale: sì' : 'Casuale: no'}
          >
            🔀
          </Button>
          <Button variant="outline-secondary" size="sm" onClick={precedente} disabled={!brano} aria-label="Precedente">
            ⏮
          </Button>
          <Button
            variant="success"
            size="sm"
            onClick={() => dispatch(togglePlay())}
            disabled={!brano}
            aria-label={isPlaying ? 'Pausa' : 'Play'}
          >
            {isPlaying ? '⏸' : '▶'}
          </Button>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => dispatch(nextTrack())}
            disabled={!haSuccessivo}
            aria-label="Successivo"
          >
            ⏭
          </Button>
          <Button
            variant={repeat === 'off' ? 'outline-secondary' : 'success'}
            size="sm"
            onClick={() => dispatch(toggleRepeat())}
            aria-label={ETICHETTA_REPEAT[repeat]}
            title={ETICHETTA_REPEAT[repeat]}
          >
            {repeat === 'one' ? '🔂' : '🔁'}
          </Button>
        </div>
        <div className="d-flex align-items-center gap-2 small text-secondary">
          <span>{formatDurata(Math.floor(tempo))}</span>
          <div className="flex-grow-1 progress-click" onClick={cliccaBarra} data-testid="barra-avanzamento">
            <ProgressBar now={percentuale} variant="success" style={{ height: 6 }} />
          </div>
          <span>{formatDurata(Math.floor(durata))}</span>
        </div>
      </div>

      <div className="player-volume d-flex align-items-center gap-2">
        <span aria-hidden="true">🔊</span>
        <Form.Range
          min={0}
          max={1}
          step={0.05}
          value={volume}
          aria-label="Volume"
          onChange={(e) => dispatch(setVolume(e.target.value))}
        />
      </div>
    </footer>
  )
}

export default Player
