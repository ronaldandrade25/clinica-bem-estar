import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/index.js'

function moeda(v) {
  return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function Dashboard() {
  const [dados, setDados] = useState(null)

  useEffect(() => {
    api.get('/portal/dashboard').then((r) => setDados(r.data))
  }, [])

  if (!dados) return <p className="text-gray-400">Carregando...</p>

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-secondary">Meu painel</h1>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <div className="text-sm text-gray-500">Receita do mês</div>
          <div className="mt-1 text-2xl font-semibold text-green-600">{moeda(dados.receita_mes)}</div>
        </div>
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <div className="text-sm text-gray-500">Consultas hoje</div>
          <div className="mt-1 text-2xl font-semibold text-secondary">{dados.agenda_hoje.length}</div>
        </div>
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <div className="text-sm text-gray-500">Pacientes atendidos</div>
          <div className="mt-1 text-2xl font-semibold text-secondary">{dados.total_pacientes}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-medium text-secondary">Hoje</h2>
          <ul className="space-y-1 text-sm">
            {dados.agenda_hoje.map((a) => (
              <li key={a.id} className="flex justify-between border-b py-1.5 last:border-0">
                <span>{a.hora?.slice(0, 5)} — {a.paciente_nome}</span>
                <span className="text-gray-400">{a.servico_nome || 'Consulta'}</span>
              </li>
            ))}
            {dados.agenda_hoje.length === 0 && <li className="text-gray-400">Nenhuma consulta hoje.</li>}
          </ul>
          <Link to="/portal/agenda" className="mt-4 inline-block text-sm text-primary hover:underline">Ver minha agenda →</Link>
        </div>

        <div className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-medium text-secondary">Próximos agendamentos</h2>
          <ul className="space-y-1 text-sm">
            {dados.proximos_agendamentos.map((a) => (
              <li key={a.id} className="flex justify-between border-b py-1.5 last:border-0">
                <span>{a.data?.split('-').reverse().join('/')} {a.hora?.slice(0, 5)} — {a.paciente_nome}</span>
                <span className="text-gray-400">{a.servico_nome || 'Consulta'}</span>
              </li>
            ))}
            {dados.proximos_agendamentos.length === 0 && <li className="text-gray-400">Nenhum agendamento futuro.</li>}
          </ul>
        </div>
      </div>
    </div>
  )
}
