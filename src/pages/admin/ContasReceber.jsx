import { useEffect, useState } from 'react'
import { api } from '../../api/index.js'
import { moeda } from './Financeiro.jsx'

function hoje() {
  return new Date().toISOString().slice(0, 10)
}

const statusPagamentoColors = {
  pago: 'bg-green-100 text-green-700',
  pendente: 'bg-amber-100 text-amber-700',
  estornado: 'bg-red-100 text-red-700',
}

const vazio = { paciente_nome: '', profissional_nome: '', servico_nome: '', forma_pagamento: '', valor: 0 }

export default function ContasReceber() {
  const [pagamentos, setPagamentos] = useState([])
  const [form, setForm] = useState(vazio)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => { carregar() }, [])

  function carregar() {
    api.get('/financeiro/pagamentos').then((r) => setPagamentos(r.data))
  }

  function novo() {
    setForm(vazio)
    setShowForm(true)
  }

  function fechar() {
    setShowForm(false)
    setForm(vazio)
  }

  async function salvar(e) {
    e.preventDefault()
    await api.post('/financeiro/pagamentos', { ...form, status: 'pendente' })
    fechar()
    carregar()
  }

  async function marcarComoRecebido(p) {
    await api.put(`/financeiro/pagamentos/${p.id}`, { status: 'pago', data_pagamento: hoje() })
    carregar()
  }

  async function estornar(p) {
    if (!confirm('Marcar este recebimento como estornado?')) return
    await api.put(`/financeiro/pagamentos/${p.id}`, { status: 'estornado' })
    carregar()
  }

  async function excluir(id) {
    if (!confirm('Excluir esta conta a receber?')) return
    await api.delete(`/financeiro/pagamentos/${id}`)
    carregar()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-secondary">Contas a Receber</h1>
        <button onClick={novo} className="rounded-md bg-primary px-4 py-1.5 text-sm text-white hover:opacity-90">
          + Nova conta a receber
        </button>
      </div>

      {/* Tabela — telas médias pra cima */}
      <div className="hidden rounded-lg bg-white shadow-sm md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="py-2 pl-4">Paciente</th>
              <th>Profissional</th>
              <th>Serviço</th>
              <th>Valor</th>
              <th>Data</th>
              <th>Status</th>
              <th className="pr-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {pagamentos.map((p) => (
              <tr key={p.id} className="border-b last:border-0">
                <td className="py-2 pl-4">{p.paciente_nome || '—'}</td>
                <td>{p.profissional_nome || '—'}</td>
                <td>{p.servico_nome || '—'}</td>
                <td>{moeda(p.valor)}</td>
                <td>{p.data_pagamento ? p.data_pagamento.split('-').reverse().join('/') : <span className="text-gray-400">—</span>}</td>
                <td><span className={`rounded-full px-2 py-0.5 text-xs ${statusPagamentoColors[p.status] || ''}`}>{p.status}</span></td>
                <td className="pr-4 text-right">
                  {p.status === 'pendente' && (
                    <>
                      <button onClick={() => marcarComoRecebido(p)} className="mr-2 text-green-600 hover:underline">Recebido</button>
                      <button onClick={() => estornar(p)} className="mr-2 text-red-600 hover:underline">Estornar</button>
                    </>
                  )}
                  <button onClick={() => excluir(p.id)} className="text-gray-400 hover:underline">Excluir</button>
                </td>
              </tr>
            ))}
            {pagamentos.length === 0 && <tr><td colSpan={7} className="py-6 text-center text-gray-400">Nenhuma conta a receber registrada.</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Cards — celular e tablet estreito */}
      <div className="space-y-3 md:hidden">
        {pagamentos.map((p) => (
          <div key={p.id} className="rounded-lg bg-white p-4 text-sm shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="font-medium text-secondary">{p.paciente_nome || '—'}</div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${statusPagamentoColors[p.status] || ''}`}>{p.status}</span>
            </div>
            <div className="mt-1 text-gray-500">{p.profissional_nome || '—'} {p.servico_nome ? `· ${p.servico_nome}` : ''}</div>
            <div className="mt-1 flex items-center justify-between text-gray-500">
              <span>{moeda(p.valor)}</span>
              <span>{p.data_pagamento ? p.data_pagamento.split('-').reverse().join('/') : '—'}</span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-gray-100 pt-3">
              {p.status === 'pendente' && (
                <>
                  <button onClick={() => marcarComoRecebido(p)} className="text-green-600 hover:underline">Recebido</button>
                  <button onClick={() => estornar(p)} className="text-red-600 hover:underline">Estornar</button>
                </>
              )}
              <button onClick={() => excluir(p.id)} className="text-gray-400 hover:underline">Excluir</button>
            </div>
          </div>
        ))}
        {pagamentos.length === 0 && (
          <div className="rounded-lg bg-white p-6 text-center text-gray-400 shadow-sm">Nenhuma conta a receber registrada.</div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 p-4 sm:items-center">
          <form onSubmit={salvar} className="relative my-8 w-full max-w-md max-h-[85vh] overflow-y-auto space-y-3 rounded-lg bg-white p-6 text-sm shadow-lg sm:my-0">
            <button type="button" onClick={fechar} aria-label="Fechar" className="absolute right-4 top-4 text-xl leading-none text-gray-400 hover:text-gray-600">×</button>
            <h2 className="font-medium text-secondary">Nova conta a receber</h2>
            <input placeholder="Paciente" required value={form.paciente_nome} onChange={(e) => setForm({ ...form, paciente_nome: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <input placeholder="Profissional (opcional)" value={form.profissional_nome} onChange={(e) => setForm({ ...form, profissional_nome: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <input placeholder="Serviço / descrição" value={form.servico_nome} onChange={(e) => setForm({ ...form, servico_nome: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <input placeholder="Forma de pagamento (opcional)" value={form.forma_pagamento} onChange={(e) => setForm({ ...form, forma_pagamento: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <input type="number" min={0} step="0.01" placeholder="Valor (R$)" required value={form.valor} onChange={(e) => setForm({ ...form, valor: Number(e.target.value) })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={fechar} className="rounded-md border border-gray-300 px-4 py-1.5">Cancelar</button>
              <button type="submit" className="rounded-md bg-primary px-4 py-1.5 text-white hover:opacity-90">Adicionar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
