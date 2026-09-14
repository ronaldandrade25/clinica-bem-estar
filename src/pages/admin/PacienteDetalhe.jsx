import { useEffect, useState } from 'react'
import { api } from '../../api/index.js'

export default function PacienteDetalhe({ paciente, onVoltar }) {
  const [dados, setDados] = useState(paciente)
  const [agendamentos, setAgendamentos] = useState([])
  const [prontuario, setProntuario] = useState([])
  const [novoRegistro, setNovoRegistro] = useState({ queixa_principal: '', evolucao: '', prescricao: '' })
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    api.get(`/pacientes/${paciente.id}/agendamentos`).then((r) => setAgendamentos(r.data))
    carregarProntuario()
  }, [paciente.id])

  function carregarProntuario() {
    api.get(`/pacientes/${paciente.id}/prontuario`).then((r) => setProntuario(r.data))
  }

  async function salvarDados(e) {
    e.preventDefault()
    setSalvando(true)
    try {
      const { data } = await api.put(`/pacientes/${paciente.id}`, dados)
      setDados(data)
    } finally {
      setSalvando(false)
    }
  }

  async function adicionarRegistro(e) {
    e.preventDefault()
    if (!novoRegistro.evolucao.trim()) return
    await api.post('/prontuario', { paciente_id: paciente.id, ...novoRegistro })
    setNovoRegistro({ queixa_principal: '', evolucao: '', prescricao: '' })
    carregarProntuario()
  }

  return (
    <div>
      <button onClick={onVoltar} className="mb-4 text-sm text-gray-500 hover:underline">&larr; Voltar para pacientes</button>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-secondary">Dados do paciente</h2>
          <form onSubmit={salvarDados} className="space-y-3 text-sm">
            <div>
              <label className="mb-1 block text-gray-700">Nome</label>
              <input value={dados.nome || ''} onChange={(e) => setDados({ ...dados, nome: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-gray-700">Telefone</label>
              <input value={dados.telefone || ''} onChange={(e) => setDados({ ...dados, telefone: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-gray-700">CPF</label>
                <input value={dados.cpf || ''} onChange={(e) => setDados({ ...dados, cpf: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              </div>
              <div>
                <label className="mb-1 block text-gray-700">Nascimento</label>
                <input type="date" value={dados.data_nascimento || ''} onChange={(e) => setDados({ ...dados, data_nascimento: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-gray-700">E-mail</label>
              <input value={dados.email || ''} onChange={(e) => setDados({ ...dados, email: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-gray-700">Alergias</label>
              <input value={dados.alergias || ''} onChange={(e) => setDados({ ...dados, alergias: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-gray-700">Medicamentos em uso</label>
              <input value={dados.medicamentos_uso || ''} onChange={(e) => setDados({ ...dados, medicamentos_uso: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-gray-700">Observações</label>
              <textarea value={dados.observacoes || ''} onChange={(e) => setDados({ ...dados, observacoes: e.target.value })} rows={2} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <button type="submit" disabled={salvando} className="rounded-md bg-primary px-4 py-1.5 text-sm text-white hover:opacity-90 disabled:opacity-50">
              {salvando ? 'Salvando...' : 'Salvar'}
            </button>
          </form>

          <h3 className="mb-2 mt-6 font-medium text-secondary">Histórico de agendamentos</h3>
          <ul className="space-y-1 text-sm text-gray-600">
            {agendamentos.map((a) => (
              <li key={a.id} className="flex justify-between border-b py-1 last:border-0">
                <span>{a.data} {a.hora?.slice(0, 5)} — {a.servico_nome || 'Consulta'}</span>
                <span className="capitalize text-gray-400">{a.status}</span>
              </li>
            ))}
            {agendamentos.length === 0 && <li className="text-gray-400">Nenhum agendamento.</li>}
          </ul>
        </div>

        <div className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-secondary">Prontuário</h2>

          <form onSubmit={adicionarRegistro} className="mb-6 space-y-2 rounded-md bg-gray-50 p-3 text-sm">
            <input
              value={novoRegistro.queixa_principal}
              onChange={(e) => setNovoRegistro({ ...novoRegistro, queixa_principal: e.target.value })}
              placeholder="Queixa principal"
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            />
            <textarea
              value={novoRegistro.evolucao}
              onChange={(e) => setNovoRegistro({ ...novoRegistro, evolucao: e.target.value })}
              placeholder="Evolução clínica"
              rows={3}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            />
            <textarea
              value={novoRegistro.prescricao}
              onChange={(e) => setNovoRegistro({ ...novoRegistro, prescricao: e.target.value })}
              placeholder="Prescrição (opcional)"
              rows={2}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            />
            <button type="submit" className="rounded-md bg-primary px-4 py-1.5 text-sm text-white hover:opacity-90">Adicionar registro</button>
          </form>

          <div className="space-y-3">
            {prontuario.map((r) => (
              <div key={r.id} className="border-b pb-3 text-sm last:border-0">
                <div className="mb-1 flex justify-between text-xs text-gray-400">
                  <span>{r.data_consulta}</span>
                  <span>{r.profissionais?.nome}</span>
                </div>
                {r.queixa_principal && <p className="font-medium">{r.queixa_principal}</p>}
                <p className="text-gray-600">{r.evolucao}</p>
                {r.prescricao && <p className="mt-1 text-gray-500"><span className="font-medium">Prescrição:</span> {r.prescricao}</p>}
              </div>
            ))}
            {prontuario.length === 0 && <p className="text-sm text-gray-400">Nenhum registro ainda.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
