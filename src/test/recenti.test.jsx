// Test dei recenti: recentSlice reagisce a playQueue (extraReducers) e si salva nel localStorage
import { configureStore } from '@reduxjs/toolkit'
import playerReducer, { playQueue } from '../redux/playerSlice'
import recentReducer, { selectRecent } from '../redux/recentSlice'
import { loadState, saveState } from '../redux/storage'

const b = (id) => ({ id, title: 'Brano ' + id })
const creaStore = (preloadedState) =>
  configureStore({ reducer: { player: playerReducer, recent: recentReducer }, preloadedState })
const ids = (store) => selectRecent(store.getState()).map((x) => x.id)

describe('recentSlice', () => {
  it('parte vuoto', () => {
    expect(ids(creaStore())).toEqual([])
  })

  it('playQueue aggiunge il brano scelto (non tutta la coda)', () => {
    const store = creaStore()
    store.dispatch(playQueue({ queue: [b(1), b(2), b(3)], index: 1 }))
    expect(ids(store)).toEqual([2])
  })

  it('il più recente va in testa', () => {
    const store = creaStore()
    store.dispatch(playQueue({ queue: [b(1), b(2)], index: 0 }))
    store.dispatch(playQueue({ queue: [b(1), b(2)], index: 1 }))
    expect(ids(store)).toEqual([2, 1])
  })

  it('niente doppioni: un brano riascoltato risale in testa', () => {
    const store = creaStore()
    const lista = [b(1), b(2), b(3)]
    store.dispatch(playQueue({ queue: lista, index: 0 }))
    store.dispatch(playQueue({ queue: lista, index: 1 }))
    store.dispatch(playQueue({ queue: lista, index: 2 }))
    store.dispatch(playQueue({ queue: lista, index: 0 }))
    expect(ids(store)).toEqual([1, 3, 2])
  })

  it('al massimo 10 brani: il più vecchio esce', () => {
    const store = creaStore()
    const lista = Array.from({ length: 12 }, (_, i) => b(i + 1))
    lista.forEach((_, i) => store.dispatch(playQueue({ queue: lista, index: i })))
    expect(ids(store)).toHaveLength(10)
    expect(ids(store)[0]).toBe(12)
    expect(ids(store)).not.toContain(1)
    expect(ids(store)).not.toContain(2)
  })

  it('una playQueue rifiutata (coda vuota) non aggiunge nulla', () => {
    const store = creaStore()
    store.dispatch(playQueue({ queue: [], index: 0 }))
    expect(ids(store)).toEqual([])
  })

  it('selectRecent senza la fetta recent restituisce []', () => {
    expect(selectRecent({})).toEqual([])
  })
})

describe('persistenza dei recenti', () => {
  beforeEach(() => localStorage.clear())

  it('saveState salva i recenti se ce ne sono, e loadState li rilegge', () => {
    saveState({ liked: { items: [] }, recent: { items: [b(1), b(2)] } })
    expect(loadState()).toEqual({ liked: { items: [] }, recent: { items: [b(1), b(2)] } })
  })

  it('recenti vuoti: non vengono scritti', () => {
    saveState({ liked: { items: [] }, recent: { items: [] } })
    expect(JSON.parse(localStorage.getItem('spotify-redux'))).toEqual({ liked: { items: [] } })
  })

  it('dati vecchi senza recenti: loadState non inventa la chiave recent', () => {
    localStorage.setItem('spotify-redux', JSON.stringify({ liked: { items: [] } }))
    expect(loadState()).toEqual({ liked: { items: [] } })
  })

  it('recent con forma sbagliata viene ignorato, i preferiti restano', () => {
    localStorage.setItem('spotify-redux', JSON.stringify({ liked: { items: [b(9)] }, recent: { items: 'no' } }))
    expect(loadState()).toEqual({ liked: { items: [b(9)] } })
  })

  it('lo store vero riprende i recenti all\'avvio e li salva dopo playQueue', async () => {
    vi.resetModules()
    localStorage.setItem('spotify-redux', JSON.stringify({ liked: { items: [] }, recent: { items: [b(1)] } }))
    const { store } = await import('../redux/store')
    const { playQueue: pq } = await import('../redux/playerSlice')
    expect(store.getState().recent.items).toEqual([b(1)])
    store.dispatch(pq({ queue: [b(5)], index: 0 }))
    expect(JSON.parse(localStorage.getItem('spotify-redux')).recent.items.map((x) => x.id)).toEqual([5, 1])
  })
})
