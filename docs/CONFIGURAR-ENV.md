# Configurar o .env — passo a passo
O `.env` guarda as chaves do sistema. Regras de ouro: **uma variável por linha, sem aspas, sem espaços, nunca no Git, nunca colado em conversa, e reinicie o `npm run dev` depois de editar.**
Depois de preencher, rode `npm run env:check`: ele diz o que está certo/errado **sem mostrar nenhum valor**.

## 0. Criar o arquivo
```
copy .env.example .env
```
(`.env.example` é só o modelo, sem segredos. O arquivo que vale é o `.env`.)

## 1. Banco de dados — DATABASE_URL e DIRECT_URL
1. Supabase → seu projeto → botão **Connect** (topo) → aba **ORMs** → **Prisma**.
2. Copie as duas linhas que aparecem. Elas têm o formato:
   - `DATABASE_URL`: `postgresql://postgres.<projeto>:[SENHA]@aws-…pooler.supabase.com:6543/postgres?pgbouncer=true`
   - `DIRECT_URL`: `postgresql://postgres.<projeto>:[SENHA]@aws-…pooler.supabase.com:5432/postgres`
3. Troque `[SENHA]` pela senha do banco (sem os colchetes). Se não lembra: Project Settings → **Database** → *Reset database password*.
4. Use senha só com **letras e números** (símbolos como `@ # / : ? %` quebram a URL).
5. O usuário tem de ser `postgres.<código-do-projeto>` (com o ponto), e **nunca** use o endereço `db.<projeto>.supabase.co` (só IPv6; dá erro P1001).

## 2. Supabase — URL e chaves
Project Settings → **API Keys** (ou **API**):
| Variável | De onde vem | É secreta? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | *Project URL* (`https://<projeto>.supabase.co`) | não |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | chave **publishable** (`sb_publishable_…`) ou *anon* | não (feita para o navegador) |
| `SUPABASE_SERVICE_ROLE_KEY` | chave **secret** (`sb_secret_…`) ou *service_role* | **SIM — poder total sobre o banco** |

A chave secreta só é necessária para **Documentos** e **excluir conta**. Nunca a coloque em `NEXT_PUBLIC_…`.

## 3. Endereço do site — NEXT_PUBLIC_SITE_URL
- No seu computador: `http://localhost:3000`
- Em produção: `https://seu-dominio.com.br` (sem “/” no final)
- No Supabase → Authentication → URL Configuration: Site URL igual a este valor e Redirect URLs com `<valor>/**`.

## 4. DataJud — DATAJUD_API_KEY
Copie a **chave pública vigente** em https://datajud-wiki.cnj.jus.br/api-publica/acesso (o CNJ pode trocá-la; se a consulta passar a dar “chave recusada”, copie a nova).

## 5. IA — GEMINI_API_KEY e GEMINI_MODELS
1. https://aistudio.google.com/apikey → *Create API key* (plano gratuito).
2. Cole em `GEMINI_API_KEY`.
3. Rode `npm run diag`: ele lista os modelos que a sua chave enxerga e **testa uma geração de verdade**. Ajuste `GEMINI_MODELS` com os que aparecerem ✅ (separados por vírgula, em ordem de preferência).
4. Lembrete: no plano gratuito do Google o conteúdo pode ser usado para melhorar produtos deles. Não envie dados sigilosos.

### 5.1 IA reserva (recomendado)
Se a chave do Gemini falhar (projeto suspenso, cota, instabilidade), o TrilhaJus tenta o próximo provedor configurado:
- **Compatível com OpenAI**: `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL` (os 3). Serve para OpenAI, Groq, OpenRouter, Together, Mistral etc. Veja no site do provedor se há plano gratuito e qual o nome exato do modelo.
- **Anthropic (Claude)**: `ANTHROPIC_API_KEY` e `ANTHROPIC_MODEL` (pago).
- `IA_PROVEDORES` define a ordem. Teste com `npm run diag`.
Atenção à privacidade: cada provedor tem regras próprias sobre uso do conteúdo; não envie dados sigilosos.

## 6. Regras do negócio
- `TRIAL_PLAN_CODE` / `TRIAL_DAYS`: teste grátis dos escritórios novos (padrão PRO por 14 dias). Vazio = sem teste (o admin concede planos em `/admin`).
- `NEXT_PUBLIC_EMPRESA_NOME` e `NEXT_PUBLIC_CONTATO_EMAIL`: aparecem na Política de Privacidade. Preencha antes de publicar.

