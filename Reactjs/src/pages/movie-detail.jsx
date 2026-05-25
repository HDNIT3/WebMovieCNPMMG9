import { useMemo, useState } from 'react'
import { useMovieCatalog } from '../hooks/useMovieCatalog.js'
import { useShowtimes } from '../hooks/useShowtimes.js'
import { useAuth } from '../components/context/auth.context.jsx'

// ─── helpers ──────────────────────────────────────────────────────────────────

function getMovieId(movie) {
  return movie?._id || movie?.id
}

function formatDate(value) {
  if (!value) return 'Đang cập nhật'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Đang cập nhật'
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

function formatDuration(minutes) {
  if (!minutes && minutes !== 0) return 'Đang cập nhật'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}h ${m > 0 ? `${m}p` : ''}`.trim() : `${m} phút`
}

function formatTime(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function formatPrice(price) {
  if (price == null) return ''
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
}

function formatTimeOnly(value) {
  if (!value) return '--:--'
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function formatDateOnly(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('vi-VN').format(date)
}

function getDateKey(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'invalid'
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}



function StatusBadge({ status }) {
  if (status === 'NOW_SHOWING') return <span className="movie-pill movie-pill--showing">Đang chiếu</span>
  if (status === 'COMING_SOON') return <span className="movie-pill movie-pill--coming">Sắp chiếu</span>
  return <span className="movie-pill movie-pill--stopped">Ngừng chiếu</span>
}

function getTrailerEmbedUrl(url) {
  if (!url) return ''
  if (url.includes('/embed/')) return url
  const match = url.match(/[?&]v=([^&]+)/) || url.match(/youtu\.be\/([^?&]+)/)
  if (match?.[1]) return `https://www.youtube.com/embed/${match[1]}`
  return url
}

// ─── Showtime Section ─────────────────────────────────────────────────────────

