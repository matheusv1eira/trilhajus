# Implantação em produção (Vercel + Supabase)
Siga na ordem. Marque cada item.

> ⛔ **Antes de publicar com dados reais:** atualize o Next.js (aviso crítico do `npm audit`). Veja `docs/ATUALIZAR-NEXT.md`.

## 1. Supabase
- [ ] Projeto criado na região mais próxima dos usuários.
- [ ] Authentication → URL Configuration: **Site URL** = seu domínio (https://…); **Redirect URLs** = `https://SEU-DOMINIO/**`.
- [ ] Authentication → Email: **Confirm email ligado**. Recomendado: configurar **SMTP próprio** (o e-mail padrão do Supabase tem limite baixo e serve só para testes).
- [ ] Database → **Data API desligada** (o app acessa o banco pelo servidor).
- [ ] SQL Editor, nesta ordem: `prisma/sql/atualizar-banco-completo.sql` (ou `npx prisma db push` de um computador com acesso) → `prisma/sql/rls.sql` → `prisma/sql/planos.sql`.
- [ ] Table Editor: todas as tabelas mostram **RLS ativo**.
- [ ] Storage → New bucket **documentos**, **PRIVADO**.
- [ ] Backups: confira no seu plano do Supabase o que está incluído e, se necessário, agende exportações próprias. Teste uma restauração.

## 2. Variáveis de ambiente (painel da Vercel, nunca no Git)
| Variável | Observação |
|---|---|
| DATABASE_URL, DIRECT_URL | strings do Supabase (pooler) |
| NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY | públicas por natureza |
| SUPABASE_SERVICE_ROLE_KEY | **SECRETA**: documentos e exclusão de conta |
| NEXT_PUBLIC_SITE_URL | https://seu-dominio |
| DATAJUD_API_KEY | chave pública vigente do CNJ (pode mudar) |
| GEMINI_API_KEY, GEMINI_MODELS | IA gratuita (confira o modelo vigente) |
| TRIAL_PLAN_CODE, TRIAL_DAYS | teste grátis dos escritórios novos (vazio = desligado) |
| NEXT_PUBLIC_EMPRESA_NOME, NEXT_PUBLIC_CONTATO_EMAIL | aparecem em Termos e Privacidade |
| RESEND_API_KEY, EMAIL_FROM | opcional: e-mail de convites |

## 3. Vercel
- [ ] Importar o repositório (sem `.env` dentro). Build: `npm run build`. Use Node 20 ou superior.
- [ ] Rotas de IA pedem até 60 s: confira o limite de duração do seu plano da Vercel.
- [ ] Região das funções: `vercel.json` fixa **gru1 (São Paulo)**, necessária porque o DJEN/CNJ pode recusar acessos de fora do Brasil. Confirme se o seu plano da Vercel permite escolher a região.
- [ ] Domínio próprio + HTTPS (automático). O app envia HSTS em produção.

## 4. Primeiro acesso
- [ ] Criar o administrador: Supabase → Authentication → Add user; depois `prisma/sql/criar-admin-plataforma.sql`. Entrar em `/admin/login`.
- [ ] Em **Admin → Planos**, defina preços e recursos de cada plano.
- [ ] Revisar **Termos de Uso** e **Política de Privacidade** com um advogado (`lib/legal.ts` é texto-base) e preencher empresa/contato.
- [ ] Criar uma conta de advogado de teste, conferir o teste grátis, criar cliente, tarefa, prazo; criar conta de pessoa civil e testar o isolamento.

## 5. Verificação
- [ ] `GET /api/health` responde `{"ok":true}` (use em monitoramento).
- [ ] `BASE_URL=https://seu-dominio npm run teste:estranho`
- [ ] Trocar qualquer chave/senha que já tenha sido colada em conversa ou arquivo.
- [ ] `npm audit` revisado e Next.js atualizado para a versão suportada mais recente que o projeto aceitar.

## 6. Ainda não incluído (decisões suas)
Cobrança online (Stripe/Mercado Pago), MFA do admin, limitador de tentativas compartilhado (Redis/Upstash), teste de invasão profissional.
