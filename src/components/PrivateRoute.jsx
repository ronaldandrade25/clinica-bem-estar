import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'

// role: 'admin' (recepção/administração), 'profissional' (portal do
// profissional) ou undefined (qualquer conta logada).
export default function PrivateRoute({ children, role }) {
  const { session, profissional, loading } = useAuth()

  if (loading) return <div className="flex h-screen items-center justify-center text-gray-500">Carregando...</div>
  if (!session) return <Navigate to="/admin/login" replace />

  if (role === 'admin' && profissional) return <Navigate to="/portal" replace />
  if (role === 'profissional' && !profissional) return <Navigate to="/admin" replace />

  return children
}
