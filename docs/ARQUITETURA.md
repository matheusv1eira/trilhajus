# TrilhaJus — Arquitetura

## Mapa de pastas
```
app/
  page.tsx                  Landing pública
  (auth)/                   login, cadastro, esqueci/redefinir senha + actions.ts (use server)
  auth/callback/            retorno dos e-mails do Supabase
  dashboard/                ÁREA DO ADVOGADO  (layout com requireUser + AppShell)
    processos/ ia/assistente/ ...  um diretório por item de lib/navigation.ts
  minha-area/               ÁREA DA PESSOA CIVIL (layout com requireCivil + AppShell)
  api/ia/                   rota da IA (Gemini), só servidor
components/
  ui/                       kit: PageHeader, StatCard, EmptyState, StatusBadge, Skeleton, DataTable, Modal, Proximamente
  layout/app-shell.tsx      sidebar (grupos, recolher, gaveta mobile) usada nas duas áreas
  features/<modulo>/        componentes de um módulo (processos, ia)
  auth/ brand/ marketing/   tela de acesso, logo, efeitos da landing
lib/
  navigation.ts             FONTE ÚNICA do menu (rota, ícone, permissão, etapa)
  auth.ts                   requireUser/requireLawyer/requirePermission/requireCivil
  permissions.ts            matriz cargo × permissão (+ grant/deny por usuário)
  db.ts                     Prisma + forOffice(officeId) (filtro automático por escritório)
  cnj.ts net.ts plans.ts    número CNJ/tribunais, rede IPv4, vitrine de planos
  actions/ validation/ supabase/
prisma/  schema.prisma  sql/rls.sql
public/images/{hero,ia}     imagens servidas (ver public/images/README.md)
design/originais/           arquivos originais (com fundo xadrez), não servidos
scripts/diag.mjs            npm run diag (rede + modelos Gemini)
tests/                      vitest
docs/                       esta pasta
```

## Regras (valem para todo código novo)
1. **Dois mundos separados**: `/advogado/dashboard/*` (advogado) e `/minha-area/*` (pessoa civil). O tipo de conta vem do BANCO, nunca de metadados do usuário.
2. **Toda página e toda Server Action** chama `requireLawyer(perm)`, `requirePermission(perm)` ou `requireCivil()`. Layout sozinho não protege ação de servidor.
3. **Dados de escritório** só via `forOffice(ctx.officeId)` ou com `officeId` no `where`. Nunca confie em id vindo do cliente.
4. **Arquivos `"use server"`** exportam apenas `async function` e tipos (há teste que reprova o resto). Schemas Zod ficam em `lib/validation/`.
5. **Menu novo** = item em `lib/navigation.ts` + `app<href>/page.tsx` (há teste que exige a página). Módulo sem implementação usa `<Proximamente href=... />`, nunca dados falsos.
6. **Sem dado inventado**: números de painel vêm do banco/DataJud; IA nunca cita lei ou julgado sem fonte; prazos são sempre "conferir".
7. Imagens novas: `public/images/<uso>/`, original em `design/originais/`, registro em `public/images/README.md`.

## Banco
- Estrutura: `npx prisma db push` (lê `prisma/schema.prisma`; não apaga dados sem avisar).
- Segurança: `prisma/sql/rls.sql` no SQL Editor do Supabase (idempotente).
- `Process`, `Appointment`, `FinancialEntry` são tabelas legadas mantidas sem uso (nenhum dado perdido); processos hoje = `TrackedProcess` (DataJud). `CivilProcess/Document/Reminder/AiConversation` já existem no schema para a Etapa 3.

## Estado dos módulos
| Área | Pronto |
|---|---|
| Advogado | Dashboard (dados reais), Processos (DataJud), Clientes, Publicações, Prazos (+feriados), Agenda, Tarefas, Assistente IA, Pesquisa, Petições, Análise, Documentos (Storage privado), Contratos, Financeiro, Relatórios (+CSV), Equipe, Perfil, Planos |
| Pessoa civil | Painel, Consultar/Acompanhar, Glossário e Guias, Assistente IA · em breve: Documentos, Lembretes, Perfil (Etapa 3) |
| Admin da plataforma | Visão geral, Escritórios, Planos (preço e recursos), Auditoria, Sistema, Administradores |

## Variáveis de ambiente (.env)
DATABASE_URL, DIRECT_URL, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SITE_URL, DATAJUD_API_KEY, GEMINI_API_KEY, GEMINI_MODELS. Nunca use NEXT_PUBLIC_ em segredo.

