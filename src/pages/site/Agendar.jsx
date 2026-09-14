import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { publicApi } from '../../api/index.js'

function hoje() {
  return new Date().toISOString().slice(0, 10)
}

function formatarData(ymd) {
  if (!ymd) return ''
  const [ano, mes, dia] = ymd.split('-')
  const d = new Date(Number(ano), Number(mes) - 1, Number(dia))
  const texto = d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export default function Agendar() {
  const [config, setConfig] = useState(null)
  const [servicos, setServicos] = useState([])
  const [profissionais, setProfissionais] = useState([])
  const [servicoId, setServicoId] = useState('')
  const [profissionalId, setProfissionalId] = useState('')
  const [data, setData] = useState(hoje())
  const [horarios, setHorarios] = useState([])
  const [hora, setHora] = useState('')
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [tipoConsulta, setTipoConsulta] = useState('primeira_vez')
  const [motivo, setMotivo] = useState('')
  const [carregandoHorarios, setCarregandoHorarios] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState(false)

  const [carregandoProfissionais, setCarregandoProfissionais] = useState(false)

  useEffect(() => {
    publicApi.get('/config').then((r) => setConfig(r.data)).catch(() => {})
    publicApi.get('/servicos').then((r) => setServicos(r.data))
  }, [])

  // Ao escolher o serviço, só mostramos os profissionais cadastrados no
  // admin para aquele serviço (relação servico_profissionais).
  useEffect(() => {
    setProfissionalId('')
    setHora('')
    if (!servicoId) {
      setProfissionais([])
      return
    }
    setCarregandoProfissionais(true)
    publicApi.get(`/servicos/${servicoId}/profissionais`)
      .then((r) => setProfissionais(r.data))
      .catch(() => setProfissionais([]))
      .finally(() => setCarregandoProfissionais(false))
  }, [servicoId])

  useEffect(() => {
    setHora('')
    if (!profissionalId) {
      setHorarios([])
      return
    }
    setCarregandoHorarios(true)
    publicApi.get('/horarios-disponiveis', { params: { data, profissional_id: profissionalId, servico_id: servicoId || undefined } })
      .then((r) => setHorarios(r.data.horarios))
      .catch(() => setHorarios([]))
      .finally(() => setCarregandoHorarios(false))
  }, [data, profissionalId, servicoId])

  async function confirmar(e) {
    e.preventDefault()
    setErro('')
    try {
      await publicApi.post('/agendamentos', {
        nome, telefone, data, hora,
        servico_id: servicoId || null,
        profissional_id: profissionalId || null,
        tipo_consulta: tipoConsulta,
        motivo,
      })
      setSucesso(true)
    } catch (err) {
      setErro(err.response?.data?.error || 'Não foi possível agendar. Tente novamente.')
    }
  }

  if (sucesso) {
    const servico = servicos.find((s) => s.id === servicoId)
    const profissional = profissionais.find((p) => p.id === profissionalId)
    const primeiroNome = nome.trim().split(' ')[0]

    return (
      <div className="flex min-h-[80vh] items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">
          <div className="bg-secondary px-6 py-8 text-center text-white sm:px-10">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-2xl">
              ✓
            </div>
            <p className="text-xs uppercase tracking-wide text-gray-300">{config?.nome || 'Clínica Bem Estar'}</p>
            <h1 className="mt-1 text-xl font-semibold sm:text-2xl">Agendamento confirmado!</h1>
          </div>

          <div className="px-6 py-6 sm:px-10 sm:py-8">
            <p className="mb-6 text-center text-gray-600">
              Prontinho, <span className="font-medium text-secondary">{primeiroNome}</span>! Sua consulta foi
              agendada com sucesso. Confira os detalhes abaixo:
            </p>

            <dl className="space-y-3 rounded-xl border border-gray-100 bg-gray-50 p-4 text-sm sm:p-5">
              {servico && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-gray-500">Serviço</dt>
                  <dd className="text-right font-medium text-secondary">{servico.nome}</dd>
                </div>
              )}
              {profissional && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-gray-500">Profissional</dt>
                  <dd className="text-right font-medium text-secondary">
                    {profissional.nome}
                    {profissional.especialidade && (
                      <span className="block text-xs font-normal text-gray-400">{profissional.especialidade}</span>
                    )}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-3">
                <dt className="text-gray-500">Data</dt>
                <dd className="text-right font-medium text-secondary">{formatarData(data)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-gray-500">Horário</dt>
                <dd className="text-right font-medium text-secondary">{hora}</dd>
              </div>
            </dl>

            <p className="mt-6 text-center text-sm text-gray-500">
              Você receberá uma confirmação no WhatsApp <span className="font-medium text-gray-700">{telefone}</span>.
            </p>

            <Link
              to="/"
              className="mt-8 block w-full rounded-md bg-primary py-2.5 text-center font-medium text-white hover:opacity-90"
            >
              Voltar para o início
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg px-6 py-12">
      <Link to="/" className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary">
        ← Voltar para o site
      </Link>
      <h1 className="mb-6 text-2xl font-semibold text-secondary">Agendar consulta</h1>

      <form onSubmit={confirmar} className="space-y-4">
        {erro && <div className="rounded bg-red-50 px-3 py-2 text-sm text-red-600">{erro}</div>}

        <div>
          <label className="mb-1 block text-sm text-gray-700">Serviço</label>
          <select required value={servicoId} onChange={(e) => setServicoId(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm">
            <option value="">Selecione o serviço</option>
            {servicos.map((s) => <option key={s.id} value={s.id}>{s.nome} — R$ {Number(s.valor).toFixed(2)}</option>)}
          </select>
        </div>

        {servicoId && (
          <div>
            <label className="mb-1 block text-sm text-gray-700">Profissional</label>
            {carregandoProfissionais ? (
              <p className="text-sm text-gray-400">Carregando profissionais...</p>
            ) : profissionais.length === 0 ? (
              <p className="text-sm text-gray-400">Nenhum profissional disponível para este serviço no momento.</p>
            ) : (
              <select required value={profissionalId} onChange={(e) => setProfissionalId(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm">
                <option value="">Selecione o profissional</option>
                {profissionais.map((p) => <option key={p.id} value={p.id}>{p.nome} — {p.especialidade}</option>)}
              </select>
            )}
          </div>
        )}

        {profissionalId && (
          <>
            <div>
              <label className="mb-1 block text-sm text-gray-700">Data</label>
              <input type="date" min={hoje()} required value={data} onChange={(e) => setData(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-700">Horário</label>
              {carregandoHorarios ? (
                <p className="text-sm text-gray-400">Consultando horários...</p>
              ) : horarios.length === 0 ? (
                <p className="text-sm text-gray-400">Nenhum horário disponível nesta data.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {horarios.map((h) => (
                    <button
                      type="button"
                      key={h}
                      onClick={() => setHora(h)}
                      className={`rounded-md border px-3 py-1.5 text-sm ${hora === h ? 'border-primary bg-primary text-white' : 'border-gray-300 hover:border-primary'}`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <div>
          <label className="mb-1 block text-sm text-gray-700">Você já é paciente da clínica?</label>
          <select value={tipoConsulta} onChange={(e) => setTipoConsulta(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm">
            <option value="primeira_vez">Não, é minha primeira vez</option>
            <option value="retorno">Sim, já sou paciente</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm text-gray-700">Seu nome</label>
          <input required value={nome} onChange={(e) => setNome(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
        </div>

        <div>
          <label className="mb-1 block text-sm text-gray-700">WhatsApp</label>
          <input required value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="87999999999" className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
        </div>

        <div>
          <label className="mb-1 block text-sm text-gray-700">Motivo da consulta (opcional)</label>
          <textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={2} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
        </div>

        <button type="submit" disabled={!hora} className="w-full rounded-md bg-primary py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-40">
          Confirmar agendamento
        </button>
      </form>
    </div>
  )
}
