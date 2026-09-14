import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../api/index.js'

const TABS = [
  { id: 'dados', label: 'Dados e histórico' },
  { id: 'prontuario', label: 'Prontuário' },
  { id: 'receituario', label: 'Receituário' },
]

export default function PacienteDetalhe() {
  const { id } = useParams()
  const [aba, setAba] = useState('dados')
  const [paciente, setPaciente] = useState(null)
  const [agendamentos, setAgendamentos] = useState([])
  const [prontuario, setProntuario] = useState([])
  const [receituarios, setReceituarios] = useState([])
  const [erro, setErro] = useState('')

  const [novoRegistro, setNovoRegistro] = useState({ queixa_principal: '', evolucao: '', prescricao: '' })
  const [novaReceita, setNovaReceita] = useState({ conteudo: '', prontuario_registro_id: '' })

  useEffect(() => {
    api.get(`/portal/pacientes/${id}`).then((r) => setPaciente(r.data)).catch((e) => setErro(e.response?.data?.error || 'Erro ao carregar paciente.'))
    api.get(`/portal/pacientes/${id}/agendamentos`).then((r) => setAgendamentos(r.data)).catch(() => {})
    carregarProntuario()
    carregarReceituarios()
  }, [id])

  function carregarProntuario() {
    api.get(`/portal/pacientes/${id}/prontuario`).then((r) => setProntuario(r.data)).catch(() => {})
  }

  function carregarReceituarios() {
    api.get(`/portal/pacientes/${id}/receituarios`).then((r) => setReceituarios(r.data)).catch(() => {})
  }

  async function adicionarRegistro(e) {
    e.preventDefault()
    if (!novoRegistro.evolucao.trim()) return
    await api.post(`/portal/pacientes/${id}/prontuario`, novoRegistro)
    setNovoRegistro({ queixa_principal: '', evolucao: '', prescricao: '' })
    carregarProntuario()
  }

  async function adicionarReceita(e) {
    e.preventDefault()
    if (!novaReceita.conteudo.trim()) return
    await api.post(`/portal/pacientes/${id}/receituarios`, {
      conteudo: novaReceita.conteudo,
      prontuario_registro_id: novaReceita.prontuario_registro_id || null,
    })
    setNovaReceita({ conteudo: '', prontuario_registro_id: '' })
    carregarReceituarios()
  }

  if (erro) {
    return (
      <div>
        <Link to="/portal/pacientes" className="mb-4 inline-block text-sm text-gray-500 hover:underline">&larr; Voltar para pacientes</Link>
        <p className="text-red-600">{erro}</p>
      </div>
    )
  }

  if (!paciente) return <p className="text-gray-400">Carregando...</p>

  return (
    <div>
      <Link to="/portal/pacientes" className="mb-4 inline-block text-sm text-gray-500 hover:underline">&larr; Voltar para pacientes</Link>

      <h1 className="mb-1 text-xl font-semibold text-secondary">{paciente.nome}</h1>
      <p className="mb-6 text-sm text-gray-500">{paciente.telefone}</p>

      <div className="mb-6 flex gap-2 overflow-x-auto border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setAba(t.id)}
            className={`shrink-0 border-b-2 px-4 py-2 text-sm font-medium ${aba === t.id ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-secondary'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {aba === 'dados' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-lg bg-white p-5 shadow-sm text-sm">
            <h2 className="mb-3 font-semibold text-secondary">Dados cadastrais</h2>
            <dl className="space-y-2">
              <div className="flex justify-between"><dt className="text-gray-500">CPF</dt><dd>{paciente.cpf || '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Nascimento</dt><dd>{paciente.data_nascimento || '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">E-mail</dt><dd>{paciente.email || '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Alergias</dt><dd>{paciente.alergias || '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Medicamentos em uso</dt><dd>{paciente.medicamentos_uso || '—'}</dd></div>
            </dl>
            {paciente.observacoes && (
              <p className="mt-3 rounded-md bg-gray-50 p-3 text-gray-600">{paciente.observacoes}</p>
            )}
            <p className="mt-4 text-xs text-gray-400">Para corrigir dados cadastrais, peça à recepção.</p>
          </div>

          <div className="rounded-lg bg-white p-5 shadow-sm text-sm">
            <h2 className="mb-3 font-semibold text-secondary">Histórico com você</h2>
            <ul className="space-y-1">
              {agendamentos.map((a) => (
                <li key={a.id} className="flex justify-between border-b py-1.5 last:border-0">
                  <span>{a.data?.split('-').reverse().join('/')} {a.hora?.slice(0, 5)} — {a.servico_nome || 'Consulta'}</span>
                  <span className="capitalize text-gray-400">{a.status}</span>
                </li>
              ))}
              {agendamentos.length === 0 && <li className="text-gray-400">Nenhum agendamento ainda.</li>}
            </ul>
          </div>
        </div>
      )}

      {aba === 'prontuario' && (
        <div className="rounded-lg bg-white p-5 shadow-sm text-sm">
          <form onSubmit={adicionarRegistro} className="mb-6 space-y-2 rounded-md bg-gray-50 p-3">
            <input
              value={novoRegistro.queixa_principal}
              onChange={(e) => setNovoRegistro({ ...novoRegistro, queixa_principal: e.target.value })}
              placeholder="Queixa principal"
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            />
            <textarea
              required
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
            <button type="submit" className="rounded-md bg-primary px-4 py-1.5 text-white hover:opacity-90">Adicionar registro</button>
          </form>

          <div className="space-y-3">
            {prontuario.map((r) => (
              <div key={r.id} className="border-b pb-3 last:border-0">
                <div className="mb-1 flex justify-between text-xs text-gray-400">
                  <span>{r.data_consulta}</span>
                  <span>{r.profissionais?.nome}</span>
                </div>
                {r.queixa_principal && <p className="font-medium">{r.queixa_principal}</p>}
                <p className="text-gray-600">{r.evolucao}</p>
                {r.prescricao && <p className="mt-1 text-gray-500"><span className="font-medium">Prescrição:</span> {r.prescricao}</p>}
              </div>
            ))}
            {prontuario.length === 0 && <p className="text-gray-400">Nenhum registro ainda.</p>}
          </div>
        </div>
      )}

      {aba === 'receituario' && (
        <div className="rounded-lg bg-white p-5 shadow-sm text-sm">
          <form onSubmit={adicionarReceita} className="mb-6 space-y-2 rounded-md bg-gray-50 p-3">
            {prontuario.length > 0 && (
              <select
                value={novaReceita.prontuario_registro_id}
                onChange={(e) => setNovaReceita({ ...novaReceita, prontuario_registro_id: e.target.value })}
                className="w-full rounded-md border border-gray-300 px-3 py-2"
              >
                <option value="">Sem vínculo com registro de prontuário específico</option>
                {prontuario.map((r) => (
                  <option key={r.id} value={r.id}>{r.data_consulta} — {r.queixa_principal || 'Consulta'}</option>
                ))}
              </select>
            )}
            <textarea
              required
              value={novaReceita.conteudo}
              onChange={(e) => setNovaReceita({ ...novaReceita, conteudo: e.target.value })}
              placeholder="Medicamentos, posologia e instruções..."
              rows={4}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            />
            <button type="submit" className="rounded-md bg-primary px-4 py-1.5 text-white hover:opacity-90">Emitir receita</button>
          </form>

          <div className="space-y-3">
            {receituarios.map((r) => (
              <div key={r.id} className="border-b pb-3 last:border-0">
                <div className="mb-1 flex justify-between text-xs text-gray-400">
                  <span>{new Date(r.created_at).toLocaleDateString('pt-BR')}</span>
                  <span>{r.profissionais?.nome}</span>
                </div>
                <p className="whitespace-pre-line text-gray-700">{r.conteudo}</p>
              </div>
            ))}
            {receituarios.length === 0 && <p className="text-gray-400">Nenhuma receita emitida ainda.</p>}
          </div>
        </div>
      )}
    </div>
  )
}
