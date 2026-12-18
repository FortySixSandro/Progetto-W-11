import { configureStore } from '@reduxjs/toolkit'
import songsReducer from './songsSlice'
import likedReducer from './likedSlice'
import { loadState, saveState } from './storage'

export const store = configureStore({
  reducer: {
    songs: songsReducer,
    liked: likedReducer,
  },
  // Al avvio riprende i preferiti salvati
  preloadedState: loadState(),
})

// A ogni cambiamento dello stato lo salva
store.subscribe(() => saveState(store.getState()))
