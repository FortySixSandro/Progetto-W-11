import { configureStore } from '@reduxjs/toolkit'
import songsReducer from './songsSlice'
import likedReducer from './likedSlice'
import playerReducer from './playerSlice'
import recentReducer from './recentSlice'
import { artistApi } from '../api/artistApi'
import { loadState, saveState } from './storage'

export const store = configureStore({
  reducer: {
    songs: songsReducer,
    liked: likedReducer,
    player: playerReducer,
    recent: recentReducer,
    [artistApi.reducerPath]: artistApi.reducer,
  },
  // il middleware di RTK Query gestisce cache e richieste
  middleware: (getDefault) => getDefault().concat(artistApi.middleware),
  // All'avvio riprende preferiti e recenti salvati
  preloadedState: loadState(),
})

// A ogni cambiamento dello stato lo salva
store.subscribe(() => saveState(store.getState()))
