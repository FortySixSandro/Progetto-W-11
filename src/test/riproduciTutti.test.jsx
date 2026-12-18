// Test di "Riproduci tutti", del play sulla card e dei pulsanti del Player
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import songsReducer from '../redux/songsSlice'
import likedReducer from '../redux/likedSlice'
import playerReducer from '../redux/playerSlice'
import recentReducer from '../redux/recentSlice'
import Preferiti from '../pages/Preferiti'
import SongGrid from '../components/SongGrid'
import Player from '../components/Player'

const b = (id) => ({
  id, title: 'Brano ' + id, duration: 100, preview: 'p' + id + '.mp3',
  artist: { name: 'Artista' }, album: { cover_medium: id + '.jpg', cover_small: id + 's.jpg', title: 'Al' },
})

const creaStore = (liked = []) =>
  configureStore({
    reducer: { songs: songsReducer, liked: likedReducer, player: playerReducer, recent: recentReducer },
    preloadedState: { liked: { items: liked } },
  })
const mostra = (store, ui) => render(<Provider store={store}><MemoryRouter>{ui}</MemoryRouter></Provider>)

// jsdom non sa riprodurre l'audio: play/pause finti
beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
})
afterEach(() => vi.restoreAllMocks())

describe('Riproduci tutti nei Preferiti', () => {
  it('avvia la coda con tutti i preferiti dal primo', () => {
    const store = creaStore([b(1), b(2), b(3)])
    mostra(store, <Preferiti />)
    fireEvent.click(screen.getByRole('button', { name: 'Riproduci tutti' }))
    const { queue, index, isPlaying } = store.getState().player
    expect(queue.map((x) => x.id)).toEqual([1, 2, 3])
    expect(index).toBe(0)
    expect(isPlaying).toBe(true)
  })

  it('il primo brano finisce nei recenti', () => {
    const store = creaStore([b(1), b(2)])
    mostra(store, <Preferiti />)
    fireEvent.click(screen.getByRole('button', { name: 'Riproduci tutti' }))
    expect(store.getState().recent.items.map((x) => x.id)).toEqual([1])
  })

  it('senza preferiti il pulsante non c\'è', () => {
    mostra(creaStore(), <Preferiti />)
    expect(screen.queryByRole('button', { name: 'Riproduci tutti' })).toBeNull()
  })
})

describe('play su una card', () => {
  it('la coda è tutta la lista mostrata e parte dal brano scelto', () => {
    const store = creaStore()
    mostra(store, <SongGrid songs={[b(1), b(2), b(3)]} />)
    fireEvent.click(screen.getByRole('button', { name: 'Riproduci Brano 2' }))
    expect(store.getState().player.queue.map((x) => x.id)).toEqual([1, 2, 3])
    expect(store.getState().player.index).toBe(1)
    expect(store.getState().recent.items.map((x) => x.id)).toEqual([2])
  })
})

describe('Player', () => {
  const avviato = (index = 0) => {
    const store = creaStore()
    mostra(store, <><SongGrid songs={[b(1), b(2), b(3)]} /><Player /></>)
    fireEvent.click(screen.getByRole('button', { name: 'Riproduci Brano ' + (index + 1) }))
    return store
  }

  it('senza brano mostra il messaggio e i comandi sono disattivati', () => {
    mostra(creaStore(), <Player />)
    expect(screen.getByText('Nessun brano in riproduzione')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Play' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Precedente' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Successivo' })).toBeDisabled()
  })

  it('con un brano mostra il titolo e il pulsante Pausa', () => {
    avviato(0)
    // il titolo compare sia nella card sia nel player
    expect(screen.getAllByText('Brano 1').length).toBeGreaterThan(1)
    expect(screen.getByRole('button', { name: 'Pausa' })).toBeInTheDocument()
  })

  it('Pausa poi Play aggiorna lo stato', () => {
    const store = avviato(0)
    fireEvent.click(screen.getByRole('button', { name: 'Pausa' }))
    expect(store.getState().player.isPlaying).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    expect(store.getState().player.isPlaying).toBe(true)
  })

  it('Successivo avanza e sull\'ultimo brano è disattivato', () => {
    const store = avviato(1)
    fireEvent.click(screen.getByRole('button', { name: 'Successivo' }))
    expect(store.getState().player.index).toBe(2)
    expect(screen.getByRole('button', { name: 'Successivo' })).toBeDisabled()
  })

  it('Precedente (a inizio brano) torna indietro', () => {
    const store = avviato(1)
    fireEvent.click(screen.getByRole('button', { name: 'Precedente' }))
    expect(store.getState().player.index).toBe(0)
  })

  it('il pulsante ripeti cambia etichetta: no, coda, brano', () => {
    avviato(0)
    fireEvent.click(screen.getByRole('button', { name: 'Ripeti: no' }))
    fireEvent.click(screen.getByRole('button', { name: 'Ripeti: coda' }))
    expect(screen.getByRole('button', { name: 'Ripeti: brano' })).toBeInTheDocument()
  })

  it('lo slider Volume cambia il volume nello state', () => {
    const store = avviato(0)
    fireEvent.change(screen.getByRole('slider', { name: 'Volume' }), { target: { value: '0.2' } })
    expect(store.getState().player.volume).toBe(0.2)
  })

  it('a fine brano passa al successivo', () => {
    const store = avviato(0)
    fireEvent.ended(document.querySelector('audio'))
    expect(store.getState().player.index).toBe(1)
  })

  it('a fine brano con "ripeti brano" resta sullo stesso', () => {
    const store = avviato(0)
    fireEvent.click(screen.getByRole('button', { name: 'Ripeti: no' })) // ora "coda"
    fireEvent.ended(document.querySelector('audio'))
    expect(store.getState().player.index).toBe(1) // con "coda" e 3 brani avanza
    fireEvent.click(screen.getByRole('button', { name: 'Ripeti: coda' })) // ora "brano"
    fireEvent.ended(document.querySelector('audio'))
    expect(store.getState().player.index).toBe(1)
  })
})
