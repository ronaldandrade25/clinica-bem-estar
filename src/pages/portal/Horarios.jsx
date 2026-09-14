import { useEffect, useState } from 'react'
import { api } from '../../api/index.js'

const DIAS_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

function hoje() {
  return new Date().toISOString().slice(0, 10)
}

export default function Horarios() {
  const [perfil, setPerfil] = useState(null)
  const [diasFolga, setDiasFolga] = useState([])
  const [duracaoPadrao, setDuracaoPadrao] = useState(30)
  const [horarioInicio, setHorarioInicio] = useState('')
  const [horarioFim, setHorarioFim] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState('')

  const [excecoes, setExcecoes] = useState([])
  const [novaExcecao, setNovaExcecao] = useState({ data: hoje(), fechado: true, inicio: '', fim: '' })

  useEffect(() => {
    carregarPerfil()
    carregarExcecoes()
  }, [])

  function carregarPerfil() {
    api.get('/portal/me').then((r) => {
      setPerfil(r.data)
      setDiasFolga(r.data.dias_folga || [])
      setDuracaoPadrao(r.data.duracao_padrao_min || 30)
      setHorarioInicio(r.data.horario_inicio?.slice(0, 5) || '')
      setHorarioFim(r.data.horario_fim?.slice(0, 5) || '')
    })
  }

  function carregarExcecoes() {
    api.get('/portal/excecoes').then((r) => setExcecoes(r.data))
  }

  function alternarDia(dia) {
    setDiasFolga((atual) => (atual.includes(dia) ? atual.filter((d) => d !== dia) : [...atual, dia]))
  }

  async function salvarHorarios(e) {
    e.preventDefault()
    setSalvando(true)
    setMensagem('')
    try {
      await api.put('/portal/me', {
        dias_folga: diasFolga,
        duracao_padrao_min: duracaoPadrao,
        horario_inicio: horarioInicio,
        horario_fim: horarioFim,
      })
      setMensagem('Preferências salvas com sucesso.')
    } finally {
      setSalvando(false)
    }
  }

  async function adicionarExcecao(e) {
    e.preventDefault()
    await api.post('/portal/excecoes', {
      data: novaExcecao.data,
      fechado: novaExcecao.fechado,
      inicio: novaExcecao.fechado ? null : novaExcecao.inicio || null,
      fim: novaExcecao.fechado ? null : novaExcecao.fim || null,
    })
    setNovaExcecao({ data: hoje(), fechado: true, inicio: '', fim: '' })
    carregarExcecoes()
  }

  async function excluirExcecao(id) {
    await api.delete(`/portal/excecoes/${id}`)
    carregarExcecoes()
  }

  if (!perfil) return <p className="text-gray-400">Carregando...</p>

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-secondary">Horários e folgas</h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={salvarHorarios} className="rounded-lg bg-white p-5 shadow-sm text-sm">
          <h2 className="mb-4 font-semibold text-secondary">Dias de folga fixos e duração da consulta</h2>

          {mensagem && <div className="mb-3 rounded bg-green-50 px-3 py-2 text-green-700">{mensagem}</div>}

          <label className="mb-2 block text-gray-600">Não atendo nestes dias da semana:</label>
          <div className="mb-4 flex flex-wrap gap-2">
            {DIAS_SEMANA.map((nome, i) => (
              <button
                type="button"
                key={i}
                onClick={() => alternarDia(i)}
                className={`rounded-md border px-3 py-1.5 ${diasFolga.includes(i) ? 'border-red-400 bg-red-50 text-red-600' : 'border-gray-300 hover:border-primary'}`}
              >
                {nome}
              </button>
            ))}
          </div>

          <label className="mb-1 block text-gray-600">Duração padrão da consulta (min)</label>
          <input
            type="number"
            min={5}
            value={duracaoPadrao}
            onChange={(e) => setDuracaoPadrao(Number(e.target.value))}
            className="mb-4 w-full rounded-md border border-gray-300 px-3 py-2"
          />

          <label className="mb-1 block text-gray-600">Meu horário de atendimento (opcional)</label>
          <p className="mb-2 text-xs text-gray-400">
            Deixe em branco pra usar o horário geral da clínica. Preencha só se você atende num horário diferente, todo dia.
          </p>
          <div className="mb-4 grid grid-cols-2 gap-2">
            <input
              type="time"
              value={horarioInicio}
              onChange={(e) => setHorarioInicio(e.target.value)}
              placeholder="Início"
              className="rounded-md border border-gray-300 px-3 py-2"
            />
            <input
              type="time"
              value={horarioFim}
              onChange={(e) => setHorarioFim(e.target.value)}
              placeholder="Fim"
              className="rounded-md border border-gray-300 px-3 py-2"
            />
          </div>

          <button type="submit" disabled={salvando} className="rounded-md bg-primary px-4 py-1.5 text-white hover:opacity-90 disabled:opacity-50">
            {salvando ? 'Salvando...' : 'Salvar'}
          </button>
        </form>

        <div className="rounded-lg bg-white p-5 shadow-sm text-sm">
          <h2 className="mb-4 font-semibold text-secondary">Folgas e exceções pontuais</h2>

          <form onSubmit={adicionarExcecao} className="mb-4 space-y-2 rounded-md bg-gray-50 p-3">
            <input type="date" required value={novaExcecao.data} onChange={(e) => setNovaExcecao({ ...novaExcecao, data: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={novaExcecao.fechado} onChange={(e) => setNovaExcecao({ ...novaExcecao, fechado: e.target.checked })} />
              Dia todo de folga
            </label>
            {!novaExcecao.fechado && (
              <div className="grid grid-cols-2 gap-2">
                <input type="time" placeholder="Início" value={novaExcecao.inicio} onChange={(e) => setNovaExcecao({ ...novaExcecao, inicio: e.target.value })} className="rounded-md border border-gray-300 px-3 py-2" />
                <input type="time" placeholder="Fim" value={novaExcecao.fim} onChange={(e) => setNovaExcecao({ ...novaExcecao, fim: e.target.value })} className="rounded-md border border-gray-300 px-3 py-2" />
              </div>
            )}
            <button type="submit" className="rounded-md bg-primary px-4 py-1.5 text-white hover:opacity-90">Adicionar</button>
          </form>

          <ul className="space-y-1">
            {excecoes.map((ex) => (
              <li key={ex.id} className="flex items-center justify-between border-b py-1.5 last:border-0">
                <span>
                  {ex.data?.split('-').reverse().join('/')} — {ex.fechado ? 'Dia todo' : `${ex.inicio?.slice(0, 5)} às ${ex.fim?.slice(0, 5)}`}
                </span>
                <button onClick={() => excluirExcecao(ex.id)} className="text-red-600 hover:underline">Remover</button>
              </li>
            ))}
            {excecoes.length === 0 && <li className="text-gray-400">Nenhuma exceção cadastrada.</li>}
          </ul>
        </div>
      </div>
    </div>
  )
}
