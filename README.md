# Clínica Bem Estar — Frontend

Aplicação **React 18 + Vite + Tailwind** com três áreas:

| Rota | Quem usa |
|---|---|
| `/`, `/agendar`, `/meus-agendamentos` | Pacientes (site público) |
| `/admin/login` → `/admin/*` | Recepção / **superadmin** (agenda, pacientes, profissionais, serviços, financeiro, configurações) |
| `/portal/*` | Profissional (agenda, pacientes e horários próprios) |

Depende da API **`api-clinicabemestar`** (pasta irmã) e do **Supabase** (login + dados).

---

## 1. Pré-requisitos

- [Node.js 18+](https://nodejs.org)
- Backend `api-clinicabemestar` configurado e rodando (veja o README dele). O banco é criado rodando os SQLs que estão na pasta `supabase/` **da API**, no SQL Editor do Supabase.

---

## 2. Conectar ao Supabase (passo a passo)

1. **Banco:** se ainda não fez, siga a seção 2 do README do backend (criar projeto, rodar `schema.sql` e as migrations 002–005, desligar o cadastro público).
2. No Supabase abra **Project Settings → API Keys** e copie:
   - **Project URL** (botão **Connect** no topo, ou **Project Settings → Data API**) → `VITE_SUPABASE_URL`
   - **Publishable key** (`sb_publishable_...`; na aba *Legacy API Keys* é a `anon` `public`) → `VITE_SUPABASE_ANON_KEY`
3. ⚠️ Use **somente a publishable / anon** aqui. **Nunca** coloque a **secret key** / `service_role` no frontend: tudo que começa com `VITE_` vai para o navegador. A secret key vai só no `.env` da API.

---

## 3. Configurar e rodar

```bash
# na pasta clinica-bem-estar
npm install
cp .env.example .env     # no Windows (PowerShell): copy .env.example .env
```

Edite o **`.env`** na raiz do projeto (ele já está no `.gitignore`, então não vai para o Git):

```env
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
VITE_API_URL=http://localhost:3001
```

Suba o backend (`npm run dev` na pasta da API, em um terminal) e depois o frontend (em outro terminal) — **os dois precisam ficar rodando**:

```bash
npm run dev       # http://localhost:5173
npm run build     # gera a pasta dist/ para produção
npm run preview   # testa o build localmente
```

> Reinicie o `npm run dev` sempre que alterar o `.env` (o Vite só lê na inicialização).
> No backend, `FRONTEND_URL` precisa conter a URL deste frontend (`http://localhost:5173` em dev), senão o navegador bloqueia as chamadas por CORS.

---

## 4. Login e senha do **superadmin**

O login usa o **Supabase Auth** (e-mail + senha). Não existe senha fixa no código.

### 4.1 Cadastrar o superadmin
1. Supabase → **Authentication → Users → Add user → Create new user**.
2. Preencha **e-mail** e **senha**.
3. Marque **Auto Confirm User** → **Create user**.

### 4.2 Entrar
1. Acesse <http://localhost:5173/admin/login>.
2. Digite o e-mail e a senha cadastrados acima.
3. O sistema consulta `GET /api/auth/me` na API:
   - usuário **sem** vínculo com profissional → **admin/superadmin** → abre `/admin`;
   - usuário **vinculado** a um profissional → abre `/portal`.

### 4.3 Se o login não funcionar
| Sintoma | Solução |
|---|---|
| "Invalid login credentials" (400 em `auth/v1/token`) | e-mail/senha errados ou usuário não existe no Supabase Auth |
| "Email not confirmed" | recriar o usuário com **Auto Confirm User** |
| `ERR_CONNECTION_REFUSED` em `localhost:3001` / tela carregando | backend desligado ou `VITE_API_URL` errado |
| Entra, mas tudo dá **401** | `SUPABASE_SERVICE_ROLE_KEY` da API errada ou com valor de exemplo (veja o README da API) |
| Entra, mas tudo dá **500** | tabelas não criadas ou sem permissão → rode os SQLs da API (seção 2.2 do README dela) |
| Erro de CORS no console | adicionar a URL do frontend em `FRONTEND_URL` do backend |
| `supabaseUrl is required` | `.env` ausente ou sem prefixo `VITE_`; reinicie o `npm run dev` |
| Admin é redirecionado para `/portal` | essa conta está vinculada a um profissional; use outra conta como admin |

### 4.4 Criar acesso para profissionais
Logado como admin: **Profissionais → Criar acesso**. Isso cria o usuário no Supabase Auth e o vincula ao profissional automaticamente.

> Use um **e-mail diferente** do admin: o mesmo e-mail não pode ter dois logins, e a conta do admin vinculada a um profissional perderia o acesso ao `/admin`.

---

## 5. Deploy

1. `npm run build` → publique a pasta `dist/` (Vercel, Netlify, Render Static etc.).
2. Defina as 3 variáveis `VITE_*` no painel da hospedagem **antes** do build.
3. Configure o redirecionamento de SPA (todas as rotas → `index.html`), pois o app usa `react-router`.
4. Adicione a URL publicada em `FRONTEND_URL` no backend.

## 6. Estrutura

```
src/
  api/             # axios (api = rotas autenticadas, publicApi = site)
  contexts/        # AuthContext (login via Supabase Auth)
  components/      # layouts admin/portal, PrivateRoute
  pages/site/      # landing, agendar, meus agendamentos
  pages/admin/     # painel administrativo
  pages/portal/    # portal do profissional
  supabase.js      # cliente Supabase (chave anon)
```
