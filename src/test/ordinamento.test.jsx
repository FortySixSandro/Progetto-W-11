// Test dell'ordinamento dei risultati (funzione e select nella pagina)
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import songsReducer from '../redux/songsSlice'
import likedReducer from '../redux/likedSlice'
import SearchResults from '../pages/SearchResults'
import { ordinaBrani } from '../utils/ordina'
import { formatDurata } from '../utils/formatDurata'

const b = (id, title, duration) => ({ id, title, duration, artist: { name: 'A' }, album: { cover_medium: id + '.jpg', title: 'Al' } })
const brani = [b(1, 'Zeta', 300), b(2, 'àncora', 200), b(3, 'Beta', 100)]

describe('ordinaBrani', () => {
  it('rilevanza: stesso ordine (stesso array)', () => {
    expect(ordinaBrani(brani, 'rilevanza')).toBe(brani)
  })

  it('titolo: ordine alfabetico italiano (àncora prima di Beta)', () => {
    expect(ordinaBrani(brani, 'titolo').map((x) => x.id)).toEqual([2, 3, 1])
  })

  it('durata: dalla più breve alla più lunga', () => {
    expect(ordinaBrani(brani, 'durata').map((x) => x.id)).toEqual([3, 2, 1])
    expect(ordinaBrani(brani, 'durata').map((x) => x.duration)).toEqual([100, 200, 300])
  })

  it('non muta l\'array originale', () => {
    const copia = [...brani]
    const congelato = Object.freeze([...brani])
    ordinaBrani(congelato, 'titolo')
    ordinaBrani(congelato, 'durata')
    ordinaBrani(brani, 'durata')
    expect(brani).toEqual(copia)
  })

  it('titolo e durata restituiscono un array nuovo', () => {
    expect(ordinaBrani(brani, 'titolo')).not.toBe(brani)
  })

  it('lista vuota: resta vuota', () => {
    expect(ordinaBrani([], 'titolo')).toEqual([])
  })
})

describe('formatDurata', () => {
  it.each([
    [0, '0:00'],
    [5, '0:05'],
    [212, '3:32'],
    [3599, '59:59'],
    [3600, '1 h 00 min'],
    [4000, '1 h 06 min'],
    [7384, '2 h 03 min'],
  ])('%i secondi -> %s', (secondi, atteso) => {
    expect(formatDurata(secondi)).toBe(atteso)
  })
})

describe('pagina SearchResults: select Ordina i risultati', () => {
  async function mostra() {
    const store = configureStore({ reducer: { songs: songsReducer, liked: likedReducer } })
    // fetch simulato: restituisce i 3 brani
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 200, json: async () => ({ data: brani }) })
    const { container } = render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/search?q=x']}><SearchResults /></MemoryRouter>
      </Provider>
    )
    const select = await screen.findByLabelText('Ordina i risultati')
    const titoli = () => [...container.querySelectorAll('.card-title')].map((e) => e.textContent)
    return { store, select, titoli }
  }
  afterEach(() => vi.restoreAllMocks())

  it('parte da Rilevanza (ordine di Deezer)', async () => {
    const { select, titoli } = await mostra()
    expect(select).toHaveValue('rilevanza')
    expect(titoli()).toEqual(['Zeta', 'àncora', 'Beta'])
  })

  it('cambiando in Titolo e in Durata riordina la griglia', async () => {
    const { select, titoli } = await mostra()
    fireEvent.change(select, { target: { value: 'titolo' } })
    expect(titoli()).toEqual(['àncora', 'Beta', 'Zeta'])
    fireEvent.change(select, { target: { value: 'durata' } })
    expect(titoli()).toEqual(['Beta', 'àncora', 'Zeta'])
    fireEvent.change(select, { target: { value: 'rilevanza' } })
    expect(titoli()).toEqual(['Zeta', 'àncora', 'Beta'])
  })

  it('l\'ordinamento non cambia l\'ordine nello state di Redux', async () => {
    const { store, select } = await mostra()
    fireEvent.change(select, { target: { value: 'titolo' } })
    expect(store.getState().songs.ricerca.items.map((x) => x.id)).toEqual([1, 2, 3])
  })
})
