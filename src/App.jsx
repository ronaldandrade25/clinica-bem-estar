import { Routes, Route } from 'react-router-dom'
import PrivateRoute from './components/PrivateRoute.jsx'
import AdminLayout from './components/admin/AdminLayout.jsx'
import PortalLayout from './components/portal/PortalLayout.jsx'

import LandingPage from './pages/site/LandingPage.jsx'
import Agendar from './pages/site/Agendar.jsx'
import MeusAgendamentos from './pages/site/MeusAgendamentos.jsx'

import AdminLogin from './pages/admin/AdminLogin.jsx'
import Dashboard from './pages/admin/Dashboard.jsx'
import Agenda from './pages/admin/Agenda.jsx'
import Pacientes from './pages/admin/Pacientes.jsx'
import Profissionais from './pages/admin/Profissionais.jsx'
import Servicos from './pages/admin/Servicos.jsx'
import Financeiro from './pages/admin/Financeiro.jsx'
import ContasReceber from './pages/admin/ContasReceber.jsx'
import ContasPagar from './pages/admin/ContasPagar.jsx'
import Configuracoes from './pages/admin/Configuracoes.jsx'

import PortalDashboard from './pages/portal/Dashboard.jsx'
import PortalAgenda from './pages/portal/Agenda.jsx'
import PortalPacientes from './pages/portal/Pacientes.jsx'
import PortalPacienteDetalhe from './pages/portal/PacienteDetalhe.jsx'
import PortalHorarios from './pages/portal/Horarios.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/agendar" element={<Agendar />} />
      <Route path="/meus-agendamentos" element={<MeusAgendamentos />} />

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <PrivateRoute role="admin">
            <AdminLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="agenda" element={<Agenda />} />
        <Route path="pacientes" element={<Pacientes />} />
        <Route path="profissionais" element={<Profissionais />} />
        <Route path="servicos" element={<Servicos />} />
        <Route path="financeiro" element={<Financeiro />} />
        <Route path="contas-a-receber" element={<ContasReceber />} />
        <Route path="contas-a-pagar" element={<ContasPagar />} />
        <Route path="configuracoes" element={<Configuracoes />} />
      </Route>

      <Route
        path="/portal"
        element={
          <PrivateRoute role="profissional">
            <PortalLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<PortalDashboard />} />
        <Route path="agenda" element={<PortalAgenda />} />
        <Route path="pacientes" element={<PortalPacientes />} />
        <Route path="pacientes/:id" element={<PortalPacienteDetalhe />} />
        <Route path="horarios" element={<PortalHorarios />} />
      </Route>
    </Routes>
  )
}
