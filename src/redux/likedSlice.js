import { createSlice } from '@reduxjs/toolkit'

// Salva il brano INTERO (non solo l'id), così la pagina Preferiti non rifà fetch
const likedSlice = createSlice({
  name: 'liked',
  initialState: { items: [] },
  reducers: {
    // Se il brano c'è già lo toglie, altrimenti lo aggiunge
    toggleLike: (state, action) => {
      const brano = action.payload
      const indice = state.items.findIndex((b) => b.id === brano.id)
      if (indice === -1) {
        state.items.push(brano)
      } else {
        state.items.splice(indice, 1)
      }
    },
  },
})

export const { toggleLike } = likedSlice.actions

// Selettori
export const selectLiked = (state) => state.liked.items
export const selectIsLiked = (id) => (state) => state.liked.items.some((b) => b.id === id)

export default likedSlice.reducer