## Planos e acesso por recurso
- Cada item pago do menu declara `recurso` em `lib/navigation.ts` (chaves em `lib/features.ts`). Dashboard, Perfil e Planos nunca são bloqueados.
- O que cada plano libera mora no banco: `Plan.limits.features` (seed em `prisma/sql/planos.sql`). Sem assinatura ativa (ACTIVE/TRIAL dentro da validade) = nenhum recurso pago.
- Bloqueio no SERVIDOR: `requireRecurso()` nas páginas, checagem em `/api/ia` e nas ações de consulta. O cadeado no menu é só indicação.
- Pessoa civil não depende de plano.
- Concessão de plano: pagamento (Etapa 7, não implementado) ou SQL manual (`planos.sql`). Em desenvolvimento há "Ativar em modo teste" na página de Planos (desligado em produção).


## Cadastros genéricos (lib/crud)
Clientes, Tarefas, Agenda, Publicações, Contratos e Financeiro usam UM motor: `lib/crud/modulos.ts` (registro, fonte da verdade no servidor) + `engine.ts` (validação Zod) + `actions.ts` (salvar/excluir/ações, sempre via `forOffice`) + `components/crud/*`. Para criar um cadastro novo: adicionar o módulo ao registro e uma `page.tsx` com `<CrudPagina chave="..." />`.

## Admin da plataforma (/admin)
- Login PRÓPRIO em `/admin/login` (separado do login dos advogados; mensagem de erro única, 4 tentativas/15 min, ação registrada). Painel em `app/admin/(painel)/*`, protegido por `requirePlatformAdmin()` em layout e páginas: não logado → login do admin; logado e não admin → 404.
- Admin = linha na tabela `PlatformAdmin`, inserida SÓ por SQL (`prisma/sql/criar-admin-plataforma.sql`). Não há tela para virar admin.
- Vê apenas metadados (escritórios, nº de usuários, plano). Toda ação (login, conceder/remover plano, editar plano) vai para `AdminAudit`.
- Diferente do cargo `ADMIN` de um escritório, que administra só o próprio escritório.

## Documentos (Storage)
Bucket PRIVADO `documentos` no Supabase + `SUPABASE_SERVICE_ROLE_KEY` (secreta, só servidor). Upload: até 4 MB (limite de corpo de requisição da Vercel; para arquivos maiores, o próximo passo é enviar direto ao Storage com URL assinada), extensão + assinatura do arquivo conferidas, caminho `officeId/uuid.ext`; download por URL assinada de 60 s.

## Atualizar o banco (duas formas equivalentes)
- Normal: `npx prisma db push`. Se a conexão local falhar (P1001/P1017): SQL Editor → `prisma/sql/atualizar-banco-completo.sql` (idempotente) → `prisma/sql/rls.sql` → `prisma/sql/planos.sql`; depois `npx prisma generate`.

## Reconhecimento de processos pela OAB (DJEN)
- Fonte: **DJEN** (Diário de Justiça Eletrônico Nacional, CNJ), API pública sem chave: `comunicaapi.pje.jus.br/api/v1/comunicacao` filtrada por número e UF da OAB (`lib/djen.ts`). O DataJud **não** traz advogados, por isso não serve para isso.
- Fluxo: Perfil (OAB com UF) → Processos → **Sincronizar com o DJEN** (`lib/actions/oab.ts`): grava as comunicações em **Publicações** (sem duplicar, por `externalId`) e cria os processos em **Meus processos** (`origem = OAB`); depois **Completar no DataJud** traz classe, órgão e movimentações, 4 por vez.
- Limites (assumidos e mostrados na tela): só aparecem processos com publicação/intimação à OAB no período escolhido (até 1 ano); segredo de justiça e intimações por outros meios podem faltar; o CNJ limita requisições (~20 por janela) e pode recusar acessos de fora do Brasil, por isso `vercel.json` fixa a região `gru1` (São Paulo). A OAB informada não é verificada (os dados são públicos).
- Os nomes dos campos da resposta são tratados de forma tolerante (`normalizarComunicacao`); se o CNJ mudar o formato, ajustar só esse arquivo.

## Dashboard do advogado
`lib/dashboard.ts` (dados) + `lib/dashboard-calc.ts` (cálculos puros, testados) + `app/advogado/dashboard/page.tsx`. Mostra só módulos liberados pelo plano e pelo cargo; cabeçalho com saudação e atalhos, primeiros passos, central de alertas por gravidade, “Hoje”, indicadores por tema, gráficos e últimas movimentações.