function ShowtimeSection({ movieId }) {
  const { isAdmin, isStaff } = useAuth()
  const [selectedDate, setSelectedDate] = useState('')
  const { showtimes, isLoading, errorMessage } = useShowtimes(movieId)

  const groupedShowtimes = useMemo(() => {
    const sorted = [...showtimes].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    const byDate = new Map()

    sorted.forEach((st) => {
      const dateKey = getDateKey(st.startTime)
      if (!byDate.has(dateKey)) {
        byDate.set(dateKey, {
          key: dateKey,
          label: formatDateOnly(st.startTime),
          items: [],
        })
      }
      byDate.get(dateKey).items.push(st)
    })

    return Array.from(byDate.values())
  }, [showtimes])

  const visibleGroupedShowtimes = useMemo(() => {
    if (!selectedDate) return groupedShowtimes
    return groupedShowtimes.filter((group) => group.key === selectedDate)
  }, [groupedShowtimes, selectedDate])

  // Automatically clear selectedDate if it's no longer available
  useMemo(() => {
    if (selectedDate && !groupedShowtimes.some((g) => g.key === selectedDate)) {
      setSelectedDate('')
    }
  }, [groupedShowtimes, selectedDate])

  const groupedByDateAndAuditorium = useMemo(() => {
    return visibleGroupedShowtimes.map(dateGroup => {
      const audMap = new Map();
      dateGroup.items.forEach(st => {
        const audName = st.auditorium?.name || 'Phòng chưa xếp';
        if (!audMap.has(audName)) audMap.set(audName, []);
        audMap.get(audName).push(st);
      });
      return {
        ...dateGroup,
        auditoriums: Array.from(audMap.entries()).map(([name, showtimes]) => ({
          name,
          showtimes
        }))
      };
    });
  }, [visibleGroupedShowtimes]);

  return (
    <div className="card bg-dark border-secondary mt-5" style={{ borderRadius: '12px', overflow: 'hidden' }}>
      <div className="card-header border-secondary d-flex align-items-center justify-content-between gap-3 flex-wrap p-3">
        <div className="d-flex align-items-center gap-3">
          <h5 className="mb-0 text-light" style={{ fontSize: '1.25rem' }}>🎬 Lịch Chiếu</h5>
          {(isAdmin || isStaff) && (
            <button 
              className="btn btn-sm btn-danger"
              onClick={() => alert('Tính năng Thêm suất chiếu đang được phát triển!')}
            >
              <i className="bi bi-plus-circle"></i> Thêm Suất Chiếu
            </button>
          )}
        </div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <small className="text-secondary">Chọn ngày có suất chiếu:</small>
          <button
            type="button"
            className={`btn btn-sm ${!selectedDate ? 'btn-danger' : 'btn-outline-secondary'}`}
            onClick={() => setSelectedDate('')}
          >
            Tất cả
          </button>
          {groupedShowtimes.map((group) => (
            <button
              key={group.key}
              type="button"
              className={`btn btn-sm ${selectedDate === group.key ? 'btn-danger' : 'btn-outline-secondary'}`}
              onClick={() => setSelectedDate(group.key)}
            >
              {group.label}
            </button>
          ))}
        </div>
      </div>



      <div className="card-body p-4">
        {errorMessage && <div className="alert alert-warning mb-3">{errorMessage}</div>}
        
        {isLoading ? (
          <p className="text-secondary text-center py-3">Đang tải lịch chiếu...</p>
        ) : visibleGroupedShowtimes.length === 0 ? (
          <p className="text-secondary text-center py-3">
            {selectedDate
              ? 'Không có suất chiếu trong ngày đã chọn.'
              : `Hiện chưa có suất chiếu nào.`}
          </p>
        ) : (
          <div className="vstack gap-4">
            {groupedByDateAndAuditorium.map((group) => (
              <div key={group.key} className="border border-secondary rounded p-4 bg-black">
                <div className="fw-bold text-danger mb-3" style={{ fontSize: '1.25rem' }}>{group.label}</div>
                <div className="vstack gap-4">
                  {group.auditoriums.map(aud => (
                    <div key={aud.name}>
                      <div className="text-secondary fw-semibold mb-2">Phòng chiếu: <span className="text-light">{aud.name}</span></div>
                      <div className="d-flex flex-wrap gap-3">
                        {aud.showtimes.map(st => (
                            <div
                              key={st._id || st.id}
                              className="border border-secondary rounded position-relative p-2"
                              style={{ minWidth: '120px', backgroundColor: '#1a1d20' }}
                            >
                              <div 
                                className="d-flex flex-column align-items-center justify-content-center"
                                style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                                onClick={() => alert(isAdmin || isStaff ? 'Mở popup sửa suất chiếu' : `Tính năng đặt vé cho suất chiếu lúc ${formatTimeOnly(st.startTime)} đang được phát triển!`)}
                              >
                                <span className="fw-bold text-light" style={{ fontSize: '1.2rem' }}>{formatTimeOnly(st.startTime)}</span>
                                <small className="text-warning fw-semibold mt-1">
                                  {st.baseTicketPrice ? `${st.baseTicketPrice.toLocaleString('vi-VN')}đ` : 'Đang cập nhật'}
                                </small>
                              </div>
                              
                              {(isAdmin || isStaff) && (
                                <div className="d-flex justify-content-center gap-2 mt-2 pt-2 border-top border-secondary">
                                  <button className="btn btn-sm btn-outline-warning py-0 px-2" onClick={(e) => { e.stopPropagation(); alert('Sửa suất chiếu'); }} title="Sửa"><i className="bi bi-pencil"></i></button>
                                  <button className="btn btn-sm btn-outline-danger py-0 px-2" onClick={(e) => { e.stopPropagation(); alert('Xóa suất chiếu'); }} title="Xóa"><i className="bi bi-trash"></i></button>
                                </div>
                              )}
                            </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Main page ─────────────────────────────────────────────────────────────────

export default function MovieDetailPage({ movieId: detailMovieId, onBackMovies }) {
  const { movies } = useMovieCatalog()

  const movie = useMemo(
    () => movies.find((item) => getMovieId(item) === detailMovieId),
    [detailMovieId, movies]
  )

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

  return (
    <section className="movie-detail container-fluid px-3 px-lg-4">
      <div className="movie-detail__hero">
        <button type="button" className="link-button movie-detail__back" onClick={onBackMovies}>
          ← Quay lại Movies
        </button>

        {/* ── Hero grid: poster + info ── */}
        <div className="movie-detail__grid">
          <article className="movie-detail__poster">
            <img src={movie.posterUrl} alt={movie.title} loading="lazy" />
            <StatusBadge status={movie.status} />
          </article>

          <div className="movie-detail__content">
            <h1>{movie.title}</h1>
            <p className="movie-detail__summary">{movie.description || 'Phim đang cập nhật mô tả.'}</p>

            <div className="movie-detail__meta">
              <span className="movie-detail__meta-chip">
                🎭 {(movie.genres || []).map((g) => g?.name).filter(Boolean).join(' · ') || 'Chưa có thể loại'}
              </span>
              <span className="movie-detail__meta-chip">📅 {formatDate(movie.releaseDate)}</span>
              <span className="movie-detail__meta-chip">⏱ {formatDuration(movie.durationMinutes)}</span>
              <span className="movie-detail__meta-chip">🔞 {movie.ageRating || 'Đang cập nhật'}</span>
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
                <span>
                  <StatusBadge status={movie.status} />
                </span>
              </div>
            </div>

            {/* Book ticket CTA */}
            {movie.status === 'NOW_SHOWING' && (
              <div className="movie-detail__actions mt-4">
                <button
                  type="button"
                  className="btn btn-hero"
                  onClick={() => {
                    document.getElementById('showtime-section')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                >
                  🎟 Đặt vé ngay
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Trailer ── */}
        <div className="movie-detail__trailer">
          <div className="movie-section__header">
            <div><h2>Trailer phim</h2></div>
          </div>

          <div className="movie-detail__trailer-frame movie-stage">
            {trailerUrl ? (
              <iframe
                src={trailerUrl}
                title={`Trailer ${movie.title}`}
                loading="lazy"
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
        </div>

        {/* ── Showtime section ── */}
        <div id="showtime-section" className="movie-detail__showtimes">
          <ShowtimeSection movieId={detailMovieId} />
        </div>

        <div className="movie-detail__actions-bottom mt-4 text-center">
          <button type="button" className="btn btn-outline-light btn-hero-secondary" onClick={onBackMovies}>
            Xem thêm phim
          </button>
        </div>
      </div>
    </section>
  )
}