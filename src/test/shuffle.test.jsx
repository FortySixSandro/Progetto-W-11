// Test della riproduzione casuale (shuffle) nel playerSlice
import playerReducer, { playQueue, toggleShuffle, nextTrack } from '../redux/playerSlice'

const b = (id) => ({ id, title: 'Brano ' + id })
const coda = (n) => Array.from({ length: n }, (_, i) => b(i + 1))
const iniziale = () => playerReducer(undefined, { type: 'init' })
const avvia = (n, index, shuffle) => {
  let s = playerReducer(iniziale(), playQueue({ queue: coda(n), index }))
  if (shuffle) s = playerReducer(s, toggleShuffle())
  return s
}
// action nextTrack con il "numero casuale" deciso da noi
const prossimoCon = (stato, numero) => playerReducer(stato, { type: 'player/nextTrack', payload: numero })

describe('shuffle', () => {
  it('toggleShuffle accende e spegne', () => {
    const acceso = playerReducer(iniziale(), toggleShuffle())
    expect(acceso.shuffle).toBe(true)
    expect(playerReducer(acceso, toggleShuffle()).shuffle).toBe(false)
  })

  it('nextTrack() usa Math.random come payload', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.25)
    expect(nextTrack().payload).toBe(0.25)
    vi.restoreAllMocks()
  })

  it('con shuffle non sceglie MAI il brano attuale (tutti i valori e tutti gli indici)', () => {
    const n = 5
    for (let index = 0; index < n; index++) {
      for (const casuale of [0, 0.1, 0.25, 0.5, 0.75, 0.99, 0.999999]) {
        const s = prossimoCon(avvia(n, index, true), casuale)
        expect(s.index).not.toBe(index)
        expect(s.index).toBeGreaterThanOrEqual(0)
        expect(s.index).toBeLessThan(n)
      }
    }
  })

  it('raggiunge tutti gli altri brani (nessuno escluso)', () => {
    const n = 4
    const index = 2
    const raggiunti = new Set()
    for (let i = 0; i < 100; i++) raggiunti.add(prossimoCon(avvia(n, index, true), i / 100).index)
    expect([...raggiunti].sort()).toEqual([0, 1, 3])
  })

  it('valori noti: payload 0 -> primo altro, payload ~1 -> ultimo altro', () => {
    expect(prossimoCon(avvia(3, 0, true), 0).index).toBe(1)
    expect(prossimoCon(avvia(3, 0, true), 0.99).index).toBe(2)
    expect(prossimoCon(avvia(3, 2, true), 0).index).toBe(0)
    expect(prossimoCon(avvia(3, 2, true), 0.99).index).toBe(1)
  })

  it('con shuffle il brano continua a suonare, anche all\'ultimo indice', () => {
    const s = prossimoCon(avvia(3, 2, true), 0.5)
    expect(s.isPlaying).toBe(true)
  })

  it('coda di 1 brano con shuffle: logica normale (si ferma, non cambia indice)', () => {
    const s = prossimoCon(avvia(1, 0, true), 0.5)
    expect(s.index).toBe(0)
    expect(s.isPlaying).toBe(false)
  })

  it('shuffle spento: va al brano dopo, ignorando il payload', () => {
    expect(prossimoCon(avvia(3, 0, false), 0.99).index).toBe(1)
    expect(prossimoCon(avvia(3, 1, false), 0).index).toBe(2)
  })

  it('shuffle spento a fine coda: si ferma; con ripeti coda ricomincia', () => {
    expect(prossimoCon(avvia(3, 2, false), 0.5).isPlaying).toBe(false)
    let s = avvia(3, 2, false)
    s = playerReducer(s, { type: 'player/toggleRepeat' })
    expect(prossimoCon(s, 0.5).index).toBe(0)
  })

  it('senza brano in riproduzione non cambia nulla', () => {
    const s = playerReducer(playerReducer(iniziale(), toggleShuffle()), { type: 'player/nextTrack', payload: 0.5 })
    expect(s.index).toBe(-1)
  })

  it('nextTrack() reale (Math.random simulato) con shuffle sceglie un altro brano', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    const s = playerReducer(avvia(5, 2, true), nextTrack())
    expect(s.index).not.toBe(2)
    vi.restoreAllMocks()
  })
})
