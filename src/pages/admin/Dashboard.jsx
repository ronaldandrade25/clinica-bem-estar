import { useEffect, useState } from 'react'
import { api } from '../../api/index.js'

const statusColors = {
  confirmado: 'bg-blue-100 text-blue-700',
  concluido: 'bg-green-100 text-green-700',
  cancelado: 'bg-red-100 text-red-700',
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg bg-white p-5 shadow-sm">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-secondary">{value}</div>
    </div>
  )
}

export default function Dashboard() {
  const [resumo, setResumo] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    api.get('/dashboard').then((r) => setResumo(r.data)).catch(() => setErro('Erro ao carregar dashboard.'))
  }, [])

  if (erro) return <div className="text-red-600">{erro}</div>
  if (!resumo) return <div className="text-gray-500">Carregando...</div>

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-secondary">Dashboard — {resumo.data}</h1>

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        <StatCard label="Pacientes cadastrados" value={resumo.total_pacientes} />
        <StatCard label="Agendamentos hoje" value={resumo.agendamentos_hoje} />
        <StatCard label="Confirmados" value={resumo.confirmados_hoje} />
        <StatCard label="Concluídos" value={resumo.concluidos_hoje} />
        <StatCard label="Cancelados hoje" value={resumo.cancelados_hoje} />
      </div>

      <div className="rounded-lg bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-medium text-secondary">Agenda de hoje</h2>
        {resumo.agenda_hoje.length === 0 ? (
          <p className="text-sm text-gray-500">Nenhum agendamento para hoje.</p>
        ) : (
          <>
            {/* Tabela — telas médias pra cima */}
            <table className="hidden w-full text-sm md:table">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="py-2">Hora</th>
                  <th>Paciente</th>
                  <th>Profissional</th>
                  <th>Serviço</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {resumo.agenda_hoje.map((a) => (
                  <tr key={a.id} className="border-b last:border-0">
                    <td className="py-2">{a.hora?.slice(0, 5)}</td>
                    <td>{a.paciente_nome}</td>
                    <td>{a.profissional_nome}</td>
                    <td>{a.servico_nome || '—'}</td>
                    <td>
                      <span className={`rounded-full px-2 py-0.5 text-xs capitalize ${statusColors[a.status] || 'bg-gray-100 text-gray-600'}`}>{a.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Cards — celular e tablet estreito */}
            <div className="space-y-3 md:hidden">
              {resumo.agenda_hoje.map((a) => (
                <div key={a.id} className="rounded-lg border border-gray-100 p-3 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium text-secondary">{a.hora?.slice(0, 5)} — {a.paciente_nome}</div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs capitalize ${statusColors[a.status] || 'bg-gray-100 text-gray-600'}`}>{a.status}</span>
                  </div>
                  <div className="mt-1 text-gray-500">{a.profissional_nome} · {a.servico_nome || 'Consulta'}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
