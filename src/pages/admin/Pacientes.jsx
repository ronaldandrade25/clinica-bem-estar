import { useEffect, useState } from 'react'
import { api } from '../../api/index.js'
import PacienteDetalhe from './PacienteDetalhe.jsx'

export default function Pacientes() {
  const [pacientes, setPacientes] = useState([])
  const [busca, setBusca] = useState('')
  const [selecionado, setSelecionado] = useState(null)

  useEffect(() => {
    carregar()
  }, [])

  function carregar() {
    api.get('/pacientes').then((r) => setPacientes(r.data))
  }

  async function buscar(e) {
    e.preventDefault()
    if (!busca.trim()) return carregar()
    const { data } = await api.get(`/pacientes/buscar/${encodeURIComponent(busca.trim())}`)
    setPacientes(data)
  }

  if (selecionado) {
    return <PacienteDetalhe paciente={selecionado} onVoltar={() => { setSelecionado(null); carregar() }} />
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <h1 className="text-xl font-semibold text-secondary">Pacientes</h1>
        <form onSubmit={buscar} className="ml-auto flex gap-2">
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome ou telefone"
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
          />
          <button type="submit" className="rounded-md bg-primary px-4 py-1.5 text-sm text-white hover:opacity-90">Buscar</button>
        </form>
      </div>

      {/* Tabela — telas médias pra cima */}
      <div className="hidden rounded-lg bg-white shadow-sm md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="py-2 pl-4">Nome</th>
              <th>Telefone</th>
              <th>E-mail</th>
              <th className="pr-4"></th>
            </tr>
          </thead>
          <tbody>
            {pacientes.map((p) => (
              <tr key={p.id} className="border-b last:border-0">
                <td className="py-2 pl-4">{p.nome}</td>
                <td>{p.telefone}</td>
                <td>{p.email || '—'}</td>
                <td className="pr-4 text-right">
                  <button onClick={() => setSelecionado(p)} className="text-primary hover:underline">Ver ficha</button>
                </td>
              </tr>
            ))}
            {pacientes.length === 0 && (
              <tr><td colSpan={4} className="py-6 text-center text-gray-400">Nenhum paciente encontrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Cards — celular e tablet estreito */}
      <div className="space-y-3 md:hidden">
        {pacientes.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelecionado(p)}
            className="block w-full rounded-lg bg-white p-4 text-left text-sm shadow-sm"
          >
            <div className="font-medium text-secondary">{p.nome}</div>
            <div className="mt-1 text-gray-500">{p.telefone}</div>
            {p.email && <div className="text-gray-500">{p.email}</div>}
          </button>
        ))}
        {pacientes.length === 0 && (
          <div className="rounded-lg bg-white p-6 text-center text-gray-400 shadow-sm">Nenhum paciente encontrado.</div>
        )}
      </div>
    </div>
  )
}
