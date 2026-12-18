import { createSlice } from '@reduxjs/toolkit'
import { playQueue } from './playerSlice'

const MAX_RECENTI = 10

// Ultimi brani ascoltati (il più recente per primo, senza doppioni)
const recentSlice = createSlice({
  name: 'recent',
  initialState: { items: [] },
  reducers: {},
  // Non ha azioni sue: reagisce a playQueue del playerSlice
  extraReducers: (builder) => {
    builder.addCase(playQueue, (state, action) => {
      const { queue, index = 0 } = action.payload
      const brano = Array.isArray(queue) ? queue[index] : undefined
      if (!brano) return
      state.items = [brano, ...state.items.filter((b) => b.id !== brano.id)].slice(0, MAX_RECENTI)
    })
  },
})

export const selectRecent = (state) => state.recent?.items ?? []

export default recentSlice.reducer
