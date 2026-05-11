/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState } from 'react'
import { readStoredUser, writeStoredUser } from '../../util/api.js'
import { loginWithCredentials, logoutSession } from '../../services/auth.api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser())
  const [isBootstrapping] = useState(false)

  const login = async (credentials) => {
    const sessionUser = await loginWithCredentials(credentials)

    setUser(sessionUser)
    writeStoredUser(sessionUser)
    return sessionUser
  }

  const logout = async () => {
    try {
      await logoutSession()
    } finally {
      setUser(null)
      writeStoredUser(null)
    }
  }

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isBootstrapping,
      login,
      logout,
    }),
    [user, isBootstrapping],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
