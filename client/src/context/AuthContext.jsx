import { useCallback, useEffect, useMemo, useState } from 'react'
import AuthContext from './authContextValue'
import api from '../services/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me')
      setUser(data.user)
    } catch (error) {
      if (error.response?.status === 401) setUser(null)
      else throw error
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    api.get('/auth/me')
      .then(({ data }) => { if (active) setUser(data.user) })
      .catch((error) => {
        if (active && error.response?.status !== 401) setUser(null)
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const signIn = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    setUser(data.user)
  }, [])

  const signUp = useCallback(async (details) => {
    const { data } = await api.post('/auth/register', details)
    setUser(data.user)
  }, [])

  const signOut = useCallback(async () => {
    await api.post('/auth/logout')
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, signIn, signUp, signOut, refreshUser }), [
    user, loading, signIn, signUp, signOut, refreshUser,
  ])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
