// Test del playerSlice: coda, avanti/indietro, ripeti, volume
import playerReducer, {
  playQueue, togglePlay, nextTrack, prevTrack, toggleRepeat, setVolume,
  selectCurrentTrack, selectHasNext,
} from '../redux/playerSlice'

const b = (id) => ({ id, title: 'Brano ' + id })
const coda = [b(1), b(2), b(3)]
const iniziale = () => playerReducer(undefined, { type: 'init' })
const avvia = (index = 0, repeat) => {
  let s = playerReducer(iniziale(), playQueue({ queue: coda, index }))
  if (repeat === 'all') s = playerReducer(s, toggleRepeat())
  if (repeat === 'one') s = playerReducer(playerReducer(s, toggleRepeat()), toggleRepeat())
  return s
}

describe('playerSlice', () => {
  it('stato iniziale: nessun brano, fermo, casuale no, ripeti no, volume 0.7', () => {
    expect(iniziale()).toEqual({ queue: [], index: -1, isPlaying: false, shuffle: false, repeat: 'off', volume: 0.7 })
  })

  describe('playQueue', () => {
    it('imposta coda e indice e parte', () => {
      const s = avvia(1)
      expect(s).toMatchObject({ queue: coda, index: 1, isPlaying: true })
      expect(selectCurrentTrack({ player: s })).toEqual(b(2))
    })
    it('senza index parte dal primo', () => {
      const s = playerReducer(iniziale(), playQueue({ queue: coda }))
      expect(s.index).toBe(0)
    })
    it('coda vuota o indice fuori dai limiti: non cambia nulla', () => {
      expect(playerReducer(iniziale(), playQueue({ queue: [], index: 0 }))).toEqual(iniziale())
      expect(playerReducer(iniziale(), playQueue({ queue: coda, index: 3 }))).toEqual(iniziale())
      expect(playerReducer(iniziale(), playQueue({ queue: coda, index: -1 }))).toEqual(iniziale())
    })
  })

  describe('togglePlay', () => {
    it('alterna play e pausa', () => {
      const pausa = playerReducer(avvia(), togglePlay())
      expect(pausa.isPlaying).toBe(false)
      expect(playerReducer(pausa, togglePlay()).isPlaying).toBe(true)
    })
    it('senza brano non fa nulla', () => {
      expect(playerReducer(iniziale(), togglePlay()).isPlaying).toBe(false)
    })
  })

  describe('nextTrack', () => {
    it('passa al brano successivo', () => {
      expect(playerReducer(avvia(0), nextTrack()).index).toBe(1)
    })
    it('a fine coda senza ripeti si ferma e resta sull\'ultimo', () => {
      const s = playerReducer(avvia(2), nextTrack())
      expect(s.index).toBe(2)
      expect(s.isPlaying).toBe(false)
    })
    it('a fine coda con ripeti coda torna al primo e continua', () => {
      const s = playerReducer(avvia(2, 'all'), nextTrack())
      expect(s.index).toBe(0)
      expect(s.isPlaying).toBe(true)
    })
    it('senza brano non fa nulla', () => {
      expect(playerReducer(iniziale(), nextTrack())).toEqual(iniziale())
    })
  })

  describe('prevTrack', () => {
    it('torna al brano precedente', () => {
      expect(playerReducer(avvia(2), prevTrack()).index).toBe(1)
    })
    it('al primo brano resta lì', () => {
      expect(playerReducer(avvia(0), prevTrack()).index).toBe(0)
    })
    it('senza brano resta a -1', () => {
      expect(playerReducer(iniziale(), prevTrack()).index).toBe(-1)
    })
  })

  it('toggleRepeat cicla off -> all -> one -> off', () => {
    let s = iniziale()
    const giri = []
    for (let i = 0; i < 3; i++) { s = playerReducer(s, toggleRepeat()); giri.push(s.repeat) }
    expect(giri).toEqual(['all', 'one', 'off'])
  })

  describe('setVolume', () => {
    it.each([[0.3, 0.3], [0, 0], [1, 1], [-2, 0], [5, 1], ['0.5', 0.5], ['boh', 0], [undefined, 0]])(
      'setVolume(%s) -> %s',
      (ingresso, atteso) => {
        expect(playerReducer(iniziale(), setVolume(ingresso)).volume).toBe(atteso)
      }
    )
  })

  describe('selettori', () => {
    it('selectCurrentTrack è null senza brano', () => {
      expect(selectCurrentTrack({ player: iniziale() })).toBeNull()
    })
    it('selectHasNext: vero se c\'è un brano dopo', () => {
      expect(selectHasNext({ player: avvia(0) })).toBe(true)
    })
    it('selectHasNext: falso sull\'ultimo senza ripeti, vero con ripeti coda', () => {
      expect(selectHasNext({ player: avvia(2) })).toBe(false)
      expect(selectHasNext({ player: avvia(2, 'all') })).toBe(true)
    })
    it('selectHasNext: falso senza brano', () => {
      expect(selectHasNext({ player: iniziale() })).toBe(false)
    })
  })
})
