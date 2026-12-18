// Test della ricerca: fetch simulato con vi.spyOn, nessuna chiamata reale
import { configureStore } from '@reduxjs/toolkit'
import songsReducer, { searchSongs, fetchSezione } from '../redux/songsSlice'

const creaStore = () => configureStore({ reducer: { songs: songsReducer } })
const risposta = (dati, ok = true, status = 200) => ({ ok, status, json: async () => dati })

describe('ricerca brani', () => {
  afterEach(() => vi.restoreAllMocks())

  it('searchSongs successo: salva query, brani e status succeeded', async () => {
    const brani = [{ id: 1, title: 'Radio Ga Ga' }, { id: 2, title: 'Under Pressure' }]
    const spia = vi.spyOn(globalThis, 'fetch').mockResolvedValue(risposta({ data: brani }))
    const store = creaStore()

    await store.dispatch(searchSongs('queen'))

    expect(spia).toHaveBeenCalledTimes(1)
    expect(spia.mock.calls[0][0]).toContain('q=queen')
    expect(store.getState().songs.ricerca).toMatchObject({ query: 'queen', items: brani, status: 'succeeded' })
  })

  it('codifica la query nell\'URL', async () => {
    const spia = vi.spyOn(globalThis, 'fetch').mockResolvedValue(risposta({ data: [] }))
    await creaStore().dispatch(searchSongs('daft punk'))
    expect(spia.mock.calls[0][0]).toContain('q=daft%20punk')
  })

  it('durante la richiesta lo status è loading', () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}))
    const store = creaStore()
    store.dispatch(searchSongs('queen'))
    expect(store.getState().songs.ricerca.status).toBe('loading')
  })

  it('errore del server: status failed con messaggio', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(risposta({}, false, 500))
    const store = creaStore()
    await store.dispatch(searchSongs('queen'))
    const { status, error } = store.getState().songs.ricerca
    expect(status).toBe('failed')
    expect(error).toContain('500')
  })

  it('risposta senza "data": lista vuota', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(risposta({}))
    const store = creaStore()
    await store.dispatch(searchSongs('zzz'))
    expect(store.getState().songs.ricerca).toMatchObject({ items: [], status: 'succeeded' })
  })

  it('una richiesta annullata non diventa errore', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      (_url, { signal }) =>
        new Promise((_, reject) => signal.addEventListener('abort', () => reject(new DOMException('x', 'AbortError'))))
    )
    const store = creaStore()
    const richiesta = store.dispatch(searchSongs('queen'))
    richiesta.abort()
    await richiesta
    expect(store.getState().songs.ricerca.status).not.toBe('failed')
  })

  it('fetchSezione tiene al massimo 8 brani', async () => {
    const brani = Array.from({ length: 12 }, (_, i) => ({ id: i }))
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(risposta({ data: brani }))
    const store = creaStore()
    await store.dispatch(fetchSezione({ key: 'queen', query: 'queen' }))
    expect(store.getState().songs.sezioni.queen.items).toHaveLength(8)
  })
})
