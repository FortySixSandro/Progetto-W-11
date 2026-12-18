// Test della persistenza dei preferiti nel localStorage
import { loadState, saveState } from '../redux/storage'

const CHIAVE = 'spotify-redux'
const brano = { id: 1, title: 'Brano', duration: 200 }

describe('storage: loadState / saveState', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('senza dati salvati loadState restituisce undefined', () => {
    expect(loadState()).toBeUndefined()
  })

  it('saveState poi loadState restituisce gli stessi preferiti', () => {
    saveState({ liked: { items: [brano] }, songs: { qualcosa: 1 } })
    expect(loadState()).toEqual({ liked: { items: [brano] } })
  })

  it('salva solo i preferiti, non le altre parti dello state', () => {
    saveState({ liked: { items: [brano] }, songs: { ricerca: { items: [1, 2] } } })
    expect(JSON.parse(localStorage.getItem(CHIAVE))).toEqual({ liked: { items: [brano] } })
  })

  it('JSON rotto: undefined e nessuna eccezione', () => {
    localStorage.setItem(CHIAVE, '{non è json')
    expect(loadState()).toBeUndefined()
  })

  it.each([
    ['null', 'null'],
    ['oggetto vuoto', '{}'],
    ['liked senza items', '{"liked":{}}'],
    ['items non è una lista', '{"liked":{"items":"ciao"}}'],
    ['un numero', '42'],
  ])('dati con forma sbagliata (%s): undefined', (_nome, testo) => {
    localStorage.setItem(CHIAVE, testo)
    expect(loadState()).toBeUndefined()
  })

  it('saveState non lancia se il localStorage è pieno', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('piena', 'QuotaExceededError')
    })
    expect(() => saveState({ liked: { items: [brano] } })).not.toThrow()
  })

  it('loadState non lancia se getItem fallisce', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('accesso negato')
    })
    expect(loadState()).toBeUndefined()
  })
})

describe('store: collegamento con il localStorage', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules() // lo store si crea all'import: lo rileggo da capo
  })

  it('all\'avvio riprende i preferiti salvati', async () => {
    localStorage.setItem(CHIAVE, JSON.stringify({ liked: { items: [brano] } }))
    const { store } = await import('../redux/store')
    expect(store.getState().liked.items).toEqual([brano])
  })

  it('con dati rotti parte con lo stato iniziale', async () => {
    localStorage.setItem(CHIAVE, 'rotto!!')
    const { store } = await import('../redux/store')
    expect(store.getState().liked.items).toEqual([])
  })

  it('a ogni modifica salva nel localStorage', async () => {
    const { store } = await import('../redux/store')
    const { toggleLike } = await import('../redux/likedSlice')
    store.dispatch(toggleLike(brano))
    expect(JSON.parse(localStorage.getItem(CHIAVE))).toEqual({ liked: { items: [brano] } })
  })
})
