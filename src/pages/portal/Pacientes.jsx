import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../../api/index.js'

const vazio = { nome: '', telefone: '', cpf: '', data_nascimento: '', email: '' }

export default function Pacientes() {
  const [lista, setLista] = useState([])
  const [busca, setBusca] = useState('')
  const [showForm, setShowForm] = useState(false)

  useEffect(() => { carregar() }, [])

  function carregar() {
    api.get('/portal/pacientes').then((r) => setLista(r.data))
  }

  const filtrados = lista.filter((p) => {
    const termo = busca.trim().toLowerCase()
    if (!termo) return true
    return p.nome.toLowerCase().includes(termo) || (p.telefone || '').includes(termo)
  })

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-semibold text-secondary">Meus pacientes</h1>
        <input
          placeholder="Buscar por nome ou telefone..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="w-64 rounded-md border border-gray-300 px-3 py-1.5 text-sm"
        />
        <button onClick={() => setShowForm(true)} className="ml-auto rounded-md bg-primary px-4 py-1.5 text-sm text-white hover:opacity-90">
          + Novo paciente
        </button>
      </div>

      {/* Tabela — telas médias pra cima */}
      <div className="hidden rounded-lg bg-white shadow-sm md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="py-2 pl-4">Nome</th>
              <th>Telefone</th>
              <th className="pr-4"></th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((p) => (
              <tr key={p.id} className="border-b last:border-0">
                <td className="py-2 pl-4">{p.nome}</td>
                <td>{p.telefone}</td>
                <td className="pr-4 text-right">
                  <Link to={`/portal/pacientes/${p.id}`} className="text-primary hover:underline">Ver ficha</Link>
                </td>
              </tr>
            ))}
            {filtrados.length === 0 && (
              <tr><td colSpan={3} className="py-6 text-center text-gray-400">Nenhum paciente encontrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Cards — celular e tablet estreito */}
      <div className="space-y-3 md:hidden">
        {filtrados.map((p) => (
          <Link key={p.id} to={`/portal/pacientes/${p.id}`} className="block rounded-lg bg-white p-4 text-sm shadow-sm">
            <div className="font-medium text-secondary">{p.nome}</div>
            <div className="mt-1 text-gray-500">{p.telefone}</div>
          </Link>
        ))}
        {filtrados.length === 0 && (
          <div className="rounded-lg bg-white p-6 text-center text-gray-400 shadow-sm">Nenhum paciente encontrado.</div>
        )}
      </div>

      {showForm && <NovoPacienteModal onFechar={() => setShowForm(false)} onCriado={carregar} />}
    </div>
  )
}

function NovoPacienteModal({ onFechar, onCriado }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(vazio)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const { data } = await api.post('/portal/pacientes', form)
      onCriado()
      onFechar()
      navigate(`/portal/pacientes/${data.id}`)
    } catch (err) {
      setErro(err.response?.data?.error || 'Erro ao cadastrar paciente.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 p-4 sm:items-center">
      <form onSubmit={salvar} className="relative my-8 w-full max-w-md max-h-[85vh] overflow-y-auto space-y-3 rounded-lg bg-white p-6 text-sm shadow-lg sm:my-0">
        <button type="button" onClick={onFechar} aria-label="Fechar" className="absolute right-4 top-4 text-xl leading-none text-gray-400 hover:text-gray-600">×</button>
        <h2 className="font-medium text-secondary">Novo paciente</h2>

        {erro && <div className="rounded bg-red-50 px-3 py-2 text-red-600">{erro}</div>}

        <input required placeholder="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
        <input required placeholder="Telefone (WhatsApp), ex: 87999999999" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
        <div className="grid grid-cols-2 gap-2">
          <input placeholder="CPF (opcional)" value={form.cpf} onChange={(e) => setForm({ ...form, cpf: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
          <input type="date" placeholder="Nascimento" value={form.data_nascimento} onChange={(e) => setForm({ ...form, data_nascimento: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
        </div>
        <input type="email" placeholder="E-mail (opcional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onFechar} className="rounded-md border border-gray-300 px-4 py-1.5">Cancelar</button>
          <button type="submit" disabled={enviando} className="rounded-md bg-primary px-4 py-1.5 text-white hover:opacity-90 disabled:opacity-50">
            {enviando ? 'Salvando...' : 'Cadastrar'}
          </button>
        </div>
      </form>
    </div>
  )
}
