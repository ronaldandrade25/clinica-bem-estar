import { useEffect, useMemo, useState } from 'react'
import { api } from '../../api/index.js'
import { linkWhatsapp } from '../../utils/whatsapp.js'
import WhatsappIcon from '../../components/WhatsappIcon.jsx'
import { useAuth } from '../../contexts/AuthContext.jsx'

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
}

const tipoConsultaLabel = {
  primeira_vez: '1ª vez',
  retorno: 'Retorno',
}

const ROW_H = 78 // mesma altura de linha usada na agenda do admin

export default function Agenda() {
  const { profissional } = useAuth()
  const [data, setData] = useState(hoje())
  const [agendamentos, setAgendamentos] = useState([])
  const [horariosCfg, setHorariosCfg] = useState({ inicio: '08:00', fim: '18:00', interval_min: 30, break_start: null, break_end: null })
  const [reagendando, setReagendando] = useState(null)

  useEffect(() => {
    api.get('/portal/horarios-clinica').then((r) => r.data && setHorariosCfg(r.data)).catch(() => {})
  }, [])

  useEffect(() => { carregar() }, [data])

  function carregar() {
    api.get('/portal/agendamentos', { params: { data } }).then((r) => setAgendamentos(r.data))
  }

  const inicioBase = profissional?.horario_inicio?.slice(0, 5) || horariosCfg.inicio || '08:00'
  const fimBase = profissional?.horario_fim?.slice(0, 5) || horariosCfg.fim || '18:00'

  const slots = useMemo(() => {
    const step = horariosCfg.interval_min || 30
    const start = toMinutes(inicioBase)
    const end = toMinutes(fimBase)
    const bStart = horariosCfg.break_start ? toMinutes(horariosCfg.break_start) : null
    const bEnd = horariosCfg.break_end ? toMinutes(horariosCfg.break_end) : null
    const out = []
    for (let t = start; t < end; t += step) {
      out.push({ min: t, label: toHHMM(t), pausa: bStart !== null && bEnd !== null && t >= bStart && t < bEnd })
    }
    return out
  }, [horariosCfg, inicioBase, fimBase])

  const gridStart = slots[0]?.min ?? 0
  const step = horariosCfg.interval_min || 30

  function posicao(a) {
    const horaMin = toMinutes(a.hora?.slice(0, 5))
    const rowIndex = Math.max(0, Math.round((horaMin - gridStart) / step))
    const rowSpan = Math.max(1, Math.round((a.servico_tempo_min || step) / step))
    return { rowIndex, rowSpan }
  }

  async function concluir(id) {
    await api.put(`/portal/agendamentos/${id}/concluir`)
    carregar()
  }

  async function cancelar(id) {
    if (!confirm('Cancelar este agendamento?')) return
    await api.put(`/portal/agendamentos/${id}/cancelar`)
    carregar()
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-semibold text-secondary">Minha agenda</h1>
        <input type="date" value={data} onChange={(e) => setData(e.target.value)} className="rounded-md border border-gray-300 px-3 py-1.5 text-sm" />
      </div>

      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <div
          className="grid"
          style={{
            gridTemplateColumns: '72px minmax(220px, 1fr)',
            gridTemplateRows: `40px repeat(${slots.length}, ${ROW_H}px)`,
          }}
        >
          {/* Cabeçalho */}
          <div className="sticky top-0 z-20 border-b border-r bg-white" />
          <div className="sticky top-0 z-20 flex items-center justify-center border-b bg-white px-2 py-2 text-center text-sm font-medium text-secondary">
            {profissional?.nome}
          </div>

          {/* Linhas de horário + células vazias */}
          {slots.map((s, i) => (
            <div key={`row-${s.min}`} style={{ gridRow: i + 2, gridColumn: 1 }} className={`sticky left-0 z-10 border-r border-b bg-white px-2 py-1 text-right text-xs text-gray-400 ${s.pausa ? 'bg-gray-50' : ''}`}>
              {s.label}
            </div>
          ))}
          {slots.map((s, i) => (
            <div
              key={`cell-${s.min}`}
              style={{ gridRow: i + 2, gridColumn: 2 }}
              className={`border-b ${s.pausa ? 'bg-gray-50' : ''}`}
            />
          ))}

          {/* Agendamentos */}
          {agendamentos.map((a) => {
            const { rowIndex, rowSpan } = posicao(a)
            return (
              <div
                key={a.id}
                style={{ gridRow: `${rowIndex + 2} / span ${rowSpan}`, gridColumn: 2 }}
                className="group relative z-10 m-0.5 min-h-full overflow-visible rounded-md border p-1.5 text-xs"
              >
                <div className={`flex h-full w-full flex-col gap-0.5 rounded p-1.5 leading-tight ${statusColors[a.status] || 'bg-gray-100'}`}>
                  <div className="break-words font-medium">{a.paciente_nome}</div>
                  <div className="flex flex-wrap items-center gap-1 text-[11px] opacity-80">
                    <span className="break-all">{a.paciente_telefone}</span>
                    {a.paciente_telefone && (
                      <a
                        href={linkWhatsapp(a.paciente_telefone, { nome: a.paciente_nome, data, hora: a.hora?.slice(0, 5) })}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title="Enviar lembrete no WhatsApp"
                        className="shrink-0 text-green-600 hover:opacity-70"
                      >
                        <WhatsappIcon className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <div className="break-words text-[10px] opacity-80">{a.servico_nome || 'Consulta'}</div>
                  <div className="break-words text-[10px] font-medium opacity-80">{tipoConsultaLabel[a.tipo_consulta] || a.tipo_consulta}</div>
                </div>
                {a.status === 'confirmado' && (
                  <div className="absolute right-1 top-1 flex gap-1">
                    <button
                      onClick={() => setReagendando(a)}
                      title="Reagendar"
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary text-[10px] text-white shadow hover:opacity-90"
                    >
                      ↻
                    </button>
                    <button
                      onClick={() => concluir(a.id)}
                      title="Concluir"
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-green-600 text-[10px] text-white shadow hover:opacity-90"
                    >
                      ✓
                    </button>
                    <button
                      onClick={() => cancelar(a.id)}
                      title="Cancelar"
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] text-white shadow hover:opacity-90"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {reagendando && (
        <ReagendarModal
          agendamento={reagendando}
          onFechar={() => setReagendando(null)}
          onReagendado={() => { setReagendando(null); carregar() }}
        />
      )}
    </div>
  )
}

function ReagendarModal({ agendamento, onFechar, onReagendado }) {
  const [novaData, setNovaData] = useState(agendamento.data)
  const [novaHora, setNovaHora] = useState(agendamento.hora?.slice(0, 5) || '')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      await api.put(`/portal/agendamentos/${agendamento.id}/reagendar`, { data: novaData, hora: novaHora })
      onReagendado()
    } catch (err) {
      setErro(err.response?.data?.error || 'Erro ao reagendar.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 p-4 sm:items-center">
      <form onSubmit={salvar} className="relative my-8 w-full max-w-sm max-h-[85vh] overflow-y-auto space-y-3 rounded-lg bg-white p-6 text-sm shadow-lg sm:my-0">
        <button type="button" onClick={onFechar} aria-label="Fechar" className="absolute right-4 top-4 text-xl leading-none text-gray-400 hover:text-gray-600">×</button>
        <h2 className="font-medium text-secondary">Reagendar consulta</h2>
        <p className="text-gray-500">{agendamento.paciente_nome}</p>

        {erro && <div className="rounded bg-red-50 px-3 py-2 text-red-600">{erro}</div>}

        <div>
          <label className="mb-1 block text-gray-600">Nova data</label>
          <input required type="date" min={hoje()} value={novaData} onChange={(e) => setNovaData(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
        </div>
        <div>
          <label className="mb-1 block text-gray-600">Novo horário</label>
          <input required type="time" value={novaHora} onChange={(e) => setNovaHora(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onFechar} className="rounded-md border border-gray-300 px-4 py-1.5">Cancelar</button>
          <button type="submit" disabled={enviando} className="rounded-md bg-primary px-4 py-1.5 text-white hover:opacity-90 disabled:opacity-50">
            {enviando ? 'Salvando...' : 'Reagendar'}
          </button>
        </div>
      </form>
    </div>
  )
}
