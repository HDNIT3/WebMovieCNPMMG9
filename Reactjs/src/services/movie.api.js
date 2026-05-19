import { requestJson } from './api.client.js'

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === null || typeof value === 'undefined' || value === '') {
      return
    }

    searchParams.set(key, value)
  })

  const queryString = searchParams.toString()
  return queryString ? `?${queryString}` : ''
}

export function getMovies(params = {}) {
  return requestJson(`/movies${buildQuery(params)}`, { method: 'GET' })
}

export function getMovieById(movieId) {
  return requestJson(`/movies/${movieId}`, { method: 'GET' })
}

export function createMovie(payload) {
  return requestJson('/movies', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateMovie(movieId, payload) {
  return requestJson(`/movies/${movieId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteMovie(movieId) {
  return requestJson(`/movies/${movieId}`, { method: 'DELETE' })
}

export function getGenres() {
  return requestJson('/genres', { method: 'GET' })
}

export function createGenre(payload) {
  return requestJson('/genres', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateGenre(genreId, payload) {
  return requestJson(`/genres/${genreId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteGenre(genreId) {
  return requestJson(`/genres/${genreId}`, { method: 'DELETE' })
}