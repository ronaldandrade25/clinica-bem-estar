import { useEffect, useState } from 'react'
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts'
import { api } from '../../api/index.js'

function primeiroDiaMes() {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10)
}
function hoje() {
  return new Date().toISOString().slice(0, 10)
}
function formatarDataCurta(ymd) {
  const [, mes, dia] = ymd.split('-')
  return `${dia}/${mes}`
}
export function moeda(v) {
  return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function Financeiro() {
  const [dataInicio, setDataInicio] = useState(primeiroDiaMes())
  const [dataFim, setDataFim] = useState(hoje())

  const [resumo, setResumo] = useState(null)
  const [series, setSeries] = useState([])
  const [porProfissional, setPorProfissional] = useState([])
  const [porServico, setPorServico] = useState([])
  const [despesasPorCategoria, setDespesasPorCategoria] = useState([])

  const params = { data_inicio: dataInicio, data_fim: dataFim }

  useEffect(() => { carregar() }, [dataInicio, dataFim])

  function carregar() {
    api.get('/financeiro/resumo', { params }).then((r) => setResumo(r.data))
    api.get('/financeiro/series', { params }).then((r) => setSeries(r.data.map((d) => ({ ...d, label: formatarDataCurta(d.data) }))))
    api.get('/financeiro/por-profissional', { params }).then((r) => setPorProfissional(r.data))
    api.get('/financeiro/por-servico', { params }).then((r) => setPorServico(r.data))
    api.get('/financeiro/despesas-por-categoria', { params }).then((r) => setDespesasPorCategoria(r.data))
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-semibold text-secondary">Financeiro</h1>
        <input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} className="rounded-md border border-gray-300 px-3 py-1.5 text-sm" />
        <span className="text-gray-400">até</span>
        <input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} className="rounded-md border border-gray-300 px-3 py-1.5 text-sm" />
      </div>

      {resumo && (
        <div>
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Card titulo="Recebido" valor={resumo.total_recebido} cor="text-green-600" />
            <Card titulo="Pago" valor={resumo.total_despesas} cor="text-red-600" />
            <Card titulo="Saldo" valor={resumo.saldo} cor="text-secondary" />
            <Card titulo="Contas a Receber" valor={resumo.contas_a_receber} cor="text-amber-600" />
            <Card titulo="Contas a Pagar" valor={resumo.contas_a_pagar} cor="text-amber-600" />
          </div>

          <div className="mb-6 rounded-lg bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-medium text-secondary">Receita x Despesas no período</h2>
            {series.length === 0 ? (
              <p className="text-sm text-gray-400">Sem dados pagos no período selecionado.</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                  <XAxis dataKey="label" fontSize={12} />
                  <YAxis fontSize={12} tickFormatter={(v) => `R$${v}`} />
                  <Tooltip formatter={(v) => moeda(v)} />
                  <Legend />
                  <Line type="monotone" dataKey="receita" name="Receita" stroke="#2F8F7A" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="despesa" name="Despesa" stroke="#dc2626" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GraficoBarra titulo="Receita por profissional" dados={porProfissional} chaveX="profissional" chaveY="total" cor="#2F8F7A" />
            <GraficoBarra titulo="Receita por serviço" dados={porServico} chaveX="servico" chaveY="total" cor="#0F2A24" />
          </div>

          <div className="mt-6">
            <GraficoBarra titulo="Despesas pagas por categoria" dados={despesasPorCategoria} chaveX="categoria" chaveY="total" cor="#dc2626" />
          </div>
        </div>
      )}
    </div>
  )
}

function GraficoBarra({ titulo, dados, chaveX, chaveY, cor }) {
  return (
    <div className="rounded-lg bg-white p-5 shadow-sm">
      <h2 className="mb-4 font-medium text-secondary">{titulo}</h2>
      {dados.length === 0 ? (
        <p className="text-sm text-gray-400">Sem dados no período selecionado.</p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={dados} layout="vertical" margin={{ left: 24 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
            <XAxis type="number" fontSize={12} tickFormatter={(v) => `R$${v}`} />
            <YAxis type="category" dataKey={chaveX} width={110} fontSize={12} />
            <Tooltip formatter={(v) => moeda(v)} />
            <Bar dataKey={chaveY} fill={cor} radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

function Card({ titulo, valor, cor }) {
  return (
    <div className="rounded-lg bg-white p-5 shadow-sm">
      <div className="text-sm text-gray-500">{titulo}</div>
      <div className={`mt-1 text-xl font-semibold ${cor}`}>{moeda(valor)}</div>
    </div>
  )
}
