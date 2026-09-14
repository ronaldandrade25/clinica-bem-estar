import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext.jsx'

export default function AdminLogin() {
  const { session, profissional, loading: carregandoSessao, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Se já existe sessão (ex: recarregou a página logado), manda para a área
  // certa assim que soubermos se é admin ou profissional.
  if (session && !carregandoSessao) {
    return <Navigate to={profissional ? '/portal' : '/admin'} replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const resultado = await login(email, password)
      navigate(resultado.profissional ? '/portal' : '/admin', { replace: true })
    } catch (err) {
      setError(err.message === 'Invalid login credentials' ? 'E-mail ou senha inválidos.' : 'Erro ao entrar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-secondary">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-lg bg-white p-8 shadow-lg">
        <h1 className="mb-1 text-xl font-semibold text-secondary">Clínica Bem Estar</h1>
        <p className="mb-6 text-sm text-gray-500">Painel administrativo</p>

        {error && <div className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}

        <label className="mb-1 block text-sm font-medium text-gray-700">E-mail</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-4 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
        />

        <label className="mb-1 block text-sm font-medium text-gray-700">Senha</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-6 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-primary py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </button>

        <Link to="/" className="mt-4 block text-center text-sm text-gray-400 hover:text-primary">
          ← Voltar para o site
        </Link>
      </form>
    </div>
  )
}
