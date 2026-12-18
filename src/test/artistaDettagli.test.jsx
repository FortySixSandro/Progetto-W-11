// Test della pagina artista con info, brani più ascoltati e album; AlbumCard; getArtist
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
import AlbumCard from '../components/AlbumCard'

// un brano della ricerca; artistaId null = l'artista non ha l'id Deezer
const brano = (id, nomeArtista = 'Queen', artistaId = 412) => ({
  id, title: 'Brano ' + id, duration: 100, preview: 'p.mp3',
  artist: artistaId === null ? { name: nomeArtista } : { id: artistaId, name: nomeArtista },
  album: { id: 1, title: 'Al', cover_medium: 'c.jpg' },
})
const infoArtista = {
  id: 412, name: 'Queen', link: 'https://www.deezer.com/artist/412',
  picture_medium: 'medium.jpg', picture_big: 'big.jpg', picture_xl: 'xl.jpg',
  nb_fan: 1234567, nb_album: 89,
}
const album = (id, titolo, data) => ({ id, title: titolo, cover_medium: id + '.jpg', release_date: data })

// fetch simulato: risponde in base all'indirizzo. "risposte" decide cosa dare a ogni parte.
function simula(risposte) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (richiesta) => {
    const url = typeof richiesta === 'string' ? richiesta : richiesta.url
    let corpo = {}
    if (url.includes('/top')) corpo = risposte.top ?? { data: [] }
    else if (url.includes('/albums')) corpo = risposte.albums ?? { data: [] }
    else if (/artist\/\d+$/.test(url)) corpo = risposte.info ?? infoArtista
    else if (url.includes('search?q=')) corpo = risposte.ricerca ?? { data: [] }
    return new Response(JSON.stringify(corpo), { status: 200, headers: { 'Content-Type': 'application/json' } })
  })
}
const indirizzi = (spia) => spia.mock.calls.map(([r]) => (typeof r === 'string' ? r : r.url))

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

