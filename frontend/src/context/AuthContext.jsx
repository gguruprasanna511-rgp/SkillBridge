import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'

const AuthContext = createContext(null)

function readSessionUser() {
  try {
    return JSON.parse(sessionStorage.getItem('skillbridge-user')) || null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('skillbridge-token'))
  const [user, setUser] = useState(readSessionUser)
  const [isLoading, setIsLoading] = useState(Boolean(sessionStorage.getItem('skillbridge-token')))

  const clearSession = useCallback(() => {
    sessionStorage.removeItem('skillbridge-token')
    sessionStorage.removeItem('skillbridge-user')
    setToken(null)
    setUser(null)
    setIsLoading(false)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => clearSession()
    window.addEventListener('skillbridge:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('skillbridge:unauthorized', handleUnauthorized)
  }, [clearSession])

  useEffect(() => {
    if (!token) {
      setIsLoading(false)
      return
    }

    let active = true
    api.get('/auth/me')
      .then(({ data }) => {
        if (!active) return
        setUser(data.data)
        sessionStorage.setItem('skillbridge-user', JSON.stringify(data.data))
      })
      .catch((error) => {
        if (!active) return
        if (error.response?.status === 401 || error.response?.status === 404) clearSession()
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => { active = false }
  }, [token, clearSession])

  const establishSession = useCallback((session) => {
    sessionStorage.setItem('skillbridge-token', session.token)
    sessionStorage.setItem('skillbridge-user', JSON.stringify(session.student))
    setToken(session.token)
    setUser(session.student)
  }, [])

  const signIn = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    establishSession(data.data)
    return data.data.student
  }, [establishSession])

  const register = useCallback(async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password })
    establishSession(data.data)
    return data.data.student
  }, [establishSession])

  const refreshUser = useCallback(async () => {
    const { data } = await api.get('/auth/me')
    setUser(data.data)
    sessionStorage.setItem('skillbridge-user', JSON.stringify(data.data))
    return data.data
  }, [])

  const value = useMemo(() => ({
    user, token, isLoading, signIn, register, signOut: clearSession, refreshUser,
  }), [user, token, isLoading, signIn, register, clearSession, refreshUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used within AuthProvider')
  return value
}
