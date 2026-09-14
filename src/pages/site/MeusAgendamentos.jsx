import { useState } from 'react'
import { Link } from 'react-router-dom'
import { publicApi } from '../../api/index.js'

export default function MeusAgendamentos() {
  const [telefone, setTelefone] = useState('')
  const [agendamentos, setAgendamentos] = useState(null)
  const [erro, setErro] = useState('')
  const [reagendando, setReagendando] = useState(null)
  const [novaData, setNovaData] = useState('')
  const [novaHora, setNovaHora] = useState('')

  async function buscar(e) {
    e.preventDefault()
    setErro('')
    try {
      const { data } = await publicApi.get('/agendamentos', { params: { telefone } })
      setAgendamentos(data)
    } catch {
      setErro('Erro ao buscar agendamentos.')
    }
  }

  async function cancelar(id) {
    if (!confirm('Cancelar este agendamento?')) return
    await publicApi.delete(`/agendamentos/${id}`, { params: { telefone } })
    buscar({ preventDefault() {} })
  }

  async function confirmarReagendamento(id) {
    try {
      await publicApi.put(`/agendamentos/${id}`, { telefone, data: novaData, hora: novaHora })
      setReagendando(null)
      buscar({ preventDefault() {} })
    } catch (err) {
      alert(err.response?.data?.error || 'Erro ao reagendar.')
    }
  }

  return (
    <div className="mx-auto max-w-lg px-6 py-12">
      <div className="mb-4 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary">
          ← Voltar para o site
        </Link>
        <Link to="/agendar" className="rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-white hover:opacity-90">
          Agendar consulta
        </Link>
      </div>
      <h1 className="mb-6 text-2xl font-semibold text-secondary">Meus agendamentos</h1>

      <form onSubmit={buscar} className="mb-8 flex gap-2">
        <input
          required
          value={telefone}
          onChange={(e) => setTelefone(e.target.value)}
          placeholder="Seu WhatsApp (só números)"
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:opacity-90">Buscar</button>
      </form>

      {erro && <div className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-600">{erro}</div>}

      {agendamentos && (
        <div className="space-y-3">
          {agendamentos.length === 0 && (
            <div className="rounded-lg border border-dashed border-gray-200 p-6 text-center">
              <p className="mb-3 text-gray-400">Nenhum agendamento encontrado para este número.</p>
              <Link to="/agendar" className="text-primary hover:underline">Agendar uma consulta →</Link>
            </div>
          )}
          {agendamentos.map((a) => (
            <div key={a.id} className="rounded-lg border border-gray-200 p-4">
              <div className="flex justify-between">
                <span className="font-medium">{a.data} às {a.hora}</span>
                <span className="text-sm capitalize text-gray-500">{a.status}</span>
              </div>
              <div className="text-sm text-gray-600">{a.servico || 'Consulta'} — {a.profissional}</div>

              {a.status === 'confirmado' && (
                <div className="mt-3 flex gap-3 text-sm">
                  <button onClick={() => { setReagendando(a.id); setNovaData(a.data); setNovaHora(a.hora) }} className="text-primary hover:underline">Reagendar</button>
                  <button onClick={() => cancelar(a.id)} className="text-red-600 hover:underline">Cancelar</button>
                </div>
              )}

              {reagendando === a.id && (
                <div className="mt-3 flex flex-wrap items-end gap-2 border-t pt-3">
                  <div>
                    <label className="mb-1 block text-xs text-gray-500">Nova data</label>
                    <input type="date" value={novaData} onChange={(e) => setNovaData(e.target.value)} className="rounded-md border border-gray-300 px-2 py-1 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-gray-500">Novo horário</label>
                    <input type="time" value={novaHora} onChange={(e) => setNovaHora(e.target.value)} className="rounded-md border border-gray-300 px-2 py-1 text-sm" />
                  </div>
                  <button onClick={() => confirmarReagendamento(a.id)} className="rounded-md bg-primary px-3 py-1.5 text-sm text-white">Confirmar</button>
                  <button onClick={() => setReagendando(null)} className="text-sm text-gray-500">Cancelar</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
