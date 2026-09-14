import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../supabase.js'
import { api } from '../api/index.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profissional, setProfissional] = useState(null)
  const [loading, setLoading] = useState(true)

  async function carregarPerfil() {
    try {
      const { data } = await api.get('/auth/me')
      setProfissional(data.profissional || null)
      return data.profissional || null
    } catch {
      setProfissional(null)
      return null
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      if (data.session) await carregarPerfil()
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      if (!newSession) setProfissional(null)
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  async function login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    setSession(data.session)
    const perfil = await carregarPerfil()
    return { ...data, profissional: perfil }
  }

  async function logout() {
    await supabase.auth.signOut()
    setSession(null)
    setProfissional(null)
  }

  return (
    <AuthContext.Provider value={{ session, user: session?.user || null, profissional, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
