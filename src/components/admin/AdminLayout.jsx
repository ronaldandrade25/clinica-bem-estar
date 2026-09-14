import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext.jsx'

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/agenda', label: 'Agenda' },
  { to: '/admin/pacientes', label: 'Pacientes' },
  { to: '/admin/profissionais', label: 'Profissionais' },
  { to: '/admin/servicos', label: 'Serviços' },
  { to: '/admin/financeiro', label: 'Financeiro' },
  { to: '/admin/contas-a-receber', label: 'Contas a Receber' },
  { to: '/admin/contas-a-pagar', label: 'Contas a Pagar' },
  { to: '/admin/configuracoes', label: 'Configurações' },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const [menuAberto, setMenuAberto] = useState(false)

  return (
    <div className="flex h-screen flex-col bg-gray-50 md:flex-row">
      {/* Topo (só em telas pequenas): título + botão de menu */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-secondary px-4 py-3 text-white md:hidden">
        <span className="text-base font-semibold">Clínica Bem Estar</span>
        <button
          onClick={() => setMenuAberto(true)}
          aria-label="Abrir menu"
          className="rounded-md p-1.5 hover:bg-white/10"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-6 w-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Fundo escuro atrás do menu quando aberto no celular/tablet */}
      {menuAberto && (
        <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setMenuAberto(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 max-w-[80vw] transform flex-col bg-secondary text-white transition-transform duration-200 md:static md:z-auto md:w-60 md:max-w-none md:translate-x-0 ${
          menuAberto ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-6">
          <span className="text-lg font-semibold">Clínica Bem Estar</span>
          <button onClick={() => setMenuAberto(false)} aria-label="Fechar menu" className="text-gray-300 hover:text-white md:hidden">
            ×
          </button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={() => setMenuAberto(false)}
              className={({ isActive }) =>
                `block rounded-md px-3 py-2 text-sm transition ${
                  isActive ? 'bg-primary text-white' : 'text-gray-200 hover:bg-white/10'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 px-4 py-4 text-xs text-gray-300">
          <div className="mb-2 truncate">{user?.email}</div>
          <button onClick={logout} className="text-red-300 hover:text-red-200">
            Sair
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6">
        <Outlet />
      </main>
    </div>
  )
}
