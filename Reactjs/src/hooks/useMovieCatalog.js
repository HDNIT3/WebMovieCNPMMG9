import { useEffect, useMemo, useState } from 'react'
import { getGenres, getMovies } from '../services/movie.api.js'

export function useMovieCatalog(params = {}) {
  const [movies, setMovies] = useState([])
  const [genres, setGenres] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const queryKey = useMemo(() => JSON.stringify(params), [params])

  useEffect(() => {
    let alive = true

    const loadCatalog = async () => {
      setIsLoading(true)
      setErrorMessage('')

      try {
        const [movieResult, genreResult] = await Promise.all([getMovies(params), getGenres()])

        if (!alive) return

        const apiMovies = Array.isArray(movieResult?.items) ? movieResult.items : []
        const apiGenres = Array.isArray(genreResult) ? genreResult : []

        setMovies(apiMovies)
        setGenres(apiGenres)
      } catch (err) {
        if (!alive) return

        console.error('Lỗi khi tải catalog:', err)
        setMovies([])
        setGenres([])
        setErrorMessage('Không thể kết nối đến server. Vui lòng kiểm tra lại.')
      } finally {
        if (alive) {
          setIsLoading(false)
        }
      }
    }

    loadCatalog()

    return () => {
      alive = false
    }
  }, [queryKey])

  return {
    movies,
    genres,
    isLoading,
    errorMessage,
  }
}