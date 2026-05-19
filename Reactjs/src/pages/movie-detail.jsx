import { useMemo } from 'react'
import { useMovieCatalog } from '../hooks/useMovieCatalog.js'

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

function getTrailerEmbedUrl(url) {
  if (!url) return ''
  if (url.includes('/embed/')) return url

  const youtubeMatch = url.match(/[?&]v=([^&]+)/) || url.match(/youtu\.be\/([^?&]+)/)
  if (youtubeMatch?.[1]) {
    return `https://www.youtube.com/embed/${youtubeMatch[1]}`
  }

  return url
}

function StatusBadge({ status, isHot }) {
  if (isHot) return <span className="movie-pill movie-pill--hot">Hot</span>
  if (status === 'SHOWING') return <span className="movie-pill movie-pill--showing">Đang chiếu</span>
  if (status === 'COMING_SOON') return <span className="movie-pill movie-pill--coming">Sắp chiếu</span>
  return <span className="movie-pill movie-pill--stopped">Ngừng chiếu</span>
}

export default function MovieDetailPage({ movieId: detailMovieId, onBackMovies, onOpenMovie }) {
  const { movies } = useMovieCatalog()

  const movie = useMemo(() => {
    return movies.find((item) => movieId(item) === detailMovieId)
  }, [detailMovieId, movies])

  if (!movie) {
    return (
      <section className="movie-page container-fluid px-3 px-lg-4">
        <div className="movie-empty-state">
          <strong>Không tìm thấy phim.</strong>
          <p>Quay lại tab Movies để chọn phim khác.</p>
          <button type="button" className="btn btn-primary btn-hero mt-3" onClick={onBackMovies}>
            Về danh sách phim
          </button>
        </div>
      </section>
    )
  }

  const trailerUrl = getTrailerEmbedUrl(movie.trailerUrl)
  const posterUrl = movie.posterUrl

  return (
    <section className="movie-detail container-fluid px-3 px-lg-4">
      <div className="movie-detail__hero">
        <button type="button" className="link-button movie-detail__back" onClick={onBackMovies}>
          ← Quay lại Movies
        </button>

        <div className="movie-detail__grid">
          <article className="movie-detail__poster">
            <img src={posterUrl} alt={movie.title} />
            <StatusBadge status={movie.status} isHot={movie.isHot} />
          </article>

          <div className="movie-detail__content">
            <h1>{movie.title}</h1>
            <p className="movie-detail__summary">{movie.description || 'Phim đang cập nhật mô tả.'}</p>

            <div className="movie-detail__meta">
              <span>{(movie.genres || []).map((genre) => genre?.name).filter(Boolean).join(' · ') || 'Chưa có thể loại'}</span>
              <span>Khởi chiếu: {formatDate(movie.releaseDate)}</span>
              <span>Thời lượng: {formatDuration(movie.durationMinutes)}</span>
              <span>Độ tuổi: {movie.ageRating || 'Đang cập nhật'}</span>
            </div>

            <div className="movie-detail__info-grid">
              <div>
                <strong>Đạo diễn</strong>
                <span>{movie.director || 'Đang cập nhật'}</span>
              </div>
              <div>
                <strong>Diễn viên</strong>
                <span>{movie.cast || 'Đang cập nhật'}</span>
              </div>
              <div>
                <strong>Trạng thái</strong>
                <span>{movie.status}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="movie-detail__trailer">
          <div className="movie-section__header">
            <div>
              <h2>Trailer phim</h2>
            </div>
          </div>

          <div className="movie-detail__trailer-frame movie-stage">
            {trailerUrl ? (
              <iframe
                src={trailerUrl}
                title={`Trailer ${movie.title}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="movie-stage__empty">
                <strong>Trailer chưa có sẵn</strong>
                <p>Hãy thêm trailerUrl để hiển thị video ngay tại đây.</p>
              </div>
            )}
          </div>

          <div className="movie-detail__actions-bottom mt-4 text-center">
            <button type="button" className="btn btn-outline-light btn-hero-secondary" onClick={onBackMovies}>
              Xem thêm phim
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}