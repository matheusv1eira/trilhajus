# Atualizar o Next.js (14 → versão corrigida) — fazer ANTES de ir para produção
`npm audit --omit=dev` aponta o Next.js 14.2.x como **crítico** (vários avisos: negação de serviço em Server Actions/RSC, cache poisoning, execução remota no otimizador de imagens, entre outros). **Todas as versões 14 e 15 estão na faixa afetada; a correção está na linha 16.** Isso é uma atualização grande (major): faça com calma, numa cópia.

## O que já foi mitigado sem atualizar
- Otimizador de imagens desligado (`images.unoptimized`) e `/_next/image` bloqueado no middleware (o projeto não usa `next/image`).
- Todas as Server Actions e rotas validam sessão e permissão por dentro (nenhuma depende só de “esconder” o endpoint).
- Corpo máximo na rota de IA; sem `rewrites`, sem servidor customizado, sem i18n, sem nonces de CSP (vários avisos não se aplicam).
**Mas isso NÃO substitui atualizar.** Regras até lá: use só em desenvolvimento/testes, não publique com dados reais, não hospede em servidor Windows nem exponha o `npm run dev` à internet.

## Passo a passo (numa cópia da pasta)
1. Copie a pasta inteira (backup). Confira `node -v` (o Next 16 exige Node 20.9 ou superior).
2. `npm install next@latest react@latest react-dom@latest zod@latest`
3. `npm install -D @types/react@latest @types/react-dom@latest`
4. `npm run typecheck` e envie a saída. Erros esperados e como resolver:
   - `cookies()` / `headers()` agora são assíncronos → `await cookies()`; `supabaseServer()` passa a ser `async` (todos os chamadores usam `await`).
   - `params` e `searchParams` das páginas viram `Promise` → `const { id } = await params`.
   - `useFormState` (react-dom) → `useActionState` (react).
   - `middleware.ts` → `proxy.ts` (função `proxy`), se o Next acusar a renomeação.
   - Zod 4: `errorMap` (já ajustado), `.uuid()` mais rígido, mensagens de erro.
5. `npm test`, `npm run build`, `npm run dev` e repita os testes manuais (login, cadastro, prazos, IA, documentos, admin).
6. `npm audit --omit=dev` deve zerar os avisos do Next/PostCSS/Zod.
Se der erro em qualquer passo, cole só a primeira mensagem (sem segredos) e eu corrijo.
