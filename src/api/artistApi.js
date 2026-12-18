import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

// RTK Query: cerca i brani di un artista sul proxy Deezer.
// Genera da solo l'hook useSearchByArtistQuery (con cache e stati di caricamento).
export const artistApi = createApi({
  reducerPath: 'artistApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://striveschool-api.herokuapp.com/api/deezer/' }),
  endpoints: (builder) => ({
    searchByArtist: builder.query({
      query: (nome) => `search?q=${encodeURIComponent(nome)}`,
      transformResponse: (risposta) => risposta.data ?? [],
    }),
  }),
})

export const { useSearchByArtistQuery } = artistApi
