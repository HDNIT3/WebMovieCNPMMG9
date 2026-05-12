import { recommendedMovies } from '../data/movieData_Test.js'

export default function HomePage({ isAuthenticated, movies, onLoginClick, onSearchHot, onContinueWatching }) {
  const highlightMovies = isAuthenticated ? recommendedMovies : movies.slice(0, 3)

  return (
    <>
      <section className="hero-section container-fluid px-3 px-lg-4">
        <div className="hero-card">
          <div className="hero-copy">
            <p className="eyebrow">Phim hot tuần này</p>
            <h1>Xem phim online với giao diện tối giản, hiện đại và mượt trên mọi thiết bị.</h1>
            <p>
              Khám phá hàng trăm bộ phim, lưu lịch sử xem và tiếp tục đúng vị trí bạn đã dừng.
            </p>

            <div className="hero-actions">
              <button type="button" className="btn btn-primary btn-hero" onClick={isAuthenticated ? onContinueWatching : onLoginClick}>
                <span className="btn-icon">▶</span>
                {isAuthenticated ? 'Tiếp tục xem' : 'Đăng nhập để xem'}
              </button>
              <button type="button" className="btn btn-outline-light btn-hero-secondary" onClick={onSearchHot}>
                Khám phá phim hot
              </button>
            </div>

            <div className="hero-stats">
              <div>
                <strong>1.2K+</strong>
                <span>phim mẫu</span>
              </div>
              <div>
                <strong>4K HDR</strong>
                <span>chất lượng hiển thị</span>
              </div>
              <div>
                <strong>24/7</strong>
                <span>gợi ý cá nhân</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-poster hero-poster--main">
              <img
                src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=80"
                alt="Banner phim nổi bật"
              />
              <div className="hero-poster__overlay">
                <span>Đang thịnh hành</span>
                <strong>The Last Frame</strong>
                <p>Phim hành động - bí ẩn với nhịp kể mạnh và hình ảnh đậm chất điện ảnh.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-fluid px-3 px-lg-4 section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Phim mẫu</p>
            <h2>Danh sách phim nổi bật</h2>
          </div>
          <p>Những phim đang được hiển thị theo từ khóa tìm kiếm.</p>
        </div>

        <div className="movie-grid">
          {movies.map((movie) => (
            <article key={movie.id} className="movie-card card border-0">
              <img src={movie.poster} className="movie-poster" alt={movie.title} />
              <div className="movie-card__body">
                <h3>{movie.title}</h3>
                <p>{movie.genre}</p>
                <button type="button" className="btn btn-primary btn-watch">Xem ngay</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {isAuthenticated ? (
        <section className="container-fluid px-3 px-lg-4 section-block section-block--spaced">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Dành cho bạn</p>
              <h2>Gợi ý được cá nhân hoá</h2>
            </div>
            <p>Dựa trên lịch sử xem, thể loại yêu thích và những phim bạn đã mở gần đây.</p>
          </div>

          <div className="movie-grid movie-grid--recommended">
            {highlightMovies.map((movie) => (
              <article key={movie.id} className="movie-card movie-card--recommended card border-0">
                <img src={movie.poster} className="movie-poster" alt={movie.title} />
                <div className="movie-card__body">
                  <h3>{movie.title}</h3>
                  <p>{movie.genre}</p>
                  <button type="button" className="btn btn-outline-light btn-watch btn-watch--soft">Xem ngay</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </>
  )
}

