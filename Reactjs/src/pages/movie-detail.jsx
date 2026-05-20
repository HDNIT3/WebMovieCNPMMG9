import { useMemo, useState } from 'react'
import { useMovieCatalog } from '../hooks/useMovieCatalog.js'
import { useShowtimes } from '../hooks/useShowtimes.js'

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

/** Returns array of the next 7 days as { label, value (YYYY-MM-DD) } */
function buildDateOptions() {
  const options = [{ label: 'Tất cả', value: '' }]
  const today = new Date()
  for (let i = 0; i < 7; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() + i)
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    const value = `${yyyy}-${mm}-${dd}`
    const label =
      i === 0
        ? `Hôm nay (${dd}/${mm})`
        : i === 1
          ? `Ngày mai (${dd}/${mm})`
          : `${dd}/${mm}`
    options.push({ label, value })
  }
  return options
}

const SEAT_TYPES = ['2D', '3D', 'IMAX', '4DX', 'VIP']
const LANGUAGES = ['Vietsub', 'Thuyết minh', 'Lồng tiếng', 'Gốc']
const DATE_OPTIONS = buildDateOptions()
const TIME_SLOTS = [
  { value: '', label: 'Tất cả' },
  { value: 'morning', label: 'Sáng (06:00-11:59)', start: 6, end: 12 },
  { value: 'afternoon', label: 'Chiều (12:00-17:59)', start: 12, end: 18 },
  { value: 'evening', label: 'Tối (18:00-23:59)', start: 18, end: 24 },
]
const PRICE_RANGES = [
  { value: '', label: 'Tất cả' },
  { value: 'lt60', label: 'Dưới 60.000đ', max: 60000 },
  { value: '60_80', label: '60.000đ - 80.000đ', min: 60000, max: 80000 },
  { value: '80_100', label: '80.000đ - 100.000đ', min: 80000, max: 100000 },
  { value: 'gt100', label: 'Trên 100.000đ', min: 100000 },
]

function isShowtimeInTimeSlot(showtime, slotValue) {
  if (!slotValue) return true
  const slot = TIME_SLOTS.find((item) => item.value === slotValue)
  if (!slot) return true
  const date = new Date(showtime?.startTime)
  if (Number.isNaN(date.getTime())) return false
  const hour = date.getHours()
  return hour >= slot.start && hour < slot.end
}

function isShowtimeInPriceRange(showtime, rangeValue) {
  if (!rangeValue) return true
  const range = PRICE_RANGES.find((item) => item.value === rangeValue)
  if (!range) return true
  const price = Number(showtime?.price)
  if (!Number.isFinite(price)) return false
  if (typeof range.min === 'number' && price < range.min) return false
  if (typeof range.max === 'number' && price >= range.max) return false
  return true
}

// ─── sub-components ───────────────────────────────────────────────────────────

