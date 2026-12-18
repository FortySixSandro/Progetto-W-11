// Test della pagina Album (RTK Query) con fetch simulato, e del link all'album sulla card
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import songsReducer from '../redux/songsSlice'
import likedReducer from '../redux/likedSlice'
import playerReducer from '../redux/playerSlice'
import recentReducer from '../redux/recentSlice'
import { artistApi } from '../api/artistApi'
import AlbumPage from '../pages/AlbumPage'
import SongCard from '../components/SongCard'

const traccia = (id) => ({ id, title: 'Traccia ' + id, duration: 100, preview: 'p.mp3', artist: { name: 'Queen' } })
const albumApi = (n = 3) => ({
  id: 77, title: 'A Night at the Opera', cover_big: 'big.jpg', cover_medium: 'med.jpg', cover_small: 'sm.jpg',
  artist: { id: 1, name: 'Queen' },
  tracks: { data: Array.from({ length: n }, (_, i) => traccia(i + 1)) },
})

const rispondi = (corpo, status = 200) =>
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
    new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } })
  )

function creaStore() {
  return configureStore({
    reducer: {
      songs: songsReducer, liked: likedReducer, player: playerReducer, recent: recentReducer,
      [artistApi.reducerPath]: artistApi.reducer,
    },
    middleware: (gdm) => gdm().concat(artistApi.middleware),
  })
}
function mostra(percorso = '/album/77') {
  const store = creaStore()
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[percorso]}>
        <Routes><Route path="/album/:id" element={<AlbumPage />} /></Routes>
      </MemoryRouter>
    </Provider>
  )
  return store
}

afterEach(() => vi.restoreAllMocks())

describe('AlbumPage', () => {
  it('durante il caricamento non mostra titolo né Riproduci tutti', () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}))
    mostra()
    expect(screen.queryByRole('heading', { level: 2 })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Riproduci tutti' })).toBeNull()
  })

  it('chiama album/<id> e mostra copertina, titolo, artista e numero di brani', async () => {
    const spia = rispondi(albumApi(3))
    mostra()
    expect(await screen.findByRole('heading', { name: 'A Night at the Opera' })).toBeInTheDocument()
    const richiesta = spia.mock.calls[0][0]
    expect(typeof richiesta === 'string' ? richiesta : richiesta.url).toContain('album/77')
    // l'alt col titolo è anche sulle card: la copertina grande è la prima
    expect(screen.getAllByAltText('A Night at the Opera')[0]).toHaveAttribute('src', 'big.jpg')
    // il link all'artista c'è anche sulle card: il primo è quello dell'intestazione
    expect(screen.getAllByRole('link', { name: 'Queen' })[0]).toHaveAttribute('href', '/artista/Queen')
    expect(screen.getByText('3 brani')).toBeInTheDocument()
    expect(screen.getByText('Traccia 2')).toBeInTheDocument()
  })
})

describe('AlbumPage: coda e casi limite', () => {
  it('Riproduci tutti avvia la coda dal primo brano', async () => {
    rispondi(albumApi(3))
    const store = mostra()
    fireEvent.click(await screen.findByRole('button', { name: 'Riproduci tutti' }))
    const { queue, index, isPlaying } = store.getState().player
    expect(queue.map((x) => x.id)).toEqual([1, 2, 3])
    expect(index).toBe(0)
    expect(isPlaying).toBe(true)
    // l'API non manda "album" nei brani: la pagina lo aggiunge
    expect(queue[0].album).toMatchObject({ id: 77, title: 'A Night at the Opera' })
    expect(store.getState().recent.items.map((x) => x.id)).toEqual([1])
  })

  it('album senza brani: "0 brani", messaggio e niente Riproduci tutti', async () => {
    rispondi(albumApi(0))
    mostra()
    expect(await screen.findByText('0 brani')).toBeInTheDocument()
    expect(screen.getByText('Nessun brano in questo album.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Riproduci tutti' })).toBeNull()
  })

  it('risposta senza tracks: non crasha', async () => {
    const { tracks, ...senza } = albumApi()
    void tracks
    rispondi(senza)
    mostra()
    expect(await screen.findByText('0 brani')).toBeInTheDocument()
  })

  it('errore del server: avviso con il codice e nessun titolo', async () => {
    rispondi({ error: 'x' }, 404)
    mostra()
    expect(await screen.findByText(/qualcosa è andato storto/i)).toBeInTheDocument()
    expect(screen.getByText(/404/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Riproduci tutti' })).toBeNull()
  })
})

describe('SongCard: link all\'album', () => {
  const brano = (album) => ({ id: 1, title: 'Brano', duration: 1, artist: { name: 'Queen' }, album })
  const conRouter = (song) =>
    render(
      <Provider store={creaStore()}>
        <MemoryRouter><SongCard song={song} /></MemoryRouter>
      </Provider>
    )

  it('con album.id la copertina è un link a /album/<id>', () => {
    conRouter(brano({ id: 9, title: 'Opera', cover_medium: 'c.jpg' }))
    expect(screen.getByRole('link', { name: "Vai all'album Opera" })).toHaveAttribute('href', '/album/9')
  })

  it('senza album.id la copertina non è un link', () => {
    conRouter(brano({ title: 'Opera', cover_medium: 'c.jpg' }))
    expect(screen.queryByRole('link', { name: /vai all'album/i })).toBeNull()
    expect(screen.getByAltText('Opera')).toBeInTheDocument()
  })

  it('fuori da un Router la card si disegna senza link', () => {
    render(<Provider store={creaStore()}><SongCard song={brano({ id: 9, title: 'Opera', cover_medium: 'c.jpg' })} /></Provider>)
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.getByAltText('Opera')).toBeInTheDocument()
  })
})
