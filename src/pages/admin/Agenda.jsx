import { useEffect, useMemo, useState } from 'react'
import { api } from '../../api/index.js'
import { linkWhatsapp } from '../../utils/whatsapp.js'
import WhatsappIcon from '../../components/WhatsappIcon.jsx'

function hoje() {
  return new Date().toISOString().slice(0, 10)
}

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function toHHMM(totalMinutes) {
  const h = Math.floor(totalMinutes / 60).toString().padStart(2, '0')
  const m = (totalMinutes % 60).toString().padStart(2, '0')
  return `${h}:${m}`
}

const statusColors = {
  confirmado: 'bg-blue-100 text-blue-700 border-blue-200',
  concluido: 'bg-green-100 text-green-700 border-green-200',
  cancelado: 'bg-red-100 text-red-700 border-red-200 line-through',
  bloqueado: 'bg-gray-200 text-gray-600 border-gray-300',
}

const ROW_H = 78 // altura em px de cada intervalo da agenda

const tipoConsultaLabel = {
  primeira_vez: '1ª vez',
  retorno: 'Retorno',
}


export default function Agenda() {
  const [data, setData] = useState(hoje())
  const [agendamentos, setAgendamentos] = useState([])
  const [profissionais, setProfissionais] = useState([])
  const [servicos, setServicos] = useState([])
  const [profissionalFiltro, setProfissionalFiltro] = useState('')
  const [horariosCfg, setHorariosCfg] = useState({ inicio: '08:00', fim: '18:00', interval_min: 30, break_start: null, break_end: null })
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ data: hoje(), telefone: '', nome_paciente: '', profissional_id: '', servico_id: '', hora: '', tipo_consulta: 'primeira_vez', motivo: '' })
  const [erro, setErro] = useState('')

  const [sugestoesPacientes, setSugestoesPacientes] = useState([])
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false)
  const [servicosDoProfissional, setServicosDoProfissional] = useState(null)
  const [detalhe, setDetalhe] = useState(null)

  useEffect(() => {
    api.get('/profissionais').then((r) => setProfissionais(r.data))
    api.get('/servicos').then((r) => setServicos(r.data))
    api.get('/config/horarios').then((r) => r.data && setHorariosCfg(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    carregarAgenda()
  }, [data, profissionalFiltro])

  // Autocomplete de paciente já cadastrado ao digitar o nome no formulário.
  useEffect(() => {
    const termo = form.nome_paciente.trim()
    if (!showForm || termo.length < 2) {
      setSugestoesPacientes([])
      return
    }
    const timer = setTimeout(() => {
      api.get(`/pacientes/buscar/${encodeURIComponent(termo)}`)
        .then((r) => setSugestoesPacientes(r.data))
        .catch(() => setSugestoesPacientes([]))
    }, 300)
    return () => clearTimeout(timer)
  }, [form.nome_paciente, showForm])

  function selecionarPacienteSugerido(p) {
    setForm((f) => ({ ...f, nome_paciente: p.nome, telefone: p.telefone }))
    setSugestoesPacientes([])
    setMostrarSugestoes(false)
  }

  // Ao escolher o profissional, o combo de serviço passa a mostrar só os
  // serviços vinculados a ele (cadastrados em Serviços → profissionais).
  function selecionarProfissional(profissionalId) {
    setForm((f) => ({ ...f, profissional_id: profissionalId, servico_id: '' }))
    if (!profissionalId) {
      setServicosDoProfissional(null)
      return
    }
    api.get(`/profissionais/${profissionalId}/servicos`)
      .then((r) => setServicosDoProfissional(r.data))
      .catch(() => setServicosDoProfissional([]))
  }

  const servicosParaExibir = servicosDoProfissional ?? servicos

  function carregarAgenda() {
    const params = { data }
    if (profissionalFiltro) params.profissional_id = profissionalFiltro
    api.get('/agendamentos', { params }).then((r) => setAgendamentos(r.data))
  }

  const colunas = useMemo(() => {
    const ativos = profissionais.filter((p) => p.ativo !== false)
    return profissionalFiltro ? ativos.filter((p) => p.id === profissionalFiltro) : ativos
  }, [profissionais, profissionalFiltro])

  const slots = useMemo(() => {
    const step = horariosCfg.interval_min || 30
    const start = toMinutes(horariosCfg.inicio || '08:00')
    const end = toMinutes(horariosCfg.fim || '18:00')
    const bStart = horariosCfg.break_start ? toMinutes(horariosCfg.break_start) : null
    const bEnd = horariosCfg.break_end ? toMinutes(horariosCfg.break_end) : null
    const out = []
    for (let t = start; t < end; t += step) {
      out.push({ min: t, label: toHHMM(t), pausa: bStart !== null && bEnd !== null && t >= bStart && t < bEnd })
    }
    return out
  }, [horariosCfg])

  const gridStart = slots[0]?.min ?? 0
  const step = horariosCfg.interval_min || 30

  function posicao(a) {
    const horaMin = toMinutes(a.hora?.slice(0, 5))
    const rowIndex = Math.max(0, Math.round((horaMin - gridStart) / step))
    const rowSpan = Math.max(1, Math.round((a.servico_tempo_min || step) / step))
    return { rowIndex, rowSpan }
  }

  async function abrirForm(prefill = {}) {
    setForm({ data, telefone: '', nome_paciente: '', profissional_id: '', servico_id: '', hora: '', tipo_consulta: 'primeira_vez', motivo: '', ...prefill })
    setErro('')
    setSugestoesPacientes([])
    setMostrarSugestoes(false)
    if (prefill.profissional_id) {
      api.get(`/profissionais/${prefill.profissional_id}/servicos`)
        .then((r) => setServicosDoProfissional(r.data))
        .catch(() => setServicosDoProfissional([]))
    } else {
      setServicosDoProfissional(null)
    }
    setShowForm(true)
  }

  async function criar(e) {
    e.preventDefault()
    setErro('')
    try {
      await api.post('/agendamentos', form)
      setShowForm(false)
      carregarAgenda()
    } catch (err) {
      setErro(err.response?.data?.error || 'Erro ao criar agendamento.')
    }
  }

  async function cancelar(id) {
    if (!confirm('Cancelar este agendamento?')) return
    await api.put(`/agendamentos/${id}/cancelar`)
    setDetalhe(null)
    carregarAgenda()
  }

  async function concluir(id) {
    await api.put(`/agendamentos/${id}/concluir`)
    setDetalhe(null)
    carregarAgenda()
  }

  function agendarProxima(a) {
    setDetalhe(null)
    abrirForm({
      nome_paciente: a.paciente_nome,
      telefone: a.paciente_telefone,
      profissional_id: a.profissional_id,
      servico_id: a.servico_id || '',
      tipo_consulta: 'retorno',
    })
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-semibold text-secondary">Agenda</h1>
        <input type="date" value={data} onChange={(e) => setData(e.target.value)} className="rounded-md border border-gray-300 px-3 py-1.5 text-sm" />
        <select value={profissionalFiltro} onChange={(e) => setProfissionalFiltro(e.target.value)} className="rounded-md border border-gray-300 px-3 py-1.5 text-sm">
          <option value="">Todos os profissionais</option>
          {profissionais.map((p) => (
            <option key={p.id} value={p.id}>{p.nome}</option>
          ))}
        </select>
        <button onClick={() => abrirForm()} className="ml-auto rounded-md bg-primary px-4 py-1.5 text-sm text-white hover:opacity-90">
          + Novo agendamento
        </button>
      </div>

      {colunas.length > 1 && (
        <p className="mb-2 text-xs text-gray-400 md:hidden">
          ← Deslize a agenda para o lado para ver os outros profissionais →
        </p>
      )}

      {colunas.length === 0 ? (
        <div className="rounded-lg bg-white p-6 text-center text-sm text-gray-400 shadow-sm">
          Nenhum profissional ativo cadastrado.
        </div>
      ) : (
        <div className="snap-x snap-mandatory overflow-x-auto scroll-smooth rounded-lg bg-white shadow-sm">
          <div
            className="grid"
            style={{
              gridTemplateColumns: `72px repeat(${colunas.length}, minmax(min(85vw, 220px), 1fr))`,
              gridTemplateRows: `40px repeat(${slots.length}, ${ROW_H}px)`,
            }}
          >
            {/* Marcadores invisíveis pra "encaixar" o swipe em cada profissional no celular */}
            {colunas.map((p, colIdx) => (
              <div
                key={`snap-${p.id}`}
                aria-hidden
                style={{ gridRow: `1 / span ${slots.length + 1}`, gridColumn: colIdx + 2 }}
                className="pointer-events-none snap-start"
              />
            ))}

            {/* Cabeçalho */}
            <div style={{ gridRow: 1, gridColumn: 1 }} className="sticky top-0 z-20 border-b border-r bg-white" />
            {colunas.map((p, colIdx) => (
              <div key={p.id} style={{ gridRow: 1, gridColumn: colIdx + 2 }} className="sticky top-0 z-20 flex items-center justify-center border-b border-r bg-white px-2 py-2 text-center text-sm font-medium text-secondary last:border-r-0">
                {p.nome}
              </div>
            ))}

            {/* Linhas de horário + células vazias clicáveis */}
            {slots.map((s, i) => (
              <div key={`row-${s.min}`} style={{ gridRow: i + 2, gridColumn: 1 }} className={`sticky left-0 z-10 border-r border-b bg-white px-2 py-1 text-right text-xs text-gray-400 ${s.pausa ? 'bg-gray-50' : ''}`}>
                {s.label}
              </div>
            ))}
            {slots.map((s, i) =>
              colunas.map((p, colIdx) => (
                <button
                  key={`cell-${s.min}-${p.id}`}
                  type="button"
                  onClick={() => !s.pausa && abrirForm({ profissional_id: p.id, hora: s.label })}
                  style={{ gridRow: i + 2, gridColumn: colIdx + 2 }}
                  className={`border-b border-r last:border-r-0 ${s.pausa ? 'cursor-not-allowed bg-gray-50' : 'hover:bg-primary/5'}`}
                  disabled={s.pausa}
                  title={s.pausa ? 'Horário de pausa' : `Agendar às ${s.label} com ${p.nome}`}
                />
              ))
            )}

            {/* Agendamentos */}
            {colunas.map((p, colIdx) =>
              agendamentos
                .filter((a) => a.profissional_id === p.id)
                .map((a) => {
                  const { rowIndex, rowSpan } = posicao(a)
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setDetalhe(a)}
                      style={{ gridRow: `${rowIndex + 2} / span ${rowSpan}`, gridColumn: colIdx + 2 }}
                      className="relative z-10 m-0.5 min-h-full overflow-visible rounded-md border p-1.5 text-left text-xs"
                    >
                      <div className={`flex h-full w-full flex-col gap-0.5 rounded p-1.5 leading-tight ${statusColors[a.status] || 'bg-gray-100'}`}>
                        <div className="break-words font-medium">{a.paciente_nome}</div>
                        <div className="break-all text-[11px] opacity-80">{a.paciente_telefone}</div>
                        <div className="break-words text-[10px] font-medium opacity-80">{tipoConsultaLabel[a.tipo_consulta] || a.tipo_consulta}</div>
                      </div>
                    </button>
                  )
                })
            )}
          </div>
        </div>
      )}

      {detalhe && (
        <DetalheAgendamentoModal
          agendamento={detalhe}
          onFechar={() => setDetalhe(null)}
          onConcluir={() => concluir(detalhe.id)}
          onCancelar={() => cancelar(detalhe.id)}
          onAgendarProxima={() => agendarProxima(detalhe)}
        />
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 p-4 sm:items-center">
          <form onSubmit={criar} className="relative my-8 w-full max-w-md max-h-[85vh] overflow-y-auto rounded-lg bg-white p-6 shadow-lg sm:my-0">
            <button type="button" onClick={() => setShowForm(false)} aria-label="Fechar" className="absolute right-4 top-4 text-xl leading-none text-gray-400 hover:text-gray-600">×</button>
            <h2 className="mb-4 font-semibold text-secondary">Novo agendamento</h2>
            {erro && <div className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-600">{erro}</div>}

            <label className="mb-1 block text-sm text-gray-700">Data</label>
            <input required type="date" min={hoje()} value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} className="mb-3 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />

            <label className="mb-1 block text-sm text-gray-700">Nome do paciente</label>
            <div className="relative mb-3">
              <input
                required
                autoComplete="off"
                value={form.nome_paciente}
                onChange={(e) => { setForm({ ...form, nome_paciente: e.target.value }); setMostrarSugestoes(true) }}
                onFocus={() => setMostrarSugestoes(true)}
                onBlur={() => setTimeout(() => setMostrarSugestoes(false), 150)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
              {mostrarSugestoes && sugestoesPacientes.length > 0 && (
                <ul className="absolute z-10 mt-1 max-h-40 w-full overflow-y-auto rounded-md border border-gray-200 bg-white text-sm shadow-lg">
                  {sugestoesPacientes.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onMouseDown={() => selecionarPacienteSugerido(p)}
                        className="block w-full px-3 py-2 text-left hover:bg-gray-50"
                      >
                        <div className="font-medium text-secondary">{p.nome}</div>
                        <div className="text-xs text-gray-400">{p.telefone}</div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <label className="mb-1 block text-sm text-gray-700">Telefone (WhatsApp)</label>
            <input required value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} className="mb-3 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" placeholder="87999999999" />

            <label className="mb-1 block text-sm text-gray-700">Profissional</label>
            <select required value={form.profissional_id} onChange={(e) => selecionarProfissional(e.target.value)} className="mb-3 w-full rounded-md border border-gray-300 px-3 py-2 text-sm">
              <option value="">Selecione</option>
              {profissionais.map((p) => <option key={p.id} value={p.id}>{p.nome} — {p.especialidade}</option>)}
            </select>

            <label className="mb-1 block text-sm text-gray-700">Serviço</label>
            <select value={form.servico_id} onChange={(e) => setForm({ ...form, servico_id: e.target.value })} className="mb-3 w-full rounded-md border border-gray-300 px-3 py-2 text-sm">
              <option value="">Selecione (opcional)</option>
              {servicosParaExibir.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
            </select>
            {form.profissional_id && servicosParaExibir.length === 0 && (
              <p className="-mt-2 mb-3 text-xs text-gray-400">Nenhum serviço vinculado a este profissional ainda.</p>
            )}

            <label className="mb-1 block text-sm text-gray-700">Horário (HH:mm)</label>
            <input required type="time" value={form.hora} onChange={(e) => setForm({ ...form, hora: e.target.value })} className="mb-3 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />

            <label className="mb-1 block text-sm text-gray-700">Tipo de consulta</label>
            <select value={form.tipo_consulta} onChange={(e) => setForm({ ...form, tipo_consulta: e.target.value })} className="mb-3 w-full rounded-md border border-gray-300 px-3 py-2 text-sm">
              <option value="primeira_vez">Primeira vez</option>
              <option value="retorno">Retorno</option>
            </select>

            <label className="mb-1 block text-sm text-gray-700">Motivo (opcional)</label>
            <textarea value={form.motivo} onChange={(e) => setForm({ ...form, motivo: e.target.value })} className="mb-4 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" rows={2} />

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="rounded-md border border-gray-300 px-4 py-1.5 text-sm">Cancelar</button>
              <button type="submit" className="rounded-md bg-primary px-4 py-1.5 text-sm text-white hover:opacity-90">Agendar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

function DetalheAgendamentoModal({ agendamento: a, onFechar, onConcluir, onCancelar, onAgendarProxima }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 p-4 sm:items-center">
      <div className="relative my-8 w-full max-w-sm max-h-[85vh] overflow-y-auto rounded-lg bg-white p-6 shadow-lg sm:my-0">
        <button type="button" onClick={onFechar} aria-label="Fechar" className="absolute right-4 top-4 text-xl leading-none text-gray-400 hover:text-gray-600">×</button>

        <span className={`inline-block rounded-full border px-2 py-0.5 text-xs capitalize ${statusColors[a.status] || 'bg-gray-100 text-gray-600'}`}>
          {a.status}
        </span>

        <h2 className="mt-2 text-lg font-semibold text-secondary">{a.paciente_nome}</h2>

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-gray-500">Telefone</dt>
            <dd className="flex items-center gap-1.5 font-medium text-secondary">
              {a.paciente_telefone}
              {a.paciente_telefone && (
                <a
                  href={linkWhatsapp(a.paciente_telefone, { nome: a.paciente_nome, data: a.data, hora: a.hora?.slice(0, 5) })}
                  target="_blank"
                  rel="noreferrer"
                  title="Enviar lembrete no WhatsApp"
                  className="text-green-600 hover:opacity-70"
                >
                  <WhatsappIcon className="h-4 w-4" />
                </a>
              )}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-gray-500">Profissional</dt>
            <dd className="font-medium text-secondary">{a.profissional_nome || '—'}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-gray-500">Serviço</dt>
            <dd className="font-medium text-secondary">{a.servico_nome || 'Consulta'}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-gray-500">Data</dt>
            <dd className="font-medium text-secondary">{a.data?.split('-').reverse().join('/')}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-gray-500">Horário</dt>
            <dd className="font-medium text-secondary">{a.hora?.slice(0, 5)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-gray-500">Tipo</dt>
            <dd className="font-medium text-secondary">{tipoConsultaLabel[a.tipo_consulta] || a.tipo_consulta}</dd>
          </div>
          {a.motivo && (
            <div>
              <dt className="text-gray-500">Motivo</dt>
              <dd className="mt-1 rounded-md bg-gray-50 p-2 text-secondary">{a.motivo}</dd>
            </div>
          )}
        </dl>

        <div className="mt-6 flex flex-wrap gap-2">
          {a.status === 'confirmado' && (
            <>
              <button onClick={onConcluir} className="flex-1 rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:opacity-90">
                Concluir
              </button>
              <button onClick={onCancelar} className="flex-1 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:opacity-90">
                Cancelar
              </button>
            </>
          )}
          {a.status === 'concluido' && (
            <button onClick={onAgendarProxima} className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90">
              Agendar próxima consulta
            </button>
          )}
          <button onClick={onFechar} className="rounded-md border border-gray-300 px-4 py-2 text-sm">Fechar</button>
        </div>
      </div>
    </div>
  )
}
