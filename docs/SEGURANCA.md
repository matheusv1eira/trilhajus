# Auditoria de segurança — checklist de 21 itens
Legenda: ✅ feito e conferido no código · ⚠️ parcial ou depende de você · ⏳ ainda não se aplica (módulo não existe) · ❌ falta.
"Conferido" = verificado por leitura/busca no código e por testes automáticos (`npm test`). Os testes só valem depois de rodados na sua máquina.

| # | Item | Estado | Evidência / o que falta |
|---|---|---|---|
| 1 | Chave de API protegida | ✅ | Gemini e DataJud só no servidor (`app/api/ia`, `lib/actions`). Nenhuma `NEXT_PUBLIC_` guarda segredo (teste). |
| 2 | .env nunca exposto | ✅ | `.gitignore` bloqueia `.env*`; `/.env` não é servido (`npm run teste:estranho`). |
| 3 | Nada de senha no código | ✅ | Teste varre chaves e URLs com senha. ⚠️ A senha do banco foi colada em conversa: **redefina-a** no Supabase. |
| 4 | Login de verdade | ✅ | Supabase Auth (e-mail/senha, confirmação, recuperação). |
| 5 | Permissão no servidor | ✅ | `requireLawyer/requireCivil/requirePermission` em páginas e ações; layout sozinho não é a proteção. |
| 6 | Não confia no ID da tela | ✅ | officeId/role/tipo de conta vêm do banco; remoção filtra por `ownerId`; acompanhar rebusca no DataJud. |
| 7 | Cada um só vê o seu | ✅ | Filtro por dono/escritório + `forOffice()` para as tabelas de escritório. |
| 8 | Banco travado | ⚠️ | `prisma/sql/rls.sql` pronto; **você precisa rodá-lo** e conferir no painel que as tabelas mostram RLS ativo. Manter a Data API do Supabase desligada. |
| 9 | Firebase/Supabase/Storage | ✅ | Bucket PRIVADO, caminho por escritório (`officeId/…`) ou conta (`civil/<id>/…`), URL assinada de 60 s, chave de serviço só no servidor. ⚠️ Você precisa criar o bucket privado “documentos”. |
| 10 | Admin protegido | ✅ | Login próprio em /admin/login, 404 para quem não é admin, admin só por SQL, auditoria de ações. ⚠️ Falta verificação em dois passos (MFA): recomendada antes de produção. |
| 11 | Debug desligado | ✅ | Sem `console.*`; detalhes técnicos só fora de produção. ⚠️ Teste com `npm run build && npm start`. |
| 12 | Erro sem detalhe | ✅ | Em produção, IA e DataJud devolvem mensagem genérica; login/cadastro não revelam se o e-mail existe. |
| 13 | Valida tudo no servidor | ✅ | Zod em ações e rotas (cadastro, login, consulta, IA, convite, remoção). |
| 14 | Limpa o que o usuário manda | ✅ | React escapa a saída; proibido `dangerouslySetInnerHTML`/`eval` (teste); limites de tamanho. |
| 15 | Upload protegido | ✅ | Tamanho, extensão (sem brecha de prototype) e conteúdo conferidos; nome gerado; bucket privado; testes em `tests/upload.test.ts`. Sem varredura antivírus. |
| 16 | Sem injeção de SQL | ✅ | Só Prisma (parametrizado); SQL cru proibido por teste. |
| 17 | Limite de tentativas | ⚠️ | Login (5/15 min por e-mail+IP), cadastro (5/h), recuperação (3/h), IA e consulta. **Em memória**: em produção com várias instâncias, trocar por Redis/Upstash. |
| 18 | Git sem senha vazada | ✅ | `.gitignore` + teste de segredos. ⚠️ Se algum dia um `.env` foi commitado, o histórico precisa ser limpo e as chaves trocadas. |
| 19 | Headers e CORS | ⚠️ | CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, HSTS (produção). CORS: nenhum cabeçalho aberto + checagem de Origin em `/api/ia`. A CSP permite scripts inline (exigência do Next sem nonces): endurecer depois. |
| 20 | Testa como um estranho | ⚠️ | `npm run teste:estranho` (com o servidor ligado). Ainda não foi executado. |
| 21 | Auditoria completa | ⚠️ | Esta auditoria cobre o código atual. Não substitui teste de invasão profissional: **faça antes de receber dados reais de clientes**. Também pendente: `npm audit` (9 alertas) e Next 14 → versão suportada. |

## Antes de ir para produção
1. Redefinir a senha do banco; conferir RLS ativo em todas as tabelas.
2. Variáveis de ambiente apenas no painel da hospedagem (nunca no repositório).
3. `npm run build && npm start`, depois `npm run teste:estranho` com `BASE_URL` do ambiente.
4. Trocar o limitador em memória por Redis/Upstash.
5. Política de privacidade e termos (LGPD) publicados; processo de resposta a incidentes definido.

## Dependências (npm audit --omit=dev, dezembro/2026)
- **Next.js 14.2.x — CRÍTICO.** Correção só na linha 16 (migração grande). Mitigações aplicadas: otimizador de imagens desligado e bloqueado; autorização dentro de cada ação. **Atualizar antes de produção:** `docs/ATUALIZAR-NEXT.md`.
- PostCSS (cópia interna do Next, alto): vem junto com a atualização do Next; nosso CSS é próprio, sem entrada de terceiros.
- Zod < 4.6.6 (alto, memória com coleções enormes): corpo da rota de IA limitado a 100 KB; migrar para Zod 4 junto com o Next.
- Os alertas “extras” de `npm audit` sem `--omit=dev` são de ferramentas de desenvolvimento (testes) e não vão para produção.
