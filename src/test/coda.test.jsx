// Test della lista "In coda": goToTrack, QueueList e copertina del Player
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import songsReducer from '../redux/songsSlice'
import likedReducer from '../redux/likedSlice'
import recentReducer from '../redux/recentSlice'
import playerReducer, {
  playQueue, goToTrack, selectQueue, selectQueueIndex, selectCurrentTrack,
} from '../redux/playerSlice'
import QueueList from '../components/QueueList'
import Player from '../components/Player'

const b = (id, albumId = 100 + id) => ({
  id, title: 'Brano ' + id, duration: 100, preview: 'p' + id + '.mp3',
  artist: { name: 'Artista ' + id },
  album: { id: albumId, title: 'Album ' + id, cover_small: id + 's.jpg', cover_medium: id + 'm.jpg' },
})
const coda = [b(1), b(2), b(3)]
const iniziale = () => playerReducer(undefined, { type: 'init' })
const avviato = (index = 0) => playerReducer(iniziale(), playQueue({ queue: coda, index }))

describe('goToTrack (reducer)', () => {
  it('cambia l\'indice e il brano corrente', () => {
    const s = playerReducer(avviato(0), goToTrack(2))
    expect(s.index).toBe(2)
    expect(selectCurrentTrack({ player: s })).toEqual(coda[2])
  })

  it('non cambia la coda e fa partire la riproduzione', () => {
    const inPausa = { ...avviato(0), isPlaying: false }
    const s = playerReducer(inPausa, goToTrack(1))
    expect(s.queue).toEqual(coda)
    expect(s.isPlaying).toBe(true)
  })

  it.each([[-1], [3], [99], [1.5], ['1'], [undefined], [null]])(
    'indice non valido %j: non cambia nulla',
    (indice) => {
      const prima = avviato(1)
      expect(playerReducer(prima, goToTrack(indice))).toEqual(prima)
    }
  )

  it('con la coda vuota non fa nulla', () => {
    expect(playerReducer(iniziale(), goToTrack(0))).toEqual(iniziale())
  })

  it('i selettori della coda leggono lo stato (e sono sicuri senza player)', () => {
    expect(selectQueue({ player: avviato(1) })).toEqual(coda)
    expect(selectQueueIndex({ player: avviato(1) })).toBe(1)
    expect(selectQueue({})).toEqual([])
    expect(selectQueueIndex({})).toBe(-1)
  })
})

function mostra(ui, stato) {
  const store = configureStore({
    reducer: { songs: songsReducer, liked: likedReducer, player: playerReducer, recent: recentReducer },
    preloadedState: stato ? { player: stato } : undefined,
  })
  render(<Provider store={store}><MemoryRouter>{ui}</MemoryRouter></Provider>)
  return store
}

describe('QueueList', () => {
  it('con la coda vuota non mostra nulla', () => {
    mostra(<QueueList />)
    expect(screen.queryByText('In coda')).toBeNull()
    expect(screen.queryByRole('list')).toBeNull()
  })

  it('mostra titolo e artista di ogni brano', () => {
    mostra(<QueueList />, avviato(0))
    expect(screen.getByRole('heading', { name: 'In coda' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    for (const x of coda) {
      expect(screen.getByText(x.title)).toBeInTheDocument()
      expect(screen.getByText(x.artist.name)).toBeInTheDocument()
    }
  })

  it('solo il brano corrente ha aria-current true', () => {
    mostra(<QueueList />, avviato(1))
    const bottoni = screen.getAllByRole('button')
    expect(bottoni[1]).toHaveAttribute('aria-current', 'true')
    expect(bottoni[0]).not.toHaveAttribute('aria-current')
    expect(bottoni[2]).not.toHaveAttribute('aria-current')
  })

  it('il click su un brano lo fa diventare quello corrente', () => {
    const store = mostra(<QueueList />, avviato(0))
    fireEvent.click(screen.getByRole('button', { name: /Brano 3/ }))
    expect(store.getState().player.index).toBe(2)
    expect(screen.getByRole('button', { name: /Brano 3/ })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('button', { name: /Brano 1/ })).not.toHaveAttribute('aria-current')
  })

  it('stesso brano due volte in coda: segnato corrente solo quello giusto', () => {
    const doppia = playerReducer(iniziale(), playQueue({ queue: [b(1), b(2), b(1)], index: 2 }))
    mostra(<QueueList />, doppia)
    const bottoni = screen.getAllByRole('button')
    expect(bottoni).toHaveLength(3)
    expect(bottoni[2]).toHaveAttribute('aria-current', 'true')
    expect(bottoni[0]).not.toHaveAttribute('aria-current')
  })

  it('brano senza album e senza artista non rompe la lista', () => {
    const strano = playerReducer(iniziale(), playQueue({ queue: [{ id: 9, title: 'Solo titolo' }], index: 0 }))
    mostra(<QueueList />, strano)
    expect(screen.getByText('Solo titolo')).toBeInTheDocument()
  })
})

describe('Player: copertina verso l\'album', () => {
  beforeEach(() => {
    // jsdom non riproduce l'audio
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  })
  afterEach(() => vi.restoreAllMocks())

  it('la copertina è un link a /album/<id> del brano che suona', () => {
    mostra(<Player />, avviato(1))
    const link = screen.getByRole('link', { name: "Vai all'album Album 2" })
    expect(link).toHaveAttribute('href', '/album/102')
  })

  it('cambiando brano cambia anche il link', () => {
    const store = mostra(<Player />, avviato(0))
    expect(screen.getByRole('link', { name: "Vai all'album Album 1" })).toHaveAttribute('href', '/album/101')
    fireEvent.click(screen.getByRole('button', { name: 'Successivo' }))
    expect(store.getState().player.index).toBe(1)
    expect(screen.getByRole('link', { name: "Vai all'album Album 2" })).toHaveAttribute('href', '/album/102')
  })

  it('senza album.id la copertina non è un link', () => {
    const senzaId = playerReducer(iniziale(), playQueue({ queue: [{ ...b(1), album: { title: 'X', cover_small: 'x.jpg' } }], index: 0 }))
    mostra(<Player />, senzaId)
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('senza brano non c\'è nessun link', () => {
    mostra(<Player />)
    expect(screen.queryByRole('link')).toBeNull()
  })
})
