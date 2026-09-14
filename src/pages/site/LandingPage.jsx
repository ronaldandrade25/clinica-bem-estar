import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { publicApi } from '../../api/index.js'

const SERVICOS_PADRAO = [
  {
    id: 'clinica-geral',
    nome: 'Clínica Geral',
    especialidade: 'Consulta e acompanhamento de saúde geral',
    valor: 180,
    tempo_min: 40,
    img: 'https://images.unsplash.com/photo-1550831107-1553da8c8464?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cardiologia',
    nome: 'Cardiologia',
    especialidade: 'Avaliação cardiológica e eletrocardiograma',
    valor: 280,
    tempo_min: 45,
    img: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'dermatologia',
    nome: 'Dermatologia',
    especialidade: 'Cuidados com a pele, cabelo e unhas',
    valor: 250,
    tempo_min: 30,
    img: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'nutricao',
    nome: 'Nutrição',
    especialidade: 'Plano alimentar personalizado',
    valor: 150,
    tempo_min: 50,
    img: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'fisioterapia',
    nome: 'Fisioterapia',
    especialidade: 'Reabilitação e tratamento de dores',
    valor: 130,
    tempo_min: 60,
    img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'psicologia',
    nome: 'Psicologia',
    especialidade: 'Atendimento psicológico individual',
    valor: 160,
    tempo_min: 50,
    img: 'https://images.unsplash.com/photo-1573497491208-6b1acb260507?auto=format&fit=crop&w=600&q=80',
  },
]

const PROFISSIONAIS_PADRAO = [
  {
    id: 'dra-mariana',
    nome: 'Dra. Mariana Alves',
    especialidade: 'Clínica Geral — CRM 45210-SP',
    img: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'dr-ricardo',
    nome: 'Dr. Ricardo Souza',
    especialidade: 'Cardiologia — CRM 38754-SP',
    img: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'dra-fernanda',
    nome: 'Dra. Fernanda Lima',
    especialidade: 'Dermatologia — CRM 51023-SP',
    img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'dr-paulo',
    nome: 'Dr. Paulo Henrique',
    especialidade: 'Fisioterapia — CREFITO 89213',
    img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80',
  },
]

const DEPOIMENTOS = [
  {
    nome: 'Ana Paula Ferreira',
    texto:
      'Atendimento excelente, desde a recepção até a consulta. Consegui marcar pelo site em poucos minutos e fui atendida no horário.',
  },
  {
    nome: 'Carlos Eduardo Santos',
    texto:
      'Já sou paciente há 3 anos. A equipe é muito atenciosa e a clínica tem uma estrutura ótima. Recomendo demais.',
  },
  {
    nome: 'Juliana Martins',
    texto:
      'Fiz o acompanhamento nutricional e os resultados foram excelentes. Profissionais qualificados e ambiente acolhedor.',
  },
]

const IMG_PADRAO_PROFISSIONAL_FEMININO = [
  'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=400&q=80',
]
const IMG_PADRAO_PROFISSIONAL_MASCULINO = [
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80',
]

// Terminações comuns de nomes femininos/masculinos em português — usado só
// como fallback quando o profissional não tem foto cadastrada no admin, pra
// pelo menos mostrar uma foto de homem/mulher condizente com o nome.
const TERMINACOES_FEMININAS = ['a', 'ane', 'ete', 'ine', 'ice']
const EXCECOES_MASCULINAS = ['luca', 'joshua', 'nikolas']

function inferirGenero(nomeCompleto) {
  const nome = (nomeCompleto || '').trim().toLowerCase()
  if (/^dra\.?\s/.test(nome)) return 'feminino'
  if (/^dr\.?\s/.test(nome)) return 'masculino'

  const primeiroNome = nome.replace(/^(dr|dra|dr\(a\))\.?\s+/, '').split(' ')[0] || ''
  if (EXCECOES_MASCULINAS.includes(primeiroNome)) return 'masculino'
  return TERMINACOES_FEMININAS.some((sufixo) => primeiroNome.endsWith(sufixo)) ? 'feminino' : 'masculino'
}

