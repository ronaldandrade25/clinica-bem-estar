import { useEffect, useState } from 'react'
import { api } from '../../api/index.js'

const vazio = { nome: '', especialidade: '', valor: 0, tempo_min: 30, ativo: true }

export default function Servicos() {
  const [lista, setLista] = useState([])
  const [form, setForm] = useState(vazio)
  const [editandoId, setEditandoId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => { carregar() }, [])

  function carregar() {
    api.get('/servicos').then((r) => setLista(r.data))
  }

  function editar(s) {
    setEditandoId(s.id)
    setForm({ nome: s.nome, especialidade: s.especialidade || '', valor: s.valor, tempo_min: s.tempo_min, ativo: s.ativo })
    setShowForm(true)
  }

  function novo() {
    setEditandoId(null)
    setForm(vazio)
    setShowForm(true)
  }

  function fechar() {
    setShowForm(false)
    setEditandoId(null)
    setForm(vazio)
  }

  async function salvar(e) {
    e.preventDefault()
    if (editandoId) await api.put(`/servicos/${editandoId}`, form)
    else await api.post('/servicos', form)
    fechar()
    carregar()
  }

  async function excluir(id) {
    if (!confirm('Excluir este serviço?')) return
    await api.delete(`/servicos/${id}`)
    carregar()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-secondary">Serviços / Consultas</h1>
        <button onClick={novo} className="rounded-md bg-primary px-4 py-1.5 text-sm text-white hover:opacity-90">
          + Novo serviço
        </button>
      </div>

      {/* Tabela — telas médias pra cima */}
      <div className="hidden rounded-lg bg-white shadow-sm md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="py-2 pl-4">Nome</th>
              <th>Valor</th>
              <th>Duração</th>
              <th>Status</th>
              <th className="pr-4"></th>
            </tr>
          </thead>
          <tbody>
            {lista.map((s) => (
              <tr key={s.id} className="border-b last:border-0">
                <td className="py-2 pl-4">{s.nome}</td>
                <td>R$ {Number(s.valor).toFixed(2)}</td>
                <td>{s.tempo_min} min</td>
                <td>{s.ativo ? 'Ativo' : 'Inativo'}</td>
                <td className="pr-4 text-right">
                  <button onClick={() => editar(s)} className="mr-2 text-primary hover:underline">Editar</button>
                  <button onClick={() => excluir(s.id)} className="text-red-600 hover:underline">Excluir</button>
                </td>
              </tr>
            ))}
            {lista.length === 0 && <tr><td colSpan={5} className="py-6 text-center text-gray-400">Nenhum serviço cadastrado.</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Cards — celular e tablet estreito */}
      <div className="space-y-3 md:hidden">
        {lista.map((s) => (
          <div key={s.id} className="rounded-lg bg-white p-4 text-sm shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="font-medium text-secondary">{s.nome}</div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${s.ativo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {s.ativo ? 'Ativo' : 'Inativo'}
              </span>
            </div>
            <div className="mt-1 text-gray-500">R$ {Number(s.valor).toFixed(2)} · {s.tempo_min} min</div>
            <div className="mt-3 flex items-center gap-4 border-t border-gray-100 pt-3">
              <button onClick={() => editar(s)} className="text-primary hover:underline">Editar</button>
              <button onClick={() => excluir(s.id)} className="text-red-600 hover:underline">Excluir</button>
            </div>
          </div>
        ))}
        {lista.length === 0 && (
          <div className="rounded-lg bg-white p-6 text-center text-gray-400 shadow-sm">Nenhum serviço cadastrado.</div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 p-4 sm:items-center">
          <form onSubmit={salvar} className="relative my-8 w-full max-w-md max-h-[85vh] overflow-y-auto space-y-3 rounded-lg bg-white p-6 text-sm shadow-lg sm:my-0">
            <button type="button" onClick={fechar} aria-label="Fechar" className="absolute right-4 top-4 text-xl leading-none text-gray-400 hover:text-gray-600">×</button>
            <h2 className="font-medium text-secondary">{editandoId ? 'Editar' : 'Novo'} serviço</h2>
            <input required placeholder="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <input placeholder="Especialidade" value={form.especialidade} onChange={(e) => setForm({ ...form, especialidade: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <input type="number" min={0} step="0.01" placeholder="Valor (R$)" value={form.valor} onChange={(e) => setForm({ ...form, valor: Number(e.target.value) })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <input type="number" min={5} placeholder="Duração (min)" value={form.tempo_min} onChange={(e) => setForm({ ...form, tempo_min: Number(e.target.value) })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.ativo} onChange={(e) => setForm({ ...form, ativo: e.target.checked })} /> Ativo
            </label>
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
