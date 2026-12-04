# INSTRUMETRIA PRO 4.0

Aplicação web para inventário de instrumentos, execução e histórico de calibrações, certificados, planejamento e relatórios.

Este guia descreve a implementação que está no repositório: onde ficam as telas, como a aplicação autentica usuários, como lê e grava dados, como o banco é inicializado e como executar o projeto.

## Índice

- [Visão geral](#visão-geral)
- [Tecnologias e estrutura](#tecnologias-e-estrutura)
- [Rotas da aplicação](#rotas-da-aplicação)
- [Como os dados percorrem a aplicação](#como-os-dados-percorrem-a-aplicação)
- [API e acesso aos dados](#api-e-acesso-aos-dados)
- [Autenticação e autorização](#autenticação-e-autorização)
- [Modelo de dados e regras de calibração](#modelo-de-dados-e-regras-de-calibração)
- [Banco local e inicialização SQL](#banco-local-e-inicialização-sql)
- [Docker Compose](#docker-compose)
- [Desenvolvimento local sem Docker](#desenvolvimento-local-sem-docker)
- [Testes, lint e build](#testes-lint-e-build)
- [Mapa dos diretórios](#mapa-dos-diretórios)
- [Pontos importantes antes de produção](#pontos-importantes-antes-de-produção)

## Visão geral

O frontend é uma aplicação React renderizada pelo TanStack Start. O TanStack Router atende as páginas; o TanStack Query mantém os dados do workspace em cache; e o Supabase fornece autenticação e acesso ao PostgreSQL por meio de sua API REST, baseada em PostgREST.

As telas ficam em `src/features/`. As rotas em `src/routes/` associam URLs a essas telas. As operações autenticadas de leitura e gravação do workspace estão centralizadas em funções de servidor em `src/features/calibration/workspace.functions.ts`.

Quando não há usuário autenticado, `WorkspaceProvider` fornece dados fictícios de demonstração de `src/features/calibration/demo.ts`. Esses dados servem para visualizar a interface; não são registros gravados no banco.

## Tecnologias e estrutura

| Tecnologia | Responsabilidade |
| --- | --- |
| React e TypeScript | Interface e lógica da aplicação |
| TanStack Start | Renderização no servidor (SSR) e funções de servidor |
| TanStack Router | Rotas e navegação |
| TanStack Query | Carregamento, cache e invalidação dos dados do workspace |
| Supabase Auth | Sessão e autenticação por e-mail/senha ou Google |
| Supabase JS e PostgREST | Comunicação com a API de dados do PostgreSQL |
| PostgreSQL e RLS | Persistência, integridade e isolamento de linhas por usuário |
| Tailwind CSS 4 e CSS | Estilos; tokens e temas ficam em `src/styles.css` |
| Vitest e Testing Library | Testes |
| ExcelJS e jsPDF | Geração de arquivos Excel e PDF no navegador |

O ponto de entrada do roteador é `src/router.tsx`. `src/routes/__root.tsx` monta a aplicação, os provedores de estado, o shell de navegação e o conteúdo da rota. `src/start.ts` registra middlewares de requisição, proteção CSRF e autenticação das funções de servidor.

## Rotas da aplicação

As rotas são arquivos em `src/routes/`. Cada arquivo usa `createFileRoute(...)` e associa uma URL a um componente de funcionalidade.

| URL | Arquivo da rota | Tela/componente |
| --- | --- | --- |
| `/` | `src/routes/index.tsx` | Dashboard em `src/features/dashboard/components/dashboard.tsx` |
| `/instrumentos` | `src/routes/instrumentos.tsx` | Inventário em `src/features/instruments/components/instruments.tsx` |
| `/calibracoes` | `src/routes/calibracoes.tsx` | Execução de calibrações em `src/features/calibration/components/calibrations.tsx` |
| `/planejamento` | `src/routes/planejamento.tsx` | Inventário em modo de planejamento, usando o componente `Instruments` |
| `/certificados` | `src/routes/certificados.tsx` | Certificados em `src/features/certificates/components/certificates.tsx` |
| `/relatorios` | `src/routes/relatorios.tsx` | Relatórios e histórico em `src/features/reports/components/reports.tsx` |
| `/perfil` | `src/routes/perfil.tsx` | Perfil em `src/features/profile/components/profile.tsx` |
| `/manual` | `src/routes/manual.tsx` | Manual em `src/features/manual/components/manual.tsx` |
| `/auth` | `src/routes/auth.tsx` | Login, cadastro e recuperação de senha |
| `/reset-password` | `src/routes/reset-password.tsx` | Formulário de redefinição de senha |

`src/routeTree.gen.ts` é produzido pelo TanStack Router a partir dos arquivos de rota. Não o edite manualmente: ele será regenerado.

As telas autenticadas ficam dentro de `WorkspaceShell`, definido em `src/components/layout/workspace-shell.tsx`. Esse shell fornece navegação, busca, conta, alternância de tema, aviso de demonstração e estados de carregamento/erro.

## Como os dados percorrem a aplicação

O caminho normal para buscar os dados do usuário é:

```text
Rota → tela em src/features → useWorkspace()
     → WorkspaceProvider/context.tsx
     → workspaceQuery/queries.ts
     → fetchWorkspace/workspace.functions.ts
     → requireSupabaseAuth/auth-middleware.ts
     → Supabase JS → Kong (no Compose) → PostgREST → PostgreSQL + RLS
```

1. `src/routes/__root.tsx` envolve as telas com `WorkspaceProvider`.
2. `src/features/calibration/context.tsx` verifica a sessão Supabase e escuta mudanças de autenticação.
3. Com sessão, o provider carrega os dados por meio da query `["workspace", userId]`, definida em `src/features/calibration/queries.ts`.
4. `fetchWorkspace` é uma função de servidor. Ela consulta instrumentos, calibrações e perfil.
5. `attachSupabaseAuth`, configurado em `src/start.ts`, encaminha o token da sessão para a função de servidor.
6. `requireSupabaseAuth` valida o token e cria um cliente Supabase associado ao usuário.
7. As políticas RLS no PostgreSQL limitam quais linhas esse usuário pode acessar.

Sem sessão, o contexto expõe os dados fictícios de `demo.ts` e marca `demo: true`. Os componentes podem usar esse sinal para evitar gravações e indicar que a tela está em demonstração. O estado do workspace é compartilhado pelas telas por meio do hook `useWorkspace()`.

## API e acesso aos dados

### Funções de servidor da aplicação

O projeto não define um conjunto convencional de controllers REST próprios em uma pasta `api/`. As operações do workspace são funções de servidor do TanStack Start, criadas com `createServerFn` em `src/features/calibration/workspace.functions.ts`. O TanStack Start transporta essas chamadas entre o navegador e o servidor.

| Função | Operação |
| --- | --- |
| `fetchWorkspace` | Lê instrumentos, calibrações e o perfil do usuário |
| `saveInstrument` | Insere ou atualiza um instrumento; valida os campos com Zod |
| `removeInstrument` | Remove um instrumento pelo UUID; o banco impede excluir instrumentos com histórico |
| `saveCalibration` | Valida os dados, calcula a avaliação e insere uma calibração |
| `saveProfile` | Insere ou atualiza os dados do perfil |

Os componentes chamam essas funções com `useServerFn`. Exemplo de leitura do workspace:

```ts
// src/features/calibration/queries.ts
queryFn: () => fetchWorkspace()
```

Exemplo de gravação de instrumento:

```ts
// src/features/instruments/components/instruments.tsx
const save = useServerFn(saveInstrument);
await save({ data: { instrument: form } });
```

O servidor valida novamente a entrada. Não confie apenas nas validações dos formulários do navegador.

### Supabase/PostgREST

O cliente Supabase é criado em `src/integrations/supabase/client.ts`. Chamadas como:

```ts
context.supabase
  .from("instruments")
  .select("*")
  .order("tag");
```

usam o SDK `@supabase/supabase-js`. O SDK faz uma requisição HTTP à API REST do Supabase/PostgREST; PostgREST converte a operação em consulta ao PostgreSQL. O código da aplicação não precisa montar SQL para essas leituras e gravações.

No Docker Compose, Kong encaminha:

- `/auth/v1` para o serviço de autenticação GoTrue;
- `/rest/v1` para o serviço PostgREST.

Com o Compose atual, a API do Kong é publicada em `http://127.0.0.1:8000`. Exemplo de consulta direta para diagnóstico:

```powershell
curl.exe "http://127.0.0.1:8000/rest/v1/instruments?select=id,tag" `
  -H "apikey: <CHAVE_PUBLICA>" `
  -H "Authorization: Bearer <TOKEN_DA_SESSAO>"
```

Uma chave pública/anon identifica o cliente, mas **não substitui o token do usuário**. A RLS ainda deve restringir os dados. Não use a chave `service_role` no navegador nem a envie a usuários.

Para inspecionar o banco local, o Compose expõe o Supabase Studio em `http://127.0.0.1:3001`. A porta PostgreSQL 5432 não está publicada no host no Compose atual; o Studio e os serviços conversam com o banco pela rede Docker.

### Clientes Supabase

- `src/integrations/supabase/client.ts`: cliente usado pelo navegador e pelas funções de servidor autenticadas pelo usuário.
- `src/integrations/supabase/auth-middleware.ts`: valida o token enviado à função de servidor e disponibiliza `supabase`, `userId` e `claims` no contexto.
- `src/integrations/supabase/auth-attacher.ts`: middleware do cliente que anexa o token da sessão às chamadas de função.
- `src/integrations/supabase/client.server.ts`: cliente administrativo com `SUPABASE_SERVICE_ROLE_KEY`, que ignora RLS. Deve ser usado apenas em operações confiáveis no servidor. Não é o caminho normal das operações de workspace.
- `src/integrations/supabase/types.ts`: tipos TypeScript do esquema do banco.

## Autenticação e autorização

O fluxo de autenticação da interface está em `src/features/auth/components/auth.tsx`.

- E-mail/senha: usa `supabase.auth.signInWithPassword`.
- Cadastro: usa `supabase.auth.signUp`.
- Recuperação: usa `supabase.auth.resetPasswordForEmail` e a tela `/reset-password`.
- Google em host local ou domínio próprio: o código detecta um ambiente auto-hospedado e chama `supabase.auth.signInWithOAuth({ provider: "google" })`.
- Google na prévia Lovable: mantém o fluxo `lovable.auth.signInWithOAuth`.

No Compose, GoTrue é o serviço de Auth. Para ativar o Google, configure `GOOGLE_AUTH_ENABLED`, `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` no `.env`, e cadastre a URL de callback configurada no ambiente como URI autorizada no provedor Google. O host local e os caminhos permitidos também precisam corresponder às URLs em `GOTRUE_SITE_URL` e `GOTRUE_URI_ALLOW_LIST`.

Autenticação e autorização são etapas diferentes: o login estabelece a identidade; o middleware valida o token nas chamadas protegidas; e as políticas RLS autorizam o acesso às linhas do banco.

## Modelo de dados e regras de calibração

Os tipos de domínio e regras utilizadas pela interface estão em `src/features/calibration/model.ts`. O esquema usado pelo banco local está principalmente em `init-scripts/01-init.sql`.

| Tabela | Finalidade |
| --- | --- |
| `profiles` | Nome, cargo, empresa e avatar associados ao UUID do usuário |
| `instruments` | TAG, especificações técnicas, faixa, tolerância, frequência e datas de calibração |
| `calibrations` | Execução, certificado, medições, resultado e snapshot dos dados do instrumento |

As tabelas de instrumentos e calibrações possuem `user_id`. As políticas RLS usam `auth.uid()` para limitar leituras e gravações ao usuário autenticado. `calibrations` permite leitura e inserção para o dono, mas não define políticas comuns de atualização/exclusão; o histórico deve ser tratado como imutável.

`saveCalibration` valida a entrada com Zod e calcula a avaliação no servidor. O trigger `validate_calibration_before` em `01-init.sql` recalcula o resultado durante a inserção no PostgreSQL, valida as medições e atualiza o resultado e as datas do instrumento. A gravação do histórico e a atualização do instrumento acontecem na mesma transação do banco.

As calibrações guardam `snapshot` e `points` como JSONB. O snapshot preserva as especificações do instrumento usadas naquela execução; alterar o cadastro atual não deve reescrever os dados históricos do certificado.

As principais regras de cálculo estão em `model.ts`:

- variáveis permitidas: pressão, temperatura, vazão e nível;
- erro percentual normalizado pelo span da faixa;
- avaliação de guarda baseada em `|erro| + incerteza`;
- decisão final usa a fase `As Left` quando ela existe; caso contrário, usa `As Found`;
- pontos padrão incluem 0%, 25%, 50%, 75% e 100% da faixa, em ciclos ascendentes e descendentes;
- o status do instrumento considera resultado anterior e data de próxima calibração.

Os cálculos do navegador apoiam a interação e a pré-visualização. A validação do servidor e o trigger do banco são camadas adicionais; não trate valores enviados pelo cliente como confiáveis.

## Banco local e inicialização SQL

O Compose monta `./init-scripts` em `/docker-entrypoint-initdb.d` no serviço PostgreSQL. Atualmente, `init-scripts/01-init.sql`:

1. prepara roles, schemas e extensões;
2. define `auth.uid()` para ler o identificador do usuário das claims JWT;
3. cria as tabelas da aplicação, índices, políticas RLS e permissões;
4. cria o trigger de validação de calibrações.

O PostgreSQL executa scripts de `/docker-entrypoint-initdb.d` somente quando inicializa um diretório de dados vazio. O volume nomeado `db_data` persiste entre reinícios. Editar o SQL e executar `docker compose up` novamente não aplica a mudança a um volume já inicializado. Para um banco existente, use uma migração explícita ou aplique SQL de forma controlada. Apagar o volume recria o banco do zero e destrói os dados nele.

### Migrações Drizzle

Há arquivos SQL em `drizzle/migrations/` e um `drizzle.config.ts`, mas o Compose **não executa esses arquivos**. Também não há script `db:migrate` nos scripts atuais do `package.json`. Para o ambiente Compose, a inicialização vem de `init-scripts/01-init.sql`.

As migrações Drizzle e o SQL do Compose não são intercambiáveis automaticamente. Antes de escolher um como fonte oficial, compare os dois esquemas e mantenha uma única estratégia para evitar que ambientes diferentes tenham tabelas, triggers ou permissões divergentes. A configuração do projeto também proíbe editar os arquivos sob `drizzle/` manualmente; alterações de banco gerenciadas pelo Lovable devem seguir o fluxo definido para esse banco.

## Docker Compose

O Compose local define estes serviços:

| Serviço | Função | Acesso publicado no host |
| --- | --- | --- |
| `db` | PostgreSQL com extensões Supabase | Sem porta publicada |
| `auth` | GoTrue / Supabase Auth | Através do Kong |
| `rest` | PostgREST | Através do Kong |
| `meta` | Metadados usados pelo Studio | Somente rede Docker |
| `kong` | Gateway para Auth e REST | `http://127.0.0.1:8000` |
| `studio` | Painel administrativo do Supabase | `http://127.0.0.1:3001` |
| `app` | Aplicação TanStack Start compilada | Através do Caddy |
| `caddy` | Proxy para aplicação, Kong e Studio | `http://127.0.0.1` |

O healthcheck do PostgreSQL usa `pg_isready`; `auth`, `rest` e `meta` aguardam `service_healthy`. Isso verifica que o banco aceita conexões, não que todas as instruções SQL foram aplicadas corretamente. Confira os logs do `db` após uma inicialização nova.

`Dockerfile` compila a aplicação com `NITRO_PRESET=node-server` e executa `.output/server/index.mjs` na imagem final. `.dockerignore` exclui dependências locais, artefatos, arquivos de ambiente/segredos e documentação do contexto enviado ao Docker. O Caddyfile atual encaminha a porta 80 para a aplicação e define também listeners internos nas portas 8000 (Kong) e 3001 (Studio). O Compose publica Kong e Studio diretamente nessas portas. Embora a porta 443 esteja publicada para o container Caddy, o Caddyfile atual não define um site TLS/domínio; configure e valide HTTPS antes de expor a aplicação em produção.

Para iniciar:

```powershell
docker compose up --build -d
docker compose ps
docker compose logs -f db
```

Para parar sem remover os dados:

```powershell
docker compose down
```

Para remover também os volumes — **apaga o banco e os dados persistidos**:

```powershell
docker compose down --volumes --remove-orphans
```

O `.env` usado pelo Compose precisa fornecer as variáveis referenciadas em `docker-compose.yml`, incluindo `POSTGRES_PASSWORD`, `JWT_SECRET`, `ANON_KEY`, `SERVICE_ROLE_KEY` e `VITE_SUPABASE_URL`. Para login Google, configure também as variáveis `GOOGLE_*`. Não coloque valores reais de segredo no Git. `.env.example` documenta as variáveis Supabase da aplicação, mas não contém todas as variáveis exigidas pelo Compose.

## Desenvolvimento local sem Docker

Requisitos: Node.js 22 (ou versão compatível com as dependências do projeto) e npm.

```powershell
npm install
Copy-Item .env.example .env
```

Edite `.env` com a URL e a chave pública do projeto Supabase que será usado. Para desenvolvimento com o Supabase do Compose, a URL pública deve apontar para o endereço do Kong alcançável pelo navegador, por exemplo `http://127.0.0.1:8000`; a URL do servidor pode usar o nome do serviço Docker (`http://kong:8000`) apenas quando o processo da aplicação também estiver dentro da rede Compose.

Em seguida:

```powershell
npm run dev
```

O `vite.config.ts` atual configura o Vite para `127.0.0.1:8080` e possui um proxy de desenvolvimento para `/~oauth`. A URL que deve ser usada é a exibida pelo Vite. OAuth também exige que as URLs de callback e de retorno sejam autorizadas no GoTrue e no provedor Google.

## Testes, lint e build

```powershell
npm test
npm run lint
npm run build
```

- `npm test`: executa Vitest em modo não interativo.
- `npm run lint`: executa ESLint.
- `npm run build`: compila a aplicação para produção.
- `npm run preview`: inicia a prévia de um build Vite.

Os testes ficam próximos das funcionalidades, como `src/features/calibration/model.test.ts`, ou em `src/test/`.

## Mapa dos diretórios

```text
src/
  components/
    layout/       Shell do workspace e identidade visual
    shared/       Componentes reutilizados, incluindo exportação
    ui/           Componentes de interface reutilizáveis
  features/
    auth/         Login, cadastro e redefinição de senha
    calibration/  Modelo, contexto, demo, consultas e calibrações
    certificates/ Certificados
    dashboard/    Indicadores e visão geral
    exports/      Modelos e geração de relatórios Excel/PDF
    instruments/  Inventário e planejamento
    manual/       Manual técnico
    profile/      Perfil do usuário
    reports/      Histórico e relatórios
  integrations/
    lovable/      Integração de autenticação com Lovable
    supabase/     Clientes, tipos e middlewares Supabase
  lib/            Metadados, utilitários e tratamento de erros
  routes/         Rotas do TanStack Router
  styles.css      CSS global, tokens e temas
drizzle/
  migrations/     SQL versionado do Drizzle (não executado pelo Compose)
init-scripts/
  01-init.sql     Bootstrap SQL do banco local no Compose
```

Relatórios compartilhados são montados em `src/features/exports/reports.ts`. A geração de arquivos está em `generate.ts`; ExcelJS e jsPDF são carregados dinamicamente durante a ação de exportar. O componente `src/components/shared/export-button.tsx` prepara o arquivo e oferece um clique separado para baixá-lo.

## Pontos importantes antes de produção

- Revise a configuração do Compose, do Google OAuth, das URLs públicas e do HTTPS para o domínio real.
- Gere segredos próprios e fortes. Nunca publique `SERVICE_ROLE_KEY`, segredo JWT, senha do banco ou segredo Google.
- `ANON_KEY`/chave publicável pode estar no navegador; ela não é uma chave administrativa. Proteja dados com RLS e valide toda mutação no servidor.
- O arquivo `client.server.ts` usa a chave `service_role`, que contorna RLS. Mantenha esse cliente isolado no servidor e use apenas em rotinas administrativas estritamente controladas.
- Confirme o conteúdo do SQL de inicialização e os logs do banco; um healthcheck verde não prova que tabelas, funções e triggers foram criados.
- O script em `/docker-entrypoint-initdb.d` só roda em volume vazio. Alterações posteriores devem ser migrações aplicadas explicitamente e com backup.
- O Compose fornecido é uma composição enxuta de serviços Supabase; valide requisitos, versões e configurações antes de expô-lo à Internet.
- A configuração do Docker e o ambiente de desenvolvimento Vite têm endereços diferentes. Confirme se cada URL é alcançável pelo navegador ou pelo container que a utiliza.