function StatusBadge({ status, isHot }) {
  if (isHot) return <span className="movie-pill movie-pill--hot">Hot</span>
  if (status === 'SHOWING') return <span className="movie-pill movie-pill--showing">Đang chiếu</span>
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

// ─── Showtime Filters ─────────────────────────────────────────────────────────

function ShowtimeFilters({ cinemaLabel, filters, onChange }) {
  const { date, seatType, language, timeSlot, priceRange } = filters

  const setFilter = (key, value) => onChange({ ...filters, [key]: value })

  return (
    <div className="showtime-filters">
      {/* Date chips */}
      <div className="showtime-filters__row">
        <span className="showtime-filters__label">Ngày chiếu</span>
        <div className="showtime-filters__chips">
          {DATE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`showtime-chip ${date === opt.value ? 'showtime-chip--active' : ''}`}
              onClick={() => setFilter('date', opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {cinemaLabel && (
        <div className="showtime-filters__row">
          <span className="showtime-filters__label">Rạp chiếu</span>
          <div className="showtime-filters__text">{cinemaLabel}</div>
        </div>
      )}

      {/* Seat type, language, time slot, price selects */}
      <div className="showtime-filters__row showtime-filters__row--selects">
        <label className="showtime-select-wrap">
          <span>Loại phòng</span>
          <select value={seatType} onChange={(e) => setFilter('seatType', e.target.value)}>
            <option value="">Tất cả</option>
            {SEAT_TYPES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label className="showtime-select-wrap">
          <span>Ngôn ngữ</span>
          <select value={language} onChange={(e) => setFilter('language', e.target.value)}>
            <option value="">Tất cả</option>
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>

        <label className="showtime-select-wrap">
          <span>Khung giờ</span>
          <select value={timeSlot} onChange={(e) => setFilter('timeSlot', e.target.value)}>
            {TIME_SLOTS.map((slot) => (
              <option key={slot.value} value={slot.value}>
                {slot.label}
              </option>
            ))}
          </select>
        </label>

        <label className="showtime-select-wrap">
          <span>Giá vé</span>
          <select value={priceRange} onChange={(e) => setFilter('priceRange', e.target.value)}>
            {PRICE_RANGES.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}

// ─── Showtime List ─────────────────────────────────────────────────────────────

function ShowtimeCard({ showtime }) {
  const isFull = showtime.status === 'FULL'
  const isCancelled = showtime.status === 'CANCELLED'
  const pct = showtime.totalSeats > 0
    ? Math.round(((showtime.totalSeats - showtime.availableSeats) / showtime.totalSeats) * 100)
    : 0

  return (
    <div className={`showtime-card ${isFull ? 'showtime-card--full' : ''} ${isCancelled ? 'showtime-card--cancelled' : ''}`}>
      <div className="showtime-card__time">
        <strong>{formatTime(showtime.startTime)}</strong>
        {showtime.endTime && (
          <span className="showtime-card__end">→ {formatTime(showtime.endTime)}</span>
        )}
      </div>

      <div className="showtime-card__info">
        <div className="showtime-card__tags">
          <span className={`showtime-tag showtime-tag--${showtime.seatType.toLowerCase()}`}>
            {showtime.seatType}
          </span>
          <span className="showtime-tag showtime-tag--lang">{showtime.language}</span>
        </div>
        <p className="showtime-card__cinema">{showtime.cinema}</p>
        <p className="showtime-card__hall">Phòng: {showtime.hall}</p>
      </div>

      <div className="showtime-card__right">
        <div className="showtime-card__price">{formatPrice(showtime.price)}</div>
        <div className="showtime-card__seats">
          <div className="showtime-seat-bar">
            <div
              className="showtime-seat-bar__fill"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="showtime-card__seat-label">
            {isCancelled
              ? 'Đã hủy'
              : isFull
                ? 'Hết ghế'
                : `Còn ${showtime.availableSeats} ghế`}
          </span>
        </div>
        <button
          type="button"
          className={`btn showtime-card__btn ${isFull || isCancelled ? 'showtime-card__btn--disabled' : ''}`}
          disabled={isFull || isCancelled}
        >
          {isCancelled ? 'Đã hủy' : isFull ? 'Hết vé' : 'Đặt vé'}
        </button>
      </div>
    </div>
  )
}

function ShowtimeGroup({ date, showtimes }) {
  const label = (() => {
    const d = new Date(date)
    const dd = String(d.getDate()).padStart(2, '0')
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const yyyy = d.getFullYear()
    const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy']
    return `${days[d.getDay()]}, ${dd}/${mm}/${yyyy}`
  })()

  return (
    <div className="showtime-group">
      <h3 className="showtime-group__date">{label}</h3>
      <div className="showtime-group__list">
        {showtimes.map((st) => (
          <ShowtimeCard key={st._id} showtime={st} />
        ))}
      </div>
    </div>
  )
}

function ShowtimeSection({ movieId }) {
  const [filters, setFilters] = useState({
    date: '',
    seatType: '',
    language: '',
    timeSlot: '',
    priceRange: '',
  })

  const activeFilters = useMemo(() => {
    const f = {}
    if (filters.date) f.date = filters.date
    if (filters.seatType) f.seatType = filters.seatType
    if (filters.language) f.language = filters.language
    return f
  }, [filters])

  const { showtimes, cinemas, isLoading, errorMessage } = useShowtimes(movieId, activeFilters)

  const filteredShowtimes = useMemo(() => {
    return showtimes.filter((st) => {
      if (!isShowtimeInTimeSlot(st, filters.timeSlot)) return false
      if (!isShowtimeInPriceRange(st, filters.priceRange)) return false
      return true
    })
  }, [showtimes, filters.timeSlot, filters.priceRange])

  // Group showtimes by date
  const groups = useMemo(() => {
    const map = {}
    for (const st of filteredShowtimes) {
      const d = new Date(st.startTime)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      if (!map[key]) map[key] = []
      map[key].push(st)
    }
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b))
  }, [filteredShowtimes])

  const cinemaLabel = useMemo(() => {
    if (cinemas.length === 0) return ''
    return cinemas[0]
  }, [cinemas])

  return (
    <div className="showtime-section">
      <div className="movie-section__header">
        <div>
          <h2>Lịch chiếu</h2>
          <p className="showtime-section__sub">Chọn suất chiếu phù hợp với bạn</p>
        </div>
      </div>

      <ShowtimeFilters cinemaLabel={cinemaLabel} filters={filters} onChange={setFilters} />

      {errorMessage && (
        <div className="alert alert-warning alert-modern movie-alert mt-3">{errorMessage}</div>
      )}

      {isLoading ? (
        <div className="showtime-skeleton">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="showtime-card showtime-card--skeleton">
              <div className="skeleton-line skeleton-line--time" />
              <div className="skeleton-block" />
              <div className="skeleton-block skeleton-block--sm" />
            </div>
          ))}
        </div>
      ) : groups.length === 0 ? (
        <div className="showtime-empty">
          <div className="showtime-empty__icon">🎬</div>
          <strong>Chưa có suất chiếu</strong>
          <p>Hiện tại chưa có lịch chiếu cho bộ lọc này. Hãy thử thay đổi ngày hoặc rạp.</p>
        </div>
      ) : (
        <div className="showtime-groups">
          {groups.map(([date, items]) => (
            <ShowtimeGroup key={date} date={date} showtimes={items} />
          ))}
        </div>
      )}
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
            <StatusBadge status={movie.status} isHot={movie.isHot} />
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
                  <StatusBadge status={movie.status} isHot={movie.isHot} />
                </span>
              </div>
            </div>

            {/* Book ticket CTA */}
            {movie.status === 'SHOWING' && (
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