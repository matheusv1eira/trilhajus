# CONTINUIDADE — TrilhaJus
Leia `docs/ARQUITETURA.md`, `docs/SEGURANCA.md` e `docs/IMPLANTACAO.md`.

## Concluído (escrito; NÃO executado no ambiente do assistente)
- Advogado: Dashboard real, Processos (DataJud + vínculo com cliente, etiquetas, notas), Clientes, Publicações (→ tarefa), Prazos (+feriados), Agenda (+calendário mensal), Tarefas, Assistente IA (histórico e conversas anteriores), Pesquisa, Petições, Análise, Documentos, Contratos, Financeiro, Relatórios (CSV), Equipe (convite por link e e-mail opcional), Perfil, Planos.
- Pessoa civil: Painel, Consultar/Acompanhar, detalhe do processo com “Explicar com IA”, Glossário, Assistente IA com histórico, Documentos, Lembretes, Perfil (exportar e excluir dados).
- Admin da plataforma: login separado, visão geral, escritórios, planos editáveis, auditoria, sistema, administradores.
- Teste grátis configurável, Termos e Privacidade (texto-base), páginas de erro/404/loading, robots, /api/health.
- Segurança: checklist de 21 itens, testes de segredos, upload, admin, civil, CRUD, prazos.

## A verificar na máquina do usuário
`npx prisma validate` · banco (db push OU SQLs) · `rls.sql` · `planos.sql` · `npm test` · `npm run typecheck` · `npm run build` · `npm run teste:estranho`. Erros prováveis: tipos do Prisma/forOffice e de componentes novos.

## BLOQUEIO para produção
Atualizar o Next.js (crítico no npm audit): `docs/ATUALIZAR-NEXT.md`.

## Novo: OAB e dashboard
Reconhecimento por OAB via DJEN, processos com busca/filtro, dashboard reescrito. **Rodar de novo `prisma/sql/atualizar-banco-completo.sql` (ou `npx prisma db push`)** para as colunas novas (`User.oabSyncedAt`, `Publication.externalId`, `TrackedProcess.origem`). Agendamento diário automático da sincronização: pendente (precisa de cron + CRON_SECRET).

## Pendente (depende de decisões/contas externas)
Cobrança (Stripe/Mercado Pago + webhooks), MFA do admin, limitador de tentativas em Redis, Kanban de tarefas, leitura automática de publicações, exportação DOCX/PDF nativa (hoje .doc via HTML), revisão jurídica dos textos legais, `npm audit` e atualização do Next 14, teste de invasão.
