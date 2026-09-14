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

const vazio = { data: hoje(), descricao: '', categoria: '', forma_pagamento: '', valor: 0 }

export default function ContasPagar() {
  const [despesas, setDespesas] = useState([])
  const [form, setForm] = useState(vazio)
  const [editandoId, setEditandoId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => { carregar() }, [])

  function carregar() {
    api.get('/financeiro/despesas').then((r) => setDespesas(r.data))
  }

  function novo() {
    setEditandoId(null)
    setForm(vazio)
    setShowForm(true)
  }

  function editar(d) {
    setEditandoId(d.id)
    setForm({
      data: d.data || hoje(),
      descricao: d.descricao || '',
      categoria: d.categoria || '',
      forma_pagamento: d.forma_pagamento || '',
      valor: d.valor,
    })
    setShowForm(true)
  }

  function fechar() {
    setShowForm(false)
    setEditandoId(null)
    setForm(vazio)
  }

  async function salvar(e) {
    e.preventDefault()
    if (editandoId) await api.put(`/financeiro/despesas/${editandoId}`, form)
    else await api.post('/financeiro/despesas', form)
    fechar()
    carregar()
  }

  async function marcarComoPago(d) {
    await api.put(`/financeiro/despesas/${d.id}`, { status: 'pago', data_pagamento: hoje() })
    carregar()
  }

  async function excluir(id) {
    if (!confirm('Excluir esta conta a pagar?')) return
    await api.delete(`/financeiro/despesas/${id}`)
    carregar()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-secondary">Contas a Pagar</h1>
        <button onClick={novo} className="rounded-md bg-primary px-4 py-1.5 text-sm text-white hover:opacity-90">
          + Nova conta a pagar
        </button>
      </div>

      {/* Tabela — telas médias pra cima */}
      <div className="hidden rounded-lg bg-white shadow-sm md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="py-2 pl-4">Vencimento</th>
              <th>Descrição</th>
              <th>Categoria</th>
              <th>Valor</th>
              <th>Status</th>
              <th className="pr-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {despesas.map((d) => (
              <tr key={d.id} className="border-b last:border-0">
                <td className="py-2 pl-4">
                  {d.data ? d.data.split('-').reverse().join('/') : <span className="text-gray-400">Sem data</span>}
                </td>
                <td>{d.descricao}</td>
                <td>{d.categoria || '—'}</td>
                <td>{moeda(d.valor)}</td>
                <td><span className={`rounded-full px-2 py-0.5 text-xs ${statusPagamentoColors[d.status] || ''}`}>{d.status}</span></td>
                <td className="pr-4 text-right">
                  {d.status === 'pendente' && (
                    <button onClick={() => marcarComoPago(d)} className="mr-2 text-green-600 hover:underline">Pago</button>
                  )}
                  <button onClick={() => editar(d)} className="mr-2 text-primary hover:underline">
                    {d.data ? 'Editar' : 'Definir vencimento'}
                  </button>
                  <button onClick={() => excluir(d.id)} className="text-red-600 hover:underline">Excluir</button>
                </td>
              </tr>
            ))}
            {despesas.length === 0 && <tr><td colSpan={6} className="py-6 text-center text-gray-400">Nenhuma conta a pagar registrada.</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Cards — celular e tablet estreito */}
      <div className="space-y-3 md:hidden">
        {despesas.map((d) => (
          <div key={d.id} className="rounded-lg bg-white p-4 text-sm shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="font-medium text-secondary">{d.descricao}</div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${statusPagamentoColors[d.status] || ''}`}>{d.status}</span>
            </div>
            <div className="mt-1 text-gray-500">{d.categoria || '—'}</div>
            <div className="mt-1 flex items-center justify-between text-gray-500">
              <span>{moeda(d.valor)}</span>
              <span>{d.data ? d.data.split('-').reverse().join('/') : 'Sem data'}</span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-gray-100 pt-3">
              {d.status === 'pendente' && (
                <button onClick={() => marcarComoPago(d)} className="text-green-600 hover:underline">Pago</button>
              )}
              <button onClick={() => editar(d)} className="text-primary hover:underline">
                {d.data ? 'Editar' : 'Definir vencimento'}
              </button>
              <button onClick={() => excluir(d.id)} className="text-red-600 hover:underline">Excluir</button>
            </div>
          </div>
        ))}
        {despesas.length === 0 && (
          <div className="rounded-lg bg-white p-6 text-center text-gray-400 shadow-sm">Nenhuma conta a pagar registrada.</div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 p-4 sm:items-center">
          <form onSubmit={salvar} className="relative my-8 w-full max-w-md max-h-[85vh] overflow-y-auto space-y-3 rounded-lg bg-white p-6 text-sm shadow-lg sm:my-0">
            <button type="button" onClick={fechar} aria-label="Fechar" className="absolute right-4 top-4 text-xl leading-none text-gray-400 hover:text-gray-600">×</button>
            <h2 className="font-medium text-secondary">{editandoId ? 'Editar' : 'Nova'} conta a pagar</h2>
            <div>
              <label className="mb-1 block text-gray-600">Vencimento</label>
              <input required type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <input placeholder="Descrição" required value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <input placeholder="Categoria (aluguel, material, etc.)" value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <input type="number" min={0} step="0.01" placeholder="Valor (R$)" value={form.valor} onChange={(e) => setForm({ ...form, valor: Number(e.target.value) })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={fechar} className="rounded-md border border-gray-300 px-4 py-1.5">Cancelar</button>
              <button type="submit" className="rounded-md bg-primary px-4 py-1.5 text-white hover:opacity-90">{editandoId ? 'Salvar' : 'Adicionar'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
