// Test della pagina Preferiti
import { render, screen, fireEvent } from '@testing-library/react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import songsReducer from '../redux/songsSlice'
import likedReducer from '../redux/likedSlice'
import Preferiti from '../pages/Preferiti'

const brano = (id, title) => ({ id, title, artist: { name: 'Artista ' + id }, album: { cover_medium: id + '.jpg', title: 'Album ' + id } })

function mostra(items = []) {
  const store = configureStore({
    reducer: { songs: songsReducer, liked: likedReducer },
    preloadedState: { liked: { items } },
  })
  render(<Provider store={store}><Preferiti /></Provider>)
  return store
}

describe('pagina Preferiti', () => {
  it('senza preferiti mostra il messaggio vuoto', () => {
    mostra()
    expect(screen.getByText(/non hai ancora brani preferiti/i)).toBeInTheDocument()
  })

  it('mostra i brani salvati con titolo e artista', () => {
    mostra([brano(1, 'Brano Uno'), brano(2, 'Brano Due')])
    expect(screen.getByText('Brano Uno')).toBeInTheDocument()
    expect(screen.getByText('Brano Due')).toBeInTheDocument()
    expect(screen.getByText('Artista 1')).toBeInTheDocument()
  })

  it('premendo il cuore il brano sparisce e compare il messaggio vuoto', () => {
    const store = mostra([brano(1, 'Brano Uno')])
    fireEvent.click(screen.getByRole('button', { name: /togli dai preferiti/i }))
    expect(store.getState().liked.items).toEqual([])
    expect(screen.queryByText('Brano Uno')).not.toBeInTheDocument()
    expect(screen.getByText(/non hai ancora brani preferiti/i)).toBeInTheDocument()
  })
})
