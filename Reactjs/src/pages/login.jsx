import { useState } from 'react'
import { useAuth } from '../components/context/auth.context.jsx'

function InputIcon({ children }) {
  return <span className="field-icon">{children}</span>
}

export default function LoginPage({ onBackHome, onLoginSuccess, onFlash, onRegisterClick, onForgotPassword }) {
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage('')

    try {
      const sessionUser = await login(form)
      onFlash('Đăng nhập thành công. Chào mừng bạn quay lại!', 'success')
      const defaultUrl = (sessionUser?.role === 'ADMIN' || sessionUser?.role === 'STAFF') ? '/admin/dashboard' : '/'
      onLoginSuccess(sessionUser?.url || defaultUrl)
    } catch (error) {
      setErrorMessage(error.message || 'Đăng nhập thất bại. Vui lòng thử lại.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="auth-page container-fluid px-3 px-lg-4">
      <div className="auth-card">
        <div className="auth-promo">
          <p className="eyebrow">MovieGate</p>
          <h1>Chào mừng bạn quay lại thế giới điện ảnh</h1>
          <p>
            Đăng nhập để tiếp tục xem các bộ phim đang hot, lưu lịch sử xem và nhận gợi ý dành riêng cho bạn.
          </p>

          <div className="auth-badges">
            <span>Ultra HD</span>
            <span>Không quảng cáo</span>
            <span>Gợi ý cá nhân</span>
          </div>

          <div className="auth-poster-grid">
            {[
              {
                title: 'Vùng Đất Bóng Tối',
                genre: 'Hành động · Kịch tính',
                poster: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80',
              },
              {
                title: 'Horizon 2049',
                genre: 'Khoa học viễn tưởng',
                poster: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80',
              },
              {
                title: 'Mùa Hè Cuối Cùng',
                genre: 'Tình cảm · Thanh xuân',
                poster: 'https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=800&q=80',
              },
            ].map((movie) => (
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

        <div className="auth-panel">
          <div className="auth-panel__header">
            <p className="eyebrow">Đăng nhập</p>
            <h2>Vào phim nhanh hơn, gọn hơn</h2>
            <p>Giao diện tiếng Việt, tối giản, phù hợp cả mobile.</p>
          </div>

          {errorMessage ? <div className="alert alert-danger alert-modern">{errorMessage}</div> : null}

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="form-field">
              <span className="field-label">Email</span>
              <div className="input-shell">
                <InputIcon>✉</InputIcon>
                <input
                  type="email"
                  className="form-control"
                  placeholder="nhap@email.com"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  required
                />
              </div>
            </label>

            <label className="form-field">
              <span className="field-label">Mật khẩu</span>
              <div className="input-shell">
                <InputIcon>🔒</InputIcon>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Nhập mật khẩu"
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  required
                />
              </div>
            </label>

            <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
              <button type="button" className="link-button" onClick={onForgotPassword}>
                Quên mật khẩu?
              </button>
              <button type="button" className="link-button" onClick={onBackHome}>
                Quay lại trang chủ
              </button>
            </div>

            <button type="submit" className="btn btn-primary btn-login-submit" disabled={isSubmitting}>
              {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>

            <div className="social-login">
              <p>Hoặc đăng nhập bằng</p>
              <div className="social-login__buttons">
                <button type="button" className="btn btn-social btn-social--google">Google</button>
                <button type="button" className="btn btn-social btn-social--facebook">Facebook</button>
              </div>
            </div>

            <div className="auth-footer-note">
              Chưa có tài khoản?{' '}
              <button type="button" className="link-button" onClick={onRegisterClick}>
                Đăng ký ngay
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}

