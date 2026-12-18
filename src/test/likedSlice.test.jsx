// Test del reducer dei preferiti (likedSlice)
import likedReducer, { toggleLike, selectLiked, selectIsLiked } from '../redux/likedSlice'

const brano1 = { id: 1, title: 'Bohemian Rhapsody', artist: { name: 'Queen' }, album: { cover_medium: 'a.jpg', title: 'A' } }
const brano2 = { id: 2, title: 'Lose Yourself', artist: { name: 'Eminem' }, album: { cover_medium: 'b.jpg', title: 'B' } }

describe('likedSlice', () => {
  it('parte con una lista vuota', () => {
    expect(likedReducer(undefined, { type: 'init' })).toEqual({ items: [] })
  })

  it('toggleLike aggiunge il brano INTERO, non solo l\'id', () => {
    const stato = likedReducer({ items: [] }, toggleLike(brano1))
    expect(stato.items).toEqual([brano1])
  })

  it('toggleLike sullo stesso brano lo toglie', () => {
    const aggiunto = likedReducer({ items: [] }, toggleLike(brano1))
    const tolto = likedReducer(aggiunto, toggleLike(brano1))
    expect(tolto.items).toEqual([])
  })

  it('toglie solo il brano giusto e tiene gli altri', () => {
    const stato = likedReducer({ items: [brano1, brano2] }, toggleLike(brano1))
    expect(stato.items).toEqual([brano2])
  })

  it('i selettori leggono lo stato', () => {
    const stato = { liked: { items: [brano1] } }
    expect(selectLiked(stato)).toEqual([brano1])
    expect(selectIsLiked(1)(stato)).toBe(true)
    expect(selectIsLiked(2)(stato)).toBe(false)
  })
})
