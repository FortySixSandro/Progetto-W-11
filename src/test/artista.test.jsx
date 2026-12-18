// Test della pagina artista (RTK Query) con fetch simulato
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import songsReducer from '../redux/songsSlice'
import likedReducer from '../redux/likedSlice'
import playerReducer from '../redux/playerSlice'
import recentReducer from '../redux/recentSlice'
import { artistApi } from '../api/artistApi'
import ArtistPage from '../pages/ArtistPage'

const b = (id, artista) => ({
  id, title: 'Brano ' + id, duration: 100, preview: 'p.mp3',
  artist: { name: artista }, album: { cover_medium: id + '.jpg', title: 'Al' },
})

// RTK Query usa Request/fetch: simulo una risposta valida per Request
function rispondi(corpo, status = 200) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
    new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } })
  )
}

function mostra(percorso = '/artista/Queen') {
  const store = configureStore({
    reducer: {
      songs: songsReducer, liked: likedReducer, player: playerReducer, recent: recentReducer,
      [artistApi.reducerPath]: artistApi.reducer,
    },
    middleware: (gdm) => gdm().concat(artistApi.middleware),
  })
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[percorso]}>
        <Routes><Route path="/artista/:nome" element={<ArtistPage />} /></Routes>
      </MemoryRouter>
    </Provider>
  )
  return store
}

afterEach(() => vi.restoreAllMocks())

describe('ArtistPage', () => {
  it('mostra il nome e, durante il caricamento, niente brani', () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}))
    mostra()
    expect(screen.getByRole('heading', { name: 'Queen' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Riproduci tutti' })).toBeNull()
  })

  it('chiama l\'API con il nome codificato', async () => {
    const spia = rispondi({ data: [] })
    mostra('/artista/Daft%20Punk')
    await screen.findByText('Nessun brano trovato.')
    const richiesta = spia.mock.calls[0][0]
    const url = typeof richiesta === 'string' ? richiesta : richiesta.url
    expect(url).toContain('search?q=Daft%20Punk')
    expect(screen.getByRole('heading', { name: 'Daft Punk' })).toBeInTheDocument()
  })

  it('mostra solo i brani dell\'artista (ignora maiuscole)', async () => {
    rispondi({ data: [b(1, 'Queen'), b(2, 'Altro'), b(3, 'QUEEN')] })
    mostra()
    await screen.findByText('Brano 1')
    expect(screen.getByText('Brano 3')).toBeInTheDocument()
    expect(screen.queryByText('Brano 2')).toBeNull()
  })

  it('se nessun brano ha quel nome artista mostra comunque i risultati', async () => {
    rispondi({ data: [b(1, 'Altro')] })
    mostra()
    expect(await screen.findByText('Brano 1')).toBeInTheDocument()
  })

  it('nessun risultato: messaggio e niente Riproduci tutti', async () => {
    rispondi({ data: [] })
    mostra()
    expect(await screen.findByText('Nessun brano trovato.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Riproduci tutti' })).toBeNull()
  })

  it('risposta senza "data": nessun brano trovato (non crasha)', async () => {
    rispondi({})
    mostra()
    expect(await screen.findByText('Nessun brano trovato.')).toBeInTheDocument()
  })

  it('errore del server: mostra l\'avviso', async () => {
    rispondi({ error: 'x' }, 500)
    mostra()
    expect(await screen.findByText(/qualcosa è andato storto/i)).toBeInTheDocument()
    expect(screen.getByText(/500/)).toBeInTheDocument()
  })

  it('Riproduci tutti avvia la coda con i brani dell\'artista', async () => {
    rispondi({ data: [b(1, 'Queen'), b(2, 'Altro'), b(3, 'Queen')] })
    const store = mostra()
    fireEvent.click(await screen.findByRole('button', { name: 'Riproduci tutti' }))
    const { queue, index, isPlaying } = store.getState().player
    expect(queue.map((x) => x.id)).toEqual([1, 3])
    expect(index).toBe(0)
    expect(isPlaying).toBe(true)
  })
})
