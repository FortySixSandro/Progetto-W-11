// Test di badge nella sidebar, selettori, pagina Preferiti (conteggio, durata, Svuota)
import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import songsReducer from '../redux/songsSlice'
import likedReducer, { toggleLike, clearLiked, selectNumeroLiked, selectDurataTotale } from '../redux/likedSlice'
import Sidebar from '../components/Sidebar'
import Preferiti from '../pages/Preferiti'

const b = (id, duration) => ({ id, title: 'Brano ' + id, duration, artist: { name: 'A' }, album: { cover_medium: id + '.jpg', title: 'Al' } })

function creaStore(items = []) {
  return configureStore({
    reducer: { songs: songsReducer, liked: likedReducer },
    preloadedState: { liked: { items } },
  })
}
const dentro = (store, ui) =>
  render(<Provider store={store}><MemoryRouter>{ui}</MemoryRouter></Provider>)

describe('selettori e clearLiked', () => {
  it('selectNumeroLiked conta i preferiti', () => {
    expect(selectNumeroLiked({ liked: { items: [b(1, 10), b(2, 20)] } })).toBe(2)
    expect(selectNumeroLiked({ liked: { items: [] } })).toBe(0)
  })

  it('selectDurataTotale somma le durate (0 se vuoto)', () => {
    expect(selectDurataTotale({ liked: { items: [b(1, 100), b(2, 250)] } })).toBe(350)
    expect(selectDurataTotale({ liked: { items: [] } })).toBe(0)
  })

  it('clearLiked svuota la lista', () => {
    const stato = likedReducer({ items: [b(1, 10), b(2, 20)] }, clearLiked())
    expect(stato.items).toEqual([])
  })
})

describe('badge nella Sidebar', () => {
  it('con 0 preferiti il badge non c\'è', () => {
    dentro(creaStore(), <Sidebar />)
    expect(document.querySelector('.badge')).toBeNull()
  })

  it('mostra il numero dei preferiti', () => {
    dentro(creaStore([b(1, 10), b(2, 20), b(3, 30)]), <Sidebar />)
    expect(document.querySelector('.badge')).toHaveTextContent('3')
  })

  it('si aggiorna quando si aggiunge e si toglie un brano, e sparisce a 0', () => {
    const store = creaStore()
    dentro(store, <Sidebar />)
    act(() => store.dispatch(toggleLike(b(1, 10))))
    expect(document.querySelector('.badge')).toHaveTextContent('1')
    act(() => store.dispatch(toggleLike(b(1, 10))))
    expect(document.querySelector('.badge')).toBeNull()
  })
})

describe('pagina Preferiti: conteggio, durata, Svuota', () => {
  it('mostra "N brani · durata"', () => {
    dentro(creaStore([b(1, 212), b(2, 100)]), <Preferiti />)
    expect(screen.getByText('2 brani · 5:12')).toBeInTheDocument()
  })

  it('con un solo brano usa il singolare', () => {
    dentro(creaStore([b(1, 212)]), <Preferiti />)
    expect(screen.getByText('1 brano · 3:32')).toBeInTheDocument()
  })

  it('sopra l\'ora usa il formato "h min"', () => {
    dentro(creaStore([b(1, 2000), b(2, 2000)]), <Preferiti />)
    expect(screen.getByText('2 brani · 1 h 06 min')).toBeInTheDocument()
  })

  it('con 0 brani niente conteggio e niente Svuota', () => {
    dentro(creaStore(), <Preferiti />)
    expect(screen.queryByRole('button', { name: 'Svuota' })).toBeNull()
    expect(screen.getByText(/non hai ancora brani preferiti/i)).toBeInTheDocument()
  })

  it('Svuota toglie tutti i brani e mostra il messaggio vuoto', () => {
    const store = creaStore([b(1, 10), b(2, 20)])
    dentro(store, <Preferiti />)
    fireEvent.click(screen.getByRole('button', { name: 'Svuota' }))
    expect(store.getState().liked.items).toEqual([])
    expect(screen.getByText(/non hai ancora brani preferiti/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Svuota' })).toBeNull()
  })
})
