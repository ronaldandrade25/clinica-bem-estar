import axios from 'axios'
import { supabase } from '../supabase.js'

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export const api = axios.create({ baseURL: `${baseURL}/api` })

// Injeta o token de sessão do Supabase Auth em toda chamada às rotas admin.
api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession()
  const token = data?.session?.access_token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const publicApi = axios.create({ baseURL: `${baseURL}/api/public` })
