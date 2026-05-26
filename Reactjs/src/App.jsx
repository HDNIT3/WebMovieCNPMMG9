import { useEffect, useRef, useState } from 'react'
import { Provider } from 'react-redux'
import './App.css'
import store from './store/store.js'
import { AuthProvider, useAuth } from './components/context/auth.context.jsx'
import Header from './components/layout/header.jsx'
import Footer from './components/layout/footer.jsx'
import HomePage from './pages/home.jsx'
import MoviePage from './pages/movie.jsx'
import MovieDetailPage from './pages/movie-detail.jsx'
import PromotionsPage from './pages/promotions.jsx'
import ServicesPage from './pages/services.jsx'
import LoginPage from './pages/login.jsx'
import RegisterPage from './pages/register.jsx'
import VerifyOtpPage from './pages/verify-otp.jsx'
import ForgotPasswordPage from './pages/forgot-password.jsx'
import ResetPasswordPage from './pages/reset-password.jsx'
import UserProfilePage from './pages/userProfile.jsx'
import AdminLayout from './components/layout/AdminLayout.jsx'

function getCurrentPage() {
  const rawHash = window.location.hash.replace(/^#/, '')

  if (rawHash) {
    return rawHash.startsWith('/') ? rawHash : `/${rawHash}`
  }

  return window.location.pathname || '/'
}

function AppShell() {
  const { isAuthenticated, isBootstrapping, isAdmin, isStaff } = useAuth()
  const [page, setPage] = useState(() => getCurrentPage())
  const [searchTerm, setSearchTerm] = useState('')
  const [flash, setFlash] = useState({ message: '', variant: 'info' })
  const authPages = ['/login', '/register', '/verify-otp', '/forgot-password', '/reset-password']

  const flashTimerRef = useRef(null)

  const setFlashMessage = (message, variant = 'info') => {
    setFlash({ message, variant })

    if (flashTimerRef.current) clearTimeout(flashTimerRef.current)
    flashTimerRef.current = setTimeout(() => {
      setFlash({ message: '', variant: 'info' })
    }, 4000)
  }

  useEffect(() => {
    const handleRouteChange = () => {
      setPage(getCurrentPage())
    }

    window.addEventListener('hashchange', handleRouteChange)
    window.addEventListener('popstate', handleRouteChange)

    handleRouteChange()

    return () => {
      window.removeEventListener('hashchange', handleRouteChange)
      window.removeEventListener('popstate', handleRouteChange)
    }
  }, [])

  const handleNavigatePage = (nextPage = '/') => {
    const targetPage = nextPage.startsWith('/') ? nextPage : `/${nextPage}`
    const nextHash = `#${targetPage}`

    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash
    }

    setPage(targetPage)
  }

  const handleLoginSuccess = (nextPage = '/') => {
    handleNavigatePage(nextPage)
  }

  const handleForgotSent = (email) => {
    if (email) {
      handleNavigatePage(`/reset-password?email=${encodeURIComponent(email)}`)
      return
    }

    handleNavigatePage('/reset-password')
  }

  const renderRolePage = () => {
    if (page === '/admin/profile' || page === '/staff/profile') {
      return (
        <UserProfilePage
          onFlash={setFlashMessage}
          onBackHome={() => handleNavigatePage('/')}
        />
      )
    }

    if (page === '/user/profile') {
      return (
        <UserProfilePage
          onFlash={setFlashMessage}
          onBackHome={() => handleNavigatePage('/')}
        />
      )
    }

    return null
  }

  const headerPath = page.startsWith('/movie/') ? '/movies' : page
  const movieDetailId = page.startsWith('/movie/') ? page.replace('/movie/', '') : ''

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

  const isAdminPage = page.startsWith('/admin') || page.startsWith('/staff')

  return (
    <div className={`app-shell ${isAdminPage ? 'app-shell--admin' : ''}`}>
      {!isAdminPage && (
        <Header
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onLoginClick={() => handleNavigatePage('/login')}
          onRegisterClick={() => handleNavigatePage('/register')}
          onNavigateHome={handleNavigatePage}
          onNavigatePage={handleNavigatePage}
          onFlash={setFlashMessage}
          activePage={headerPath}
        />
      )}

      <main className={`app-main ${isAdminPage ? 'p-0 m-0 border-0' : ''} ${authPages.includes(page) && !isAuthenticated ? 'app-main--login' : ''}`}>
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
            onForgotPassword={() => handleNavigatePage('/forgot-password')}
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
        ) : page === '/forgot-password' && !isAuthenticated ? (
          <ForgotPasswordPage
            onBackHome={() => handleNavigatePage('/')}
            onBackLogin={() => handleNavigatePage('/login')}
            onFlash={setFlashMessage}
            onSentOtp={handleForgotSent}
          />
        ) : page === '/reset-password' && !isAuthenticated ? (
          <ResetPasswordPage
            onBackForgot={() => handleNavigatePage('/forgot-password')}
            onBackLogin={() => handleNavigatePage('/login')}
            onFlash={setFlashMessage}
            onResetSuccess={() => handleNavigatePage('/login')}
          />
        ) : page === '/user/profile' ? (
          renderRolePage()
        ) : page === '/movies' ? (
          <MoviePage searchTerm={searchTerm} onOpenMovie={(id) => handleNavigatePage(`/movie/${id}`)} />
        ) : page === '/promotions' ? (
          <PromotionsPage />
        ) : page === '/services' ? (
          <ServicesPage />
        ) : page.startsWith('/movie/') ? (
          <MovieDetailPage
            movieId={movieDetailId}
            onBackMovies={() => handleNavigatePage('/movies')}
            onOpenMovie={(id) => handleNavigatePage(`/movie/${id}`)}
          />
        ) : isAdminPage ? (
          (!isAuthenticated) ? (
            <div className="container mt-5 text-center">
              <h4>Vui lòng đăng nhập để truy cập trang quản trị</h4>
              <button className="btn btn-primary mt-3" onClick={() => handleNavigatePage('/login')}>Đăng nhập</button>
            </div>
          ) : (!isAdmin && !isStaff) ? (
            <div className="container mt-5 text-center">
              <h4 className="text-danger">Bạn không có quyền truy cập trang quản trị</h4>
              <button className="btn btn-primary mt-3" onClick={() => handleNavigatePage('/')}>Về trang chủ</button>
            </div>
          ) : (
            <AdminLayout activePage={page} onNavigate={handleNavigatePage} />
          )
        ) : (
          <HomePage
            searchTerm={searchTerm}
            onOpenMovies={() => handleNavigatePage('/movies')}
            onOpenMovie={(id) => handleNavigatePage(`/movie/${id}`)}
          />
        )}
      </main>
      {!isAdminPage && <Footer />}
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