function fotoPadraoProfissional(nome, id) {
  const pool = inferirGenero(nome) === 'feminino' ? IMG_PADRAO_PROFISSIONAL_FEMININO : IMG_PADRAO_PROFISSIONAL_MASCULINO
  const indice = String(id || nome).split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % pool.length
  return pool[indice]
}

const IMG_PADRAO_SERVICO = {
  'clínica geral': 'https://images.unsplash.com/photo-1550831107-1553da8c8464?auto=format&fit=crop&w=600&q=80',
  cardiologia: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80',
  dermatologia: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?auto=format&fit=crop&w=600&q=80',
  nutrição: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=600&q=80',
  fisioterapia: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=600&q=80',
  psicologia: 'https://images.unsplash.com/photo-1573497491208-6b1acb260507?auto=format&fit=crop&w=600&q=80',
}
const IMG_PADRAO_SERVICO_GENERICA =
  'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80'

const DIFERENCIAIS = [
  {
    titulo: 'Agendamento online',
    descricao: 'Marque sua consulta em poucos cliques, sem precisar ligar.',
    icone: '📅',
  },
  {
    titulo: 'Profissionais qualificados',
    descricao: 'Equipe médica experiente e em constante atualização.',
    icone: '👩‍⚕️',
  },
  {
    titulo: 'Estrutura moderna',
    descricao: 'Consultórios equipados e ambiente confortável para sua consulta.',
    icone: '🏥',
  },
  {
    titulo: 'Convênios aceitos',
    descricao: 'Trabalhamos com os principais convênios médicos da região.',
    icone: '💳',
  },
]

const NAV_LINKS = [
  { href: '#sobre', label: 'Sobre' },
  { href: '#servicos', label: 'Serviços' },
  { href: '#equipe', label: 'Equipe' },
  { href: '#depoimentos', label: 'Depoimentos' },
  { href: '#contato', label: 'Contato' },
]

