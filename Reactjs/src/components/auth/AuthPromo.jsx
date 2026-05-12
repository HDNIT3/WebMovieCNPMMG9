export function AuthPromo({ eyebrow, title, subtitle, badges, movies }) {
  return (
    <div className="auth-promo">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{subtitle}</p>

      {badges?.length ? (
        <div className="auth-badges">
          {badges.map((badge) => (
            <span key={badge}>{badge}</span>
          ))}
        </div>
      ) : null}

      <div className="auth-poster-grid">
        {movies?.map((movie) => (
          <article key={movie.title} className="auth-mini-card">
            <img src={movie.poster} alt={movie.title} />
            <div>
              <strong>{movie.title}</strong>
              <p>{movie.genre}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

