import { useMemo, useState } from 'react'
import { useMovieCatalog } from '../hooks/useMovieCatalog.js'

const STATUS_FILTERS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'SHOWING', label: 'Đang chiếu' },
  { value: 'COMING_SOON', label: 'Sắp chiếu' },
  { value: 'HOT', label: 'Hot' },
]

const SORT_OPTIONS = [
  { value: 'releaseDate', label: 'Khởi chiếu mới nhất' },
  { value: 'title', label: 'Tên A-Z' },
  { value: 'durationMinutes', label: 'Thời lượng' },
]

function movieId(movie) {
  return movie?._id || movie?.id
}

function formatDate(value) {
  if (!value) return 'Đang cập nhật'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Đang cập nhật'

  return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date)
}

function formatDuration(minutes) {
  if (!minutes && minutes !== 0) return 'Đang cập nhật'

  return `${minutes} phút`
}

function StatusBadge({ status, isHot }) {
  if (isHot) return <span className="movie-pill movie-pill--hot">Hot</span>
  if (status === 'SHOWING') return <span className="movie-pill movie-pill--showing">Đang chiếu</span>
  if (status === 'COMING_SOON') return <span className="movie-pill movie-pill--coming">Sắp chiếu</span>
  return <span className="movie-pill movie-pill--stopped">Ngừng chiếu</span>
}

export default function MoviePage({ searchTerm = '', onOpenMovie }) {
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [genreFilter, setGenreFilter] = useState('ALL')
  const [sortBy, setSortBy] = useState('releaseDate')
  const queryParams = useMemo(() => {
    const trimmedSearch = searchTerm.trim()

    return {
      q: trimmedSearch || undefined,
      status: statusFilter !== 'ALL' ? statusFilter : undefined,
      genreId: genreFilter !== 'ALL' ? genreFilter : undefined,
      sortBy,
      sortOrder: sortBy === 'title' ? 'asc' : 'desc',
      page: 1,
      limit: 24,
    }
  }, [genreFilter, searchTerm, sortBy, statusFilter])

  const { movies, genres, isLoading, errorMessage } = useMovieCatalog(queryParams)

  return (
    <section className="movie-page container-fluid px-3 px-lg-4">
      <div className="movie-toolbar movie-toolbar--page">
        <div className="movie-toolbar__filters">
          {STATUS_FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`movie-filter-chip ${statusFilter === option.value ? 'movie-filter-chip--active' : ''}`}
              onClick={() => setStatusFilter(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="movie-toolbar__controls">
          <label className="movie-select">
            <span>Thể loại</span>
            <select value={genreFilter} onChange={(event) => setGenreFilter(event.target.value)}>
              <option value="ALL">Tất cả thể loại</option>
              {genres.map((genre) => (
                <option key={movieId(genre)} value={movieId(genre)}>
                  {genre.name}
                </option>
              ))}
            </select>
          </label>

          <label className="movie-select">
            <span>Sắp xếp</span>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {errorMessage ? <div className="alert alert-warning alert-modern movie-alert">{errorMessage}</div> : null}

      <section className="movie-section movie-section--page">
        <div className="movie-grid movie-grid--catalog">
          {isLoading
            ? Array.from({ length: 8 }).map((_, index) => (
                <article key={index} className="movie-card movie-card--catalog movie-card--placeholder">
                  <div className="movie-card__poster-wrap movie-card__poster-wrap--placeholder" />
                  <div className="movie-card__body">
                    <div className="placeholder-line placeholder-line--title" />
                    <div className="placeholder-line" />
                    <div className="placeholder-line placeholder-line--short" />
                  </div>
                </article>
              ))
            : movies.map((movie) => (
                <article key={movieId(movie)} className="movie-card movie-card--catalog">
                  <div className="movie-card__poster-wrap">
                    <img src={movie.posterUrl || ''} alt={movie.title} className="movie-card__poster" />
                    <StatusBadge status={movie.status} isHot={movie.isHot} />
                  </div>
                  <div className="movie-card__body">
                    <h3>{movie.title}</h3>
                    <p>{(movie.genres || []).map((genre) => genre?.name).filter(Boolean).join(' · ') || 'Chưa có thể loại'}</p>
                    <div className="movie-card__meta">
                      <span>{formatDuration(movie.durationMinutes)}</span>
                      <span>{formatDate(movie.releaseDate)}</span>
                    </div>
                    <button type="button" className="btn btn-outline-light btn-watch btn-watch--soft" onClick={() => onOpenMovie?.(movieId(movie))}>
                      Xem chi tiết
                    </button>
                  </div>
                </article>
              ))}
        </div>
      </section>
    </section>
  )
}