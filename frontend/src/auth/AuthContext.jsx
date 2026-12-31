import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { apiJson } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiJson('/api/auth/me')
      .then(data => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  // human: o código do teste de humano (useHuman.js), quando o servidor usa um.
  const login = useCallback(async (username, password, human) => {
    const data = await apiJson('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password, human }) })
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (username, password, human) => {
    const data = await apiJson('/api/auth/register', { method: 'POST', body: JSON.stringify({ username, password, human }) })
    setUser(data.user)
    return data.user
  }, [])

  // Termina a primeira entrada com o Google ou o Discord: 'new' cria uma conta, 'link' liga a uma que já existe.
  const finishSocial = useCallback(async (how, body) => {
    const data = await apiJson(`/api/auth/social/${how}`, { method: 'POST', body: JSON.stringify(body) })
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(async () => {
    await apiJson('/api/auth/logout', { method: 'POST' })
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, finishSocial, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