describe('ArtistPage con id artista', () => {
  const completo = {
    ricerca: { data: [brano(1), brano(2)] },
    top: { data: [brano(10), brano(11), brano(12)] },
    albums: { data: [album(5, 'Opera', '1975-11-21'), album(6, 'Jazz', '1978-11-10')] },
  }

  it('la prima richiesta è la ricerca per nome', async () => {
    const spia = simula(completo)
    mostra()
    await screen.findByText('Brano 10')
    expect(indirizzi(spia)[0]).toContain('search?q=Queen')
  })

  it('partono le 3 richieste con l\'id dell\'artista', async () => {
    const spia = simula(completo)
    mostra()
    await screen.findByText('Brano 10')
    const url = indirizzi(spia)
    expect(url.some((u) => /artist\/412$/.test(u))).toBe(true)
    expect(url.some((u) => u.includes('artist/412/top?limit=10'))).toBe(true)
    expect(url.some((u) => u.includes('artist/412/albums'))).toBe(true)
  })

  it('mostra la foto (alt = nome), fan e album in formato italiano, link a Deezer', async () => {
    simula(completo)
    mostra()
    const foto = await screen.findByAltText('Queen')
    expect(foto).toHaveAttribute('src', 'xl.jpg')
    expect(screen.getByText('1.234.567 fan · 89 album')).toBeInTheDocument()
    const link = screen.getByRole('link', { name: 'Apri su Deezer' })
    expect(link).toHaveAttribute('href', 'https://www.deezer.com/artist/412')
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('mostra le sezioni "Brani più ascoltati" e "Album"', async () => {
    simula(completo)
    mostra()
    expect(await screen.findByRole('heading', { name: 'Brani più ascoltati' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Album' })).toBeInTheDocument()
    expect(screen.getByText('Opera')).toBeInTheDocument()
    expect(screen.getByText('Jazz')).toBeInTheDocument()
  })

  it('la sezione brani usa i top, non quelli della ricerca', async () => {
    simula(completo)
    mostra()
    await screen.findByText('Brano 10')
    expect(screen.queryByText('Brano 1')).toBeNull()
  })

  it('Riproduci tutti usa la coda dei brani più ascoltati', async () => {
    simula(completo)
    const store = mostra()
    await screen.findByText('Brano 10')
    fireEvent.click(screen.getByRole('button', { name: 'Riproduci tutti' }))
    expect(store.getState().player.queue.map((x) => x.id)).toEqual([10, 11, 12])
  })
})

describe('ArtistPage: casi particolari', () => {
  it('senza artist.id nei brani le 3 richieste non partono', async () => {
    const spia = simula({ ricerca: { data: [brano(1, 'Queen', null), brano(2, 'Queen', null)] } })
    mostra()
    await screen.findByText('Brano 1')
    const url = indirizzi(spia)
    expect(url).toHaveLength(1)
    expect(url[0]).toContain('search?q=')
    expect(screen.queryByText(/ fan · /)).toBeNull()
    expect(screen.queryByRole('link', { name: 'Apri su Deezer' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Album' })).toBeNull()
    // il titolo è il nome nell'indirizzo e si vedono i brani della ricerca
    expect(screen.getByRole('heading', { name: 'Queen' })).toBeInTheDocument()
    expect(screen.getByText('Brano 2')).toBeInTheDocument()
  })

  it('se il top è vuoto usa i brani della ricerca', async () => {
    simula({ ricerca: { data: [brano(1), brano(2)] }, top: { data: [] }, albums: { data: [] } })
    const store = mostra()
    expect(await screen.findByText('Brano 1')).toBeInTheDocument()
    expect(screen.getByText('Brano 2')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Brani più ascoltati' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Riproduci tutti' }))
    expect(store.getState().player.queue.map((x) => x.id)).toEqual([1, 2])
  })

  it('senza album la sezione "Album" non compare', async () => {
    simula({ ricerca: { data: [brano(1)] }, top: { data: [brano(10)] }, albums: { data: [] } })
    mostra()
    await screen.findByText('Brano 10')
    await screen.findByText(/ fan · /)
    expect(screen.queryByRole('heading', { name: 'Album' })).toBeNull()
  })

  it('con un solo nome diverso nei risultati: nessun id, nessuna richiesta extra', async () => {
    const spia = simula({ ricerca: { data: [brano(1, 'Altro', 99)] } })
    mostra()
    await screen.findByText('Brano 1')
    expect(indirizzi(spia)).toHaveLength(1)
  })
})

describe('AlbumCard', () => {
  const mostraCard = (a) =>
    render(<MemoryRouter><AlbumCard album={a} /></MemoryRouter>)

  it('link a /album/<id> con aria-label, titolo e anno', () => {
    mostraCard(album(5, 'Opera', '1975-11-21'))
    const link = screen.getByRole('link', { name: "Vai all'album Opera" })
    expect(link).toHaveAttribute('href', '/album/5')
    expect(screen.getByText('Opera')).toBeInTheDocument()
    expect(screen.getByText('1975')).toBeInTheDocument()
    expect(screen.getByAltText('Opera')).toHaveAttribute('src', '5.jpg')
  })

  it('senza release_date non mostra l\'anno e non crasha', () => {
    mostraCard({ id: 6, title: 'Senza data', cover_medium: 'x.jpg' })
    expect(screen.getByText('Senza data')).toBeInTheDocument()
    expect(screen.queryByText(/^\d{4}$/)).toBeNull()
  })
})

describe('getArtist: transformResponse della foto', () => {
  // chiamo l'endpoint con uno store e guardo il risultato
  async function foto(risposta) {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(JSON.stringify(risposta), { status: 200, headers: { 'Content-Type': 'application/json' } })
    )
    const store = configureStore({
      reducer: { [artistApi.reducerPath]: artistApi.reducer },
      middleware: (gdm) => gdm().concat(artistApi.middleware),
    })
    const { data } = await store.dispatch(artistApi.endpoints.getArtist.initiate(412))
    return data
  }
  const base = { id: 412, name: 'Queen', nb_fan: 1, nb_album: 2, link: 'l' }

  it('preferisce picture_xl', async () => {
    const d = await foto({ ...base, picture_medium: 'm', picture_big: 'b', picture_xl: 'x' })
    expect(d.picture).toBe('x')
  })
  it('senza xl usa picture_big', async () => {
    const d = await foto({ ...base, picture_medium: 'm', picture_big: 'b' })
    expect(d.picture).toBe('b')
  })
  it('senza xl e big usa picture_medium', async () => {
    const d = await foto({ ...base, picture_medium: 'm' })
    expect(d.picture).toBe('m')
  })
  it('tiene id, nome, fan, album e link', async () => {
    const d = await foto({ ...base, picture_xl: 'x', altro: 'ignorato' })
    expect(d).toEqual({ id: 412, name: 'Queen', picture: 'x', nb_fan: 1, nb_album: 2, link: 'l' })
  })
})