## 7. E-mail de convites (opcional)
Crie conta no Resend, gere `RESEND_API_KEY` e defina `EMAIL_FROM` (remetente verificado). Preencha os dois ou nenhum.

## 8. Conferir e subir
```
npm run env:check
npx prisma validate
npm run dev
```
Em produção (Vercel) as mesmas variáveis vão em Project → Settings → Environment Variables — **não** envie o arquivo `.env`.

## Se uma chave vazou (colada em chat, e-mail, print, Git…)
Considere-a comprometida e **troque agora**:
1. **Senha do banco**: Supabase → Project Settings → Database → *Reset database password* → atualize `DATABASE_URL` e `DIRECT_URL`.
2. **Chave secreta do Supabase**: Project Settings → API Keys → crie uma nova *secret key*, atualize o `.env` e **apague a antiga**.
3. **Chave do Gemini**: aistudio.google.com/apikey → apague a chave e crie outra.
4. Chaves públicas (URL, publishable) e a chave pública do DataJud não precisam de troca.
5. Reinicie o servidor e rode `npm run env:check`.
Se precisar de ajuda, envie **a saída do `npm run env:check`** (ela não mostra valores), nunca o `.env`.

## Erros comuns
| Sintoma | Causa provável |
|---|---|
| `Can't reach database server at …:6543` (logo após o login, tela de erro) | o Prisma não conseguiu abrir conexão com o banco. (1) Acrescente `&connect_timeout=30&pool_timeout=30` em `DATABASE_URL` e `?connect_timeout=30` em `DIRECT_URL` (o padrão de 5 s é curto para redes lentas); (2) rode `npm run diag`: a seção “Banco de dados” mostra se a porta responde; (3) se a 6543 falha e a 5432 responde, use temporariamente a URL da 5432 (sem `pgbouncer`) em `DATABASE_URL`; (4) se as duas falham: VPN/antivírus/firewall, teste no hotspot do celular, ou re-copie as strings em Connect (o servidor do pooler pode ter mudado) |
| `P1001 Can't reach database` | usou `db.<projeto>.supabase.co`, projeto pausado ou rede bloqueando a porta |
| `P1000` / autenticação | senha errada ou com caractere especial |
| `AuthRetryableFetchError: fetch failed`, login/cadastro com 10–20 s de demora, “Failed to fetch” | o servidor não alcança o Supabase, em geral por **IPv6** na sua rede. O projeto já força IPv4 (`npm run dev` usa a opção e há `instrumentation.ts`). Se persistir: rode `npm run diag` (linha “Supabase Auth”), confira se o projeto não está **pausado** (painel do Supabase), desligue VPN e, se quiser, torne permanente para o Windows: `setx NODE_OPTIONS "--dns-result-order=ipv4first"` e abra um terminal novo |
| Cadastro de teste não entra | com “Confirm email” ligado, e-mails falsos (ex.: teste2@gmail.com) nunca confirmam. Para testar: Supabase → Authentication → Sign In / Providers → Email → desligue “Confirm email” (religue antes de publicar). O envio de e-mails no plano gratuito também tem limite por hora |
| `Consumer … has been suspended` (HTTP 403) | o Google **suspendeu o projeto** dono da chave (comum após a chave ser exposta ou por regra da conta). Crie a chave em **outro projeto** (AI Studio → Create API key → novo projeto) ou configure uma IA reserva (5.1). Se o novo projeto também for suspenso, veja os e-mails/avisos da sua conta Google Cloud |
| “Chave do Gemini recusada” (HTTP 401/403) | chave apagada, restrita ou de projeto sem acesso à API. O AI Studio hoje gera chaves que começam com `AQ.` (isso é normal). Crie outra em aistudio.google.com/apikey, salve o `.env` e **reinicie** o `npm run dev` |
| IA responde 502 | chave inválida, modelo inexistente ou cota; rode `npm run diag` |
| “Chave do DataJud recusada” | o CNJ trocou a chave; copie a nova |
| Documentos pedem configuração | falta `SUPABASE_SERVICE_ROLE_KEY` ou o bucket privado `documentos` |
| Link do e-mail não volta ao site | Site URL/Redirect URLs do Supabase diferentes de `NEXT_PUBLIC_SITE_URL` |