export default function LandingPage() {
  const [config, setConfig] = useState(null)
  const [servicos, setServicos] = useState([])
  const [profissionais, setProfissionais] = useState([])
  const [menuAberto, setMenuAberto] = useState(false)

  useEffect(() => {
    publicApi.get('/config').then((r) => setConfig(r.data)).catch(() => {})
    publicApi.get('/servicos').then((r) => setServicos(r.data)).catch(() => {})
    publicApi.get('/profissionais').then((r) => setProfissionais(r.data)).catch(() => {})
  }, [])

  // Serviços e profissionais vêm do backend já filtrados pelo campo "ativo"
  // cadastrado no admin; os dados de exemplo só aparecem enquanto não há
  // nada cadastrado (clínica nova / banco vazio).
  const listaServicos =
    servicos.length > 0
      ? servicos.map((s) => ({
          ...s,
          img: IMG_PADRAO_SERVICO[s.especialidade?.toLowerCase()] || IMG_PADRAO_SERVICO[s.nome?.toLowerCase()] || IMG_PADRAO_SERVICO_GENERICA,
        }))
      : SERVICOS_PADRAO

  const listaProfissionais =
    profissionais.length > 0
      ? profissionais.map((p) => ({ ...p, img: p.foto_url || fotoPadraoProfissional(p.nome, p.id) }))
      : PROFISSIONAIS_PADRAO

  const nomeClinica = config?.nome || 'Clínica Bem Estar'
  const endereco = config?.endereco || 'Av. Paulista, 1200 — Bela Vista, São Paulo - SP'
  const telefone = config?.telefone || '(11) 3456-7890'
  const whatsapp = config?.whatsapp || '5511987654321'

  return (
    <div className="scroll-smooth">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-secondary/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <span className="truncate text-lg font-bold text-white">{nomeClinica}</span>
          <div className="hidden items-center gap-6 text-sm text-gray-200 md:flex">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="hover:text-primary">{l.label}</a>
            ))}
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/admin/login" className="hidden text-sm font-medium text-gray-200 hover:text-primary sm:inline">
              Login
            </Link>
            <Link to="/agendar" className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-white hover:opacity-90 sm:px-4">
              Agendar
            </Link>
            <button
              onClick={() => setMenuAberto((v) => !v)}
              aria-label="Abrir menu"
              className="rounded-md p-1.5 text-white hover:bg-white/10 md:hidden"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-6 w-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {menuAberto && (
          <div className="border-t border-white/10 bg-secondary px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1 text-sm text-gray-200">
              {NAV_LINKS.map((l) => (
                <a key={l.href} href={l.href} onClick={() => setMenuAberto(false)} className="rounded-md px-2 py-2 hover:bg-white/10">
                  {l.label}
                </a>
              ))}
              <Link to="/admin/login" onClick={() => setMenuAberto(false)} className="rounded-md px-2 py-2 hover:bg-white/10 sm:hidden">
                Login
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <header className="relative overflow-hidden bg-secondary text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="mb-3 inline-block rounded-full bg-primary/20 px-4 py-1 text-sm font-medium text-primary">
              Há mais de 15 anos cuidando de você
            </p>
            <h1 className="text-3xl font-bold leading-tight md:text-4xl">
              {nomeClinica}
            </h1>
            <p className="mt-4 text-gray-300">
              {config?.banner_subtitulo ||
                'Atendimento humanizado e multidisciplinar para cuidar da sua saúde e da sua família, com profissionais experientes e estrutura completa.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/agendar" className="rounded-md bg-primary px-6 py-3 font-medium text-white hover:opacity-90">
                Agendar consulta
              </Link>
              <Link
                to="/meus-agendamentos"
                className="rounded-md border border-white/40 px-6 py-3 font-medium hover:bg-white/10"
              >
                Meus agendamentos
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-center">
              <div>
                <div className="text-2xl font-bold text-primary">15+</div>
                <div className="text-xs text-gray-400">Anos de atuação</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">20k+</div>
                <div className="text-xs text-gray-400">Pacientes atendidos</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">12</div>
                <div className="text-xs text-gray-400">Especialidades</div>
              </div>
            </div>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=900&q=80"
              alt="Recepção da clínica"
              className="h-80 w-full rounded-2xl object-cover shadow-2xl md:h-96"
            />
          </div>
        </div>
      </header>

      {/* Sobre */}
      <section id="sobre" className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
          <img
            src="https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=800&q=80"
            alt="Equipe médica"
            className="h-72 w-full rounded-2xl object-cover shadow-md"
          />
          <div>
            <h2 className="text-2xl font-semibold text-secondary">Sobre a {nomeClinica}</h2>
            <p className="mt-4 text-gray-600">
              Somos uma clínica multidisciplinar dedicada a oferecer atendimento médico de qualidade,
              com uma equipe de profissionais experientes e comprometidos com o bem-estar dos nossos
              pacientes. Contamos com consultórios modernos, equipamentos atualizados e um atendimento
              humanizado do início ao fim.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {DIFERENCIAIS.map((d) => (
                <div key={d.titulo} className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
                  <span className="text-2xl">{d.icone}</span>
                  <div>
                    <div className="font-medium text-secondary">{d.titulo}</div>
                    <div className="text-sm text-gray-500">{d.descricao}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Serviços */}
      <section id="servicos" className="bg-gray-100 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-2xl font-semibold text-secondary">Nossos serviços</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-gray-500">
            Especialidades para cuidar de todas as fases da sua saúde, com agendamento rápido e prático.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listaServicos.map((s) => (
              <div key={s.id} className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-md">
                {s.img && <img src={s.img} alt={s.nome} className="h-40 w-full object-cover" />}
                <div className="p-5">
                  <div className="font-semibold text-secondary">{s.nome}</div>
                  <div className="mt-1 text-sm text-gray-500">{s.especialidade}</div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm font-medium text-primary">
                      R$ {Number(s.valor).toFixed(2)} · {s.tempo_min} min
                    </span>
                    <Link to="/agendar" className="text-sm font-medium text-secondary hover:text-primary">
                      Agendar →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Equipe */}
      <section id="equipe" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-center text-2xl font-semibold text-secondary">Nossa equipe</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-gray-500">
          Profissionais experientes e atualizados, prontos para cuidar de você.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {listaProfissionais.map((p) => (
            <div key={p.id} className="overflow-hidden rounded-xl border border-gray-200 text-center shadow-sm">
              {p.img && <img src={p.img} alt={p.nome} className="h-48 w-full object-cover object-top" />}
              <div className="p-4">
                <div className="font-medium text-secondary">{p.nome}</div>
                <div className="text-sm text-gray-500">{p.especialidade}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Depoimentos */}
      <section id="depoimentos" className="bg-secondary py-16 text-white">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-2xl font-semibold">O que dizem nossos pacientes</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {DEPOIMENTOS.map((d) => (
              <div key={d.nome} className="rounded-xl bg-white/5 p-6">
                <p className="text-sm text-gray-200">“{d.texto}”</p>
                <div className="mt-4 text-sm font-semibold text-primary">{d.nome}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="bg-primary py-14 text-center text-white">
        <h2 className="text-2xl font-semibold">Cuide da sua saúde hoje mesmo</h2>
        <p className="mt-2 text-white/90">Agende sua consulta online em poucos minutos.</p>
        <Link
          to="/agendar"
          className="mt-6 inline-block rounded-md bg-white px-8 py-3 font-medium text-primary hover:opacity-90"
        >
          Agendar consulta
        </Link>
      </section>

      {/* Contato / Localização */}
      <section id="contato" className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold text-secondary">Contato e localização</h2>
            <div className="mt-6 space-y-4 text-gray-600">
              <div>
                <div className="font-medium text-secondary">Endereço</div>
                <div>{endereco}</div>
              </div>
              <div>
                <div className="font-medium text-secondary">Telefone</div>
                <div>{telefone}</div>
              </div>
              <div>
                <div className="font-medium text-secondary">WhatsApp</div>
                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary hover:underline"
                >
                  Enviar mensagem
                </a>
              </div>
              <div>
                <div className="font-medium text-secondary">Horário de atendimento</div>
                <div>Segunda a sexta: 08h às 19h</div>
                <div>Sábado: 08h às 13h</div>
              </div>
              <div>
                <div className="font-medium text-secondary">Convênios aceitos</div>
                <div>Unimed, Bradesco Saúde, SulAmérica, Amil e particular</div>
              </div>
            </div>
            <Link
              to="/agendar"
              className="mt-8 inline-block rounded-md bg-primary px-6 py-3 font-medium text-white hover:opacity-90"
            >
              Agendar consulta
            </Link>
          </div>
          <div className="h-72 w-full overflow-hidden rounded-xl shadow-md md:h-full">
            <iframe
              title="Mapa da clínica"
              className="h-full w-full"
              loading="lazy"
              src="https://www.google.com/maps?q=Avenida+Paulista+1200+Sao+Paulo&output=embed"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-gray-100 py-8 text-center text-sm text-gray-500">
        <p className="font-medium text-secondary">{nomeClinica}</p>
        <p className="mt-1">{endereco}</p>
        <p>{telefone}</p>
        <p className="mt-4">© {new Date().getFullYear()} {nomeClinica}. Todos os direitos reservados.</p>
        <p className="mt-2 text-xs text-gray-400">
          Desenvolvido por{' '}
          <a
            href="https://wa.me/5581996221060"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary hover:underline"
          >
            RA Sistema
          </a>
        </p>
      </footer>

      {/* Botão flutuante de agendamento */}
      <Link
        to="/agendar"
        className="fixed bottom-6 right-6 z-50 rounded-full bg-primary px-5 py-3 text-sm font-medium text-white shadow-lg hover:opacity-90 md:hidden"
      >
        Agendar
      </Link>
    </div>
  )
}
