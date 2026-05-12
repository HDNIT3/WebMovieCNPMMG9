import { useEffect, useMemo, useRef, useState } from 'react'
import { Provider } from 'react-redux'
import './App.css'
import store from './store/store.js'
import { AuthProvider, useAuth } from './components/context/auth.context.jsx'
import Header from './components/layout/header.jsx'
import HomePage from './pages/home.jsx'
import LoginPage from './pages/login.jsx'
import RegisterPage from './pages/register.jsx'
import VerifyOtpPage from './pages/verify-otp.jsx'
import { featuredMovies } from './data/movieData_Test.js'

function AppShell() {
  const { isAuthenticated, isBootstrapping } = useAuth()
  const [page, setPage] = useState(() => window.location.pathname || '/')
  const [searchTerm, setSearchTerm] = useState('')
  const [flash, setFlash] = useState({ message: '', variant: 'info' })

  const filteredMovies = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()

    if (!normalizedSearch) {
      return featuredMovies
    }

    return featuredMovies.filter((movie) => {
      return `${movie.title} ${movie.genre}`.toLowerCase().includes(normalizedSearch)
    })
  }, [searchTerm])

  const flashTimerRef = useRef(null)

  const setFlashMessage = (message, variant = 'info') => {
    setFlash({ message, variant })

    if (flashTimerRef.current) clearTimeout(flashTimerRef.current)
    flashTimerRef.current = setTimeout(() => {
      setFlash({ message: '', variant: 'info' })
    }, 4000)
  }

  useEffect(() => {
    const handlePopState = () => {
      setPage(window.location.pathname || '/')
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  const handleNavigatePage = (nextPage = '/') => {
    const targetPage = nextPage.startsWith('/') ? nextPage : `/${nextPage}`

    if (window.location.pathname !== targetPage) {
      window.history.pushState({}, '', targetPage)
    }

    setPage(targetPage)
  }

  const handleLoginSuccess = (nextPage = '/') => {
    handleNavigatePage(nextPage)
  }

  const renderRolePage = () => {
    if (page === '/admin/profile') {
      return (
        <section className="container-fluid px-3 px-lg-4 section-block">
          <div className="hero-card">
            <div className="hero-copy">
              <p className="eyebrow">ADMIN</p>
              <h1>Trang quản trị</h1>
              
              <div className="hero-actions">
                <button type="button" className="btn btn-primary btn-hero" onClick={() => handleNavigatePage('/')}>
                  Về trang chủ
                </button>
              </div>
            </div>
          </div>
        </section>
      )
    }

    if (page === '/user/profile') {
      return (
        <section className="container-fluid px-3 px-lg-4 section-block">
          <div className="hero-card">
            <div className="hero-copy">
              <p className="eyebrow">USER</p>
              <h1>Trang người dùng</h1>
              
              <div className="hero-actions">
                <button type="button" className="btn btn-primary btn-hero" onClick={() => handleNavigatePage('/')}>
                  Về trang chủ
                </button>
              </div>
            </div>
          </div>
        </section>
      )
    }

    return null
  }

  if (isBootstrapping) {
    return (
      <div className="app-shell app-shell--loading">
        <div className="loading-card">
          <div className="loading-orb" />
          <div className="loading-text">
            <p className="eyebrow mb-2">Movie Group 9</p>
            <h1 className="h3 mb-2 text-white">Đang đồng bộ phiên đăng nhập</h1>
            <p className="mb-0 text-white-50">Vui lòng chờ trong giây lát...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onLoginClick={() => handleNavigatePage('/login')}
        onRegisterClick={() => handleNavigatePage('/register')}
        onNavigateHome={handleNavigatePage}
        onFlash={setFlashMessage}
      />

      <main className={`app-main ${['/login', '/register', '/verify-otp'].includes(page) && !isAuthenticated ? 'app-main--login' : ''}`}>
        {flash.message ? (
          <div className="container-fluid px-3 px-lg-4 pt-3 pt-lg-0">
            <div className={`alert alert-${flash.variant} alert-modern mb-4`} role="alert">
              {flash.message}
            </div>
          </div>
        ) : null}

        {page === '/login' && !isAuthenticated ? (
          <LoginPage
            onBackHome={() => handleNavigatePage('/')}
            onLoginSuccess={handleLoginSuccess}
            onFlash={setFlashMessage}
            onRegisterClick={() => handleNavigatePage('/register')}
          />
        ) : page === '/register' && !isAuthenticated ? (
          <RegisterPage
            onBackHome={() => handleNavigatePage('/')}
            onLoginClick={() => handleNavigatePage('/login')}
            onFlash={setFlashMessage}
            onRegisterSuccess={() => handleNavigatePage('/verify-otp')}
          />
        ) : page === '/verify-otp' && !isAuthenticated ? (
          <VerifyOtpPage
            onVerifySuccess={() => handleNavigatePage('/login')}
            onBackRegister={() => handleNavigatePage('/register')}
            onFlash={setFlashMessage}
          />
        ) : page === '/admin/profile' || page === '/user/profile' ? (
          renderRolePage()
        ) : (
          <HomePage
            isAuthenticated={isAuthenticated}
            movies={filteredMovies}
            onLoginClick={() => handleNavigatePage('/login')}
            onSearchHot={() => setSearchTerm('Horizon')}
            onContinueWatching={() => handleNavigatePage('/')}
          />
        )}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </Provider>
  )
}

