import { useEffect, useState } from 'react'
import { api } from '../../api/index.js'

const vazio = { nome: '', especialidade: '', registro_conselho: '', whatsapp: '', duracao_padrao_min: 30, horario_inicio: '', horario_fim: '', ativo: true }

export default function Profissionais() {
  const [lista, setLista] = useState([])
  const [form, setForm] = useState(vazio)
  const [editandoId, setEditandoId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [acessoDe, setAcessoDe] = useState(null)
  const [fotoArquivo, setFotoArquivo] = useState(null)
  const [fotoPreview, setFotoPreview] = useState('')
  const [enviandoFoto, setEnviandoFoto] = useState(false)

  useEffect(() => { carregar() }, [])

  function carregar() {
    api.get('/profissionais').then((r) => setLista(r.data))
  }

  function editar(p) {
    setEditandoId(p.id)
    setForm({
      nome: p.nome,
      especialidade: p.especialidade,
      registro_conselho: p.registro_conselho || '',
      whatsapp: p.whatsapp || '',
      duracao_padrao_min: p.duracao_padrao_min,
      horario_inicio: p.horario_inicio?.slice(0, 5) || '',
      horario_fim: p.horario_fim?.slice(0, 5) || '',
      ativo: p.ativo,
    })
    setFotoArquivo(null)
    setFotoPreview(p.foto_url || '')
    setShowForm(true)
  }

  function novo() {
    setEditandoId(null)
    setForm(vazio)
    setFotoArquivo(null)
    setFotoPreview('')
    setShowForm(true)
  }

  function fechar() {
    setShowForm(false)
    setEditandoId(null)
    setForm(vazio)
    setFotoArquivo(null)
    setFotoPreview('')
  }

  function escolherFoto(e) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return
    setFotoArquivo(arquivo)
    setFotoPreview(URL.createObjectURL(arquivo))
  }

  async function salvar(e) {
    e.preventDefault()
    const payload = { ...form, horario_inicio: form.horario_inicio || null, horario_fim: form.horario_fim || null }
    const profissionalId = editandoId
      ? (await api.put(`/profissionais/${editandoId}`, payload)).data.id
      : (await api.post('/profissionais', payload)).data.id

    if (fotoArquivo) {
      setEnviandoFoto(true)
      const dadosFoto = new FormData()
      dadosFoto.append('file', fotoArquivo)
      await api.post(`/profissionais/${profissionalId}/foto`, dadosFoto).finally(() => setEnviandoFoto(false))
    }

    fechar()
    carregar()
  }

  async function excluir(id) {
    if (!confirm('Excluir este profissional?')) return
    await api.delete(`/profissionais/${id}`)
    carregar()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-secondary">Profissionais</h1>
        <button onClick={novo} className="rounded-md bg-primary px-4 py-1.5 text-sm text-white hover:opacity-90">
          + Novo profissional
        </button>
      </div>

      {/* Tabela — telas médias pra cima */}
      <div className="hidden rounded-lg bg-white shadow-sm md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="py-2 pl-4">Nome</th>
              <th>Especialidade</th>
              <th>Status</th>
              <th>Portal</th>
              <th className="pr-4"></th>
            </tr>
          </thead>
          <tbody>
            {lista.map((p) => (
              <tr key={p.id} className="border-b last:border-0">
                <td className="py-2 pl-4">{p.nome}</td>
                <td>{p.especialidade}</td>
                <td>{p.ativo ? 'Ativo' : 'Inativo'}</td>
                <td>
                  <span className={`rounded-full px-2 py-0.5 text-xs ${p.auth_user_id ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {p.auth_user_id ? 'Acesso criado' : 'Sem acesso'}
                  </span>
                </td>
                <td className="pr-4 text-right">
                  <button onClick={() => setAcessoDe(p)} className="mr-2 text-secondary hover:underline">Acesso ao portal</button>
                  <button onClick={() => editar(p)} className="mr-2 text-primary hover:underline">Editar</button>
                  <button onClick={() => excluir(p.id)} className="text-red-600 hover:underline">Excluir</button>
                </td>
              </tr>
            ))}
            {lista.length === 0 && <tr><td colSpan={5} className="py-6 text-center text-gray-400">Nenhum profissional cadastrado.</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Cards — celular e tablet estreito */}
      <div className="space-y-3 md:hidden">
        {lista.map((p) => (
          <div key={p.id} className="rounded-lg bg-white p-4 text-sm shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-medium text-secondary">{p.nome}</div>
                <div className="text-gray-500">{p.especialidade}</div>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${p.ativo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {p.ativo ? 'Ativo' : 'Inativo'}
              </span>
            </div>

            <div className="mt-2">
              <span className={`rounded-full px-2 py-0.5 text-xs ${p.auth_user_id ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {p.auth_user_id ? 'Acesso ao portal criado' : 'Sem acesso ao portal'}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-4 border-t border-gray-100 pt-3">
              <button onClick={() => setAcessoDe(p)} className="text-secondary hover:underline">Acesso ao portal</button>
              <button onClick={() => editar(p)} className="text-primary hover:underline">Editar</button>
              <button onClick={() => excluir(p.id)} className="text-red-600 hover:underline">Excluir</button>
            </div>
          </div>
        ))}
        {lista.length === 0 && (
          <div className="rounded-lg bg-white p-6 text-center text-gray-400 shadow-sm">Nenhum profissional cadastrado.</div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 p-4 sm:items-center">
          <form onSubmit={salvar} className="relative my-8 w-full max-w-md max-h-[85vh] overflow-y-auto space-y-3 rounded-lg bg-white p-6 text-sm shadow-lg sm:my-0">
            <button type="button" onClick={fechar} aria-label="Fechar" className="absolute right-4 top-4 text-xl leading-none text-gray-400 hover:text-gray-600">×</button>
            <h2 className="font-medium text-secondary">{editandoId ? 'Editar' : 'Novo'} profissional</h2>

            <div className="flex items-center gap-3">
              {fotoPreview ? (
                <img src={fotoPreview} alt="Foto do profissional" className="h-16 w-16 rounded-full object-cover object-top" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-400">Sem foto</div>
              )}
              <div>
                <label className="mb-1 block text-xs text-gray-500">Foto do profissional</label>
                <input type="file" accept="image/*" onChange={escolherFoto} className="text-xs" />
              </div>
            </div>

            <input required placeholder="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <input required placeholder="Especialidade" value={form.especialidade} onChange={(e) => setForm({ ...form, especialidade: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <input placeholder="Registro (CRM/CRP/...)" value={form.registro_conselho} onChange={(e) => setForm({ ...form, registro_conselho: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <input placeholder="WhatsApp" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <input type="number" min={5} placeholder="Duração padrão (min)" value={form.duracao_padrao_min} onChange={(e) => setForm({ ...form, duracao_padrao_min: Number(e.target.value) })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <div>
              <label className="mb-1 block text-xs text-gray-500">Horário fixo de atendimento (opcional — em branco usa o horário geral da clínica)</label>
              <div className="grid grid-cols-2 gap-2">
                <input type="time" value={form.horario_inicio} onChange={(e) => setForm({ ...form, horario_inicio: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
                <input type="time" value={form.horario_fim} onChange={(e) => setForm({ ...form, horario_fim: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              </div>
            </div>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.ativo} onChange={(e) => setForm({ ...form, ativo: e.target.checked })} /> Ativo
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={fechar} className="rounded-md border border-gray-300 px-4 py-1.5">Cancelar</button>
              <button type="submit" disabled={enviandoFoto} className="rounded-md bg-primary px-4 py-1.5 text-white hover:opacity-90 disabled:opacity-50">
                {enviandoFoto ? 'Enviando foto...' : editandoId ? 'Salvar' : 'Adicionar'}
              </button>
            </div>
          </form>
        </div>
      )}

      {acessoDe && (
        <AcessoPortalModal
          profissional={acessoDe}
          onFechar={() => setAcessoDe(null)}
          onMudou={() => { carregar(); setAcessoDe(null) }}
        />
      )}
    </div>
  )
}

function AcessoPortalModal({ profissional, onFechar, onMudou }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function criarAcesso(e) {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      await api.post(`/profissionais/${profissional.id}/login`, { email, password: senha })
      onMudou()
    } catch (err) {
      setErro(err.response?.data?.error || 'Erro ao criar acesso.')
    } finally {
      setEnviando(false)
    }
  }

  async function redefinirSenha(e) {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      await api.put(`/profissionais/${profissional.id}/login`, { password: senha })
      onMudou()
    } catch (err) {
      setErro(err.response?.data?.error || 'Erro ao redefinir senha.')
    } finally {
      setEnviando(false)
    }
  }

  async function revogarAcesso() {
    if (!confirm(`Revogar o acesso de ${profissional.nome} ao portal? Ele não vai mais conseguir entrar.`)) return
    await api.delete(`/profissionais/${profissional.id}/login`)
    onMudou()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 p-4 sm:items-center">
      <div className="relative my-8 w-full max-w-md max-h-[85vh] overflow-y-auto rounded-lg bg-white p-6 text-sm shadow-lg sm:my-0">
        <button type="button" onClick={onFechar} aria-label="Fechar" className="absolute right-4 top-4 text-xl leading-none text-gray-400 hover:text-gray-600">×</button>
        <h2 className="mb-1 font-medium text-secondary">Acesso ao portal — {profissional.nome}</h2>
        <p className="mb-4 text-xs text-gray-500">
          Esse login é usado por ele para entrar no próprio portal (agenda, pacientes, prontuário, receituário e horários).
        </p>

        {erro && <div className="mb-3 rounded bg-red-50 px-3 py-2 text-red-600">{erro}</div>}

        {profissional.auth_user_id ? (
          <>
            <form onSubmit={redefinirSenha} className="mb-4 space-y-2">
              <label className="block text-gray-600">Nova senha</label>
              <input type="password" required minLength={6} value={senha} onChange={(e) => setSenha(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              <button type="submit" disabled={enviando} className="rounded-md bg-primary px-4 py-1.5 text-white hover:opacity-90 disabled:opacity-50">
                Redefinir senha
              </button>
            </form>
            <button onClick={revogarAcesso} className="text-red-600 hover:underline">Revogar acesso ao portal</button>
          </>
        ) : (
          <form onSubmit={criarAcesso} className="space-y-2">
            <label className="block text-gray-600">E-mail de login</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <label className="block text-gray-600">Senha provisória</label>
            <input type="password" required minLength={6} value={senha} onChange={(e) => setSenha(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
            <button type="submit" disabled={enviando} className="rounded-md bg-primary px-4 py-1.5 text-white hover:opacity-90 disabled:opacity-50">
              Criar acesso
            </button>
          </form>
        )}

        <div className="mt-5 flex justify-end">
          <button onClick={onFechar} className="rounded-md border border-gray-300 px-4 py-1.5">Fechar</button>
        </div>
      </div>
    </div>
  )
}
