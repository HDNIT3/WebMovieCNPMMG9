import { useMemo, useState } from 'react'
import './App.css'
import { AuthProvider, useAuth } from './components/context/auth.context.jsx'
import Header from './components/layout/header.jsx'
import HomePage from './pages/home.jsx'
import LoginPage from './pages/login.jsx'
import { featuredMovies } from './data/movieData_Test.js'

function AppShell() {
  const { isAuthenticated, isBootstrapping } = useAuth()
  const [page, setPage] = useState('home')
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

  const setFlashMessage = (message, variant = 'info') => {
    setFlash({ message, variant })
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
        onLoginClick={() => setPage('login')}
        onNavigateHome={() => setPage('home')}
        onFlash={setFlashMessage}
      />

      <main className={`app-main ${page === 'login' && !isAuthenticated ? 'app-main--login' : ''}`}>
        {flash.message ? (
          <div className="container-fluid px-3 px-lg-4 pt-3 pt-lg-0">
            <div className={`alert alert-${flash.variant} alert-modern mb-4`} role="alert">
              {flash.message}
            </div>
          </div>
        ) : null}

        {page === 'login' && !isAuthenticated ? (
          <LoginPage
            onBackHome={() => setPage('home')}
            onLoginSuccess={() => setPage('home')}
            onFlash={setFlashMessage}
          />
        ) : (
          <HomePage
            isAuthenticated={isAuthenticated}
            movies={filteredMovies}
            onLoginClick={() => setPage('login')}
            onSearchHot={() => setSearchTerm('Horizon')}
            onContinueWatching={() => setPage('home')}
          />
        )}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  )
}
