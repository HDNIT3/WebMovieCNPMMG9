import { useState } from 'react'
import { useAuth } from '../context/auth.context.jsx'

function Avatar({ name, avatarUrl }) {
  const initials = (name || 'MV')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  return <span className="avatar-circle">{avatarUrl ? <img src={avatarUrl} alt={name} /> : initials}</span>
}

export default function Header({ searchTerm, onSearchChange, onLoginClick, onRegisterClick, onNavigateHome, onFlash }) {
  const { isAuthenticated, user, logout } = useAuth()
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const profileName = user?.username || user?.email || 'Người xem'
  const profilePage = user?.role === 'ADMIN' ? '/admin/profile' : '/user/profile'

  return (
    <header className="app-header navbar navbar-expand-lg navbar-dark fixed-top">
      <div className="container-fluid px-3 px-lg-4 py-2 gap-3">
        <button className="brand-mark btn btn-link p-0 text-decoration-none" type="button" onClick={onNavigateHome}>
          <span className="brand-logo">MG</span>
          <span className="brand-text">
            <strong>MovieGate</strong>
            <small>Xem phim trực tuyến</small>
          </span>
        </button>

        <div className="header-search flex-grow-1 order-3 order-lg-2">
          <div className="search-box">
            <span className="search-icon">⌕</span>
            <input
              type="search"
              className="form-control"
              placeholder="Tìm phim, thể loại, diễn viên..."
              value={searchTerm}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </div>
        </div>

        <div className="header-actions order-2 order-lg-3">
          {isAuthenticated ? (
            <div className="profile-menu">
              <button
                type="button"
                className="btn btn-profile"
                onClick={() => setProfileMenuOpen((current) => !current)}
              >
                <Avatar name={profileName} avatarUrl={user?.avatarUrl} />
                <span className="d-none d-md-inline text-start">
                  <strong>{profileName}</strong>
                  <small>Tài khoản</small>
                </span>
                <span className="dropdown-caret">▾</span>
              </button>

              {profileMenuOpen ? (
                <div className="profile-dropdown shadow-lg">
                  <div className="profile-summary">
                    <Avatar name={profileName} avatarUrl={user?.avatarUrl} />
                    <div>
                      <strong>{profileName}</strong>
                      <p>{user?.role === 'ADMIN' ? 'Quản trị viên' : 'Người xem'}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="dropdown-item-custom"
                    onClick={() => {
                      onNavigateHome(profilePage)
                      setProfileMenuOpen(false)
                    }}
                  >
                    {user?.role === 'ADMIN' ? 'Trang quản trị' : 'Hồ sơ của tôi'}
                  </button>
                  <button type="button" className="dropdown-item-custom" onClick={() => onFlash('Danh sách phim đã xem sẽ được mở rộng ở module khác.', 'info')}>
                    Phim đã xem
                  </button>
                  <button
                    type="button"
                    className="dropdown-item-custom dropdown-item-custom--danger"
                    onClick={async () => {
                      await logout()
                      setProfileMenuOpen(false)
                      onFlash('Bạn đã đăng xuất khỏi thiết bị này.', 'info')
                      onNavigateHome()
                    }}
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <button type="button" className="btn btn-login" onClick={onLoginClick}>
                Đăng nhập
              </button>
              <button type="button" className="btn btn-outline-light btn-signup" onClick={onRegisterClick}>
                Đăng ký
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

