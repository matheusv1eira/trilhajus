# TrilhaJus — Gestão Jurídica Inteligente
Next.js 14 · TypeScript · Tailwind · Prisma · Supabase. Arquitetura e regras: `docs/ARQUITETURA.md` · Segurança: `docs/SEGURANCA.md` · Estado e pendências: `CONTINUIDADE_TRILHAJUS.md`.

## Instalar
1. `copy .env.example .env` e preencha (Supabase, DATAJUD_API_KEY, GEMINI_API_KEY, GEMINI_MODELS; SUPABASE_SERVICE_ROLE_KEY só para Documentos).
2. `npm install`
3. Banco: `npx prisma db push` (ou, se a conexão falhar, os SQL de `prisma/sql/`, ver docs/ARQUITETURA.md). Depois rode no SQL Editor: `rls.sql` e `planos.sql`.
4. `npm test` · `npm run typecheck` · `npm run dev` → http://localhost:3000

## Endereços
- Site e login dos advogados/pessoa civil: `/` e `/login` · Advogado: `/advogado/dashboard` · Pessoa civil: `/minha-area`
- **Admin da plataforma: `/admin/login`** (login separado)

## Criar o administrador da plataforma
1. Supabase → Authentication → Users → **Add user** → e-mail + senha forte, marque "Auto confirm user".
2. SQL Editor → abra `prisma/sql/criar-admin-plataforma.sql`, troque `SEU_EMAIL_AQUI` pelo e-mail e rode.
3. Acesse http://localhost:3000/admin/login.
Nunca compartilhe essa senha nem a coloque no código ou no Git.

## Configurar o .env
Passo a passo: `docs/CONFIGURAR-ENV.md` · conferir sem expor segredos: `npm run env:check`.

## Colocar no ar
Passo a passo completo: `docs/IMPLANTACAO.md`.

## Comandos úteis
`npm run diag` (rede e modelos Gemini) · `npm run teste:estranho` (testa o app como visitante sem login; servidor ligado)
