import { useEffect, useState } from 'react'
import { api } from '../../api/index.js'

const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export default function Configuracoes() {
  const [horarios, setHorarios] = useState(null)
  const [semana, setSemana] = useState(null)
  const [clinica, setClinica] = useState(null)
  const [excecoes, setExcecoes] = useState([])
  const [novaExcecao, setNovaExcecao] = useState({ data: '', motivo: '', fechado: true })
  const [msg, setMsg] = useState('')

  useEffect(() => { carregar() }, [])

  function carregar() {
    api.get('/config/horarios').then((r) => setHorarios(r.data))
    api.get('/config/semana').then((r) => setSemana(r.data))
    api.get('/config/clinica').then((r) => setClinica(r.data))
    api.get('/config/excecoes').then((r) => setExcecoes(r.data))
  }

  function toggleDia(dia) {
    const weekdays = semana.weekdays.includes(dia)
      ? semana.weekdays.filter((d) => d !== dia)
      : [...semana.weekdays, dia].sort()
    setSemana({ ...semana, weekdays })
  }

  async function salvarHorarios(e) {
    e.preventDefault()
    await api.put('/config/horarios', horarios)
    await api.put('/config/semana', { weekdays: semana.weekdays })
    setMsg('Horários salvos.')
    setTimeout(() => setMsg(''), 2500)
  }

  async function salvarClinica(e) {
    e.preventDefault()
    await api.put('/config/clinica', clinica)
    setMsg('Dados da clínica salvos.')
    setTimeout(() => setMsg(''), 2500)
  }

  async function adicionarExcecao(e) {
    e.preventDefault()
    if (!novaExcecao.data) return
    await api.post('/config/excecoes', novaExcecao)
    setNovaExcecao({ data: '', motivo: '', fechado: true })
    api.get('/config/excecoes').then((r) => setExcecoes(r.data))
  }

  async function removerExcecao(id) {
    await api.delete(`/config/excecoes/${id}`)
    api.get('/config/excecoes').then((r) => setExcecoes(r.data))
  }

  if (!horarios || !semana || !clinica) return <div className="text-gray-500">Carregando...</div>

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-secondary">Configurações</h1>
      {msg && <div className="rounded bg-green-50 px-3 py-2 text-sm text-green-700">{msg}</div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={salvarHorarios} className="space-y-3 rounded-lg bg-white p-5 text-sm shadow-sm">
          <h2 className="font-medium text-secondary">Horário de funcionamento</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-gray-700">Início</label>
              <input type="time" value={horarios.inicio} onChange={(e) => setHorarios({ ...horarios, inicio: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-gray-700">Fim</label>
              <input type="time" value={horarios.fim} onChange={(e) => setHorarios({ ...horarios, fim: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-gray-700">Intervalo entre horários (min)</label>
              <input type="number" min={5} value={horarios.interval_min} onChange={(e) => setHorarios({ ...horarios, interval_min: Number(e.target.value) })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-gray-700">Início do almoço</label>
              <input type="time" value={horarios.break_start || ''} onChange={(e) => setHorarios({ ...horarios, break_start: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-gray-700">Fim do almoço</label>
              <input type="time" value={horarios.break_end || ''} onChange={(e) => setHorarios({ ...horarios, break_end: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
          </div>

          <label className="mb-1 block text-gray-700">Dias de funcionamento</label>
          <div className="flex gap-2">
            {diasSemana.map((label, i) => (
              <button
                type="button"
                key={i}
                onClick={() => toggleDia(i)}
                className={`h-9 w-9 rounded-full text-xs ${semana.weekdays.includes(i) ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'}`}
              >
                {label}
              </button>
            ))}
          </div>

          <button type="submit" className="rounded-md bg-primary px-4 py-1.5 text-white hover:opacity-90">Salvar horários</button>
        </form>

        <form onSubmit={salvarClinica} className="space-y-3 rounded-lg bg-white p-5 text-sm shadow-sm">
          <h2 className="font-medium text-secondary">Dados da clínica (site público)</h2>
          <input placeholder="Nome" value={clinica.nome || ''} onChange={(e) => setClinica({ ...clinica, nome: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
          <input placeholder="Endereço" value={clinica.endereco || ''} onChange={(e) => setClinica({ ...clinica, endereco: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
          <input placeholder="Telefone" value={clinica.telefone || ''} onChange={(e) => setClinica({ ...clinica, telefone: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
          <input placeholder="WhatsApp" value={clinica.whatsapp || ''} onChange={(e) => setClinica({ ...clinica, whatsapp: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
          <input placeholder="Instagram" value={clinica.instagram || ''} onChange={(e) => setClinica({ ...clinica, instagram: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
          <button type="submit" className="rounded-md bg-primary px-4 py-1.5 text-white hover:opacity-90">Salvar dados da clínica</button>
        </form>
      </div>

      <div className="rounded-lg bg-white p-5 shadow-sm">
        <h2 className="mb-3 font-medium text-secondary">Feriados / dias fechados</h2>
        <form onSubmit={adicionarExcecao} className="mb-4 flex flex-wrap items-end gap-2 text-sm">
          <div>
            <label className="mb-1 block text-gray-700">Data</label>
            <input type="date" required value={novaExcecao.data} onChange={(e) => setNovaExcecao({ ...novaExcecao, data: e.target.value })} className="rounded-md border border-gray-300 px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block text-gray-700">Motivo</label>
            <input value={novaExcecao.motivo} onChange={(e) => setNovaExcecao({ ...novaExcecao, motivo: e.target.value })} className="rounded-md border border-gray-300 px-3 py-2" />
          </div>
          <button type="submit" className="rounded-md bg-primary px-4 py-2 text-white hover:opacity-90">Adicionar</button>
        </form>
        <ul className="space-y-1 text-sm">
          {excecoes.map((ex) => (
            <li key={ex.id} className="flex justify-between border-b py-1 last:border-0">
              <span>{ex.data} — {ex.motivo || 'Fechado'}</span>
              <button onClick={() => removerExcecao(ex.id)} className="text-red-600 hover:underline">Remover</button>
            </li>
          ))}
          {excecoes.length === 0 && <li className="text-gray-400">Nenhum feriado cadastrado.</li>}
        </ul>
      </div>
    </div>
  )
}
