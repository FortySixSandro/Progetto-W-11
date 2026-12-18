// Test della pagina 404 (rotta '*') e del fix di fetchSezione annullato
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import NotFound from '../pages/NotFound'
import songsReducer, { fetchSezione } from '../redux/songsSlice'

describe('pagina 404', () => {
  const vai = (percorso) =>
    render(
      <MemoryRouter initialEntries={[percorso]}>
        <Routes>
          <Route path="/" element={<p>Home finta</p>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </MemoryRouter>
    )

  it('un percorso sconosciuto mostra 404 e il messaggio', () => {
    vai('/boh/non-esiste')
    expect(screen.getByText('404')).toBeInTheDocument()
    expect(screen.getByText('Questa pagina non esiste.')).toBeInTheDocument()
  })

  it('il link riporta alla Home', () => {
    vai('/x')
    expect(screen.getByRole('link', { name: /torna alla home/i })).toHaveAttribute('href', '/')
  })

  it('un percorso valido non mostra il 404', () => {
    vai('/')
    expect(screen.queryByText('404')).toBeNull()
  })
})

describe('fetchSezione annullato', () => {
  const sezione = { key: 'queen', query: 'queen' }
  const creaStore = () => configureStore({ reducer: { songs: songsReducer } })
  // fetch che non risponde mai ma reagisce all'annullamento
  const fetchSospeso = () =>
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      (_url, { signal }) =>
        new Promise((_, reject) => signal.addEventListener('abort', () => reject(new DOMException('x', 'AbortError'))))
    )
  afterEach(() => vi.restoreAllMocks())

  it('se annullata la sezione torna idle, non resta loading né failed', async () => {
    fetchSospeso()
    const store = creaStore()
    const richiesta = store.dispatch(fetchSezione(sezione))
    expect(store.getState().songs.sezioni.queen.status).toBe('loading')
    richiesta.abort()
    await richiesta
    expect(store.getState().songs.sezioni.queen.status).toBe('idle')
    expect(store.getState().songs.sezioni.queen.error).toBeNull()
  })

  it('se nel frattempo è partita un\'altra richiesta, quella nuova resta loading', async () => {
    fetchSospeso()
    const store = creaStore()
    const vecchia = store.dispatch(fetchSezione(sezione))
    const nuova = store.dispatch(fetchSezione(sezione))
    vecchia.abort()
    await vecchia
    expect(store.getState().songs.sezioni.queen.status).toBe('loading')
    nuova.abort()
    await nuova
    expect(store.getState().songs.sezioni.queen.status).toBe('idle')
  })

  it('un annullo dopo il successo non cambia nulla', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 200, json: async () => ({ data: [{ id: 1 }] }) })
    const store = creaStore()
    const richiesta = store.dispatch(fetchSezione(sezione))
    await richiesta
    richiesta.abort()
    expect(store.getState().songs.sezioni.queen.status).toBe('succeeded')
  })
})
