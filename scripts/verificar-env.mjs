// npm run env:check — confere o .env SEM mostrar nenhum valor secreto.
import fs from "node:fs";
const arq = process.argv[2] ?? ".env";
if (!fs.existsSync(arq)) { console.log(`❌ ${arq} não existe. Rode: copy .env.example .env`); process.exit(1); }
const env = {}, brutas = {};
for (const l of fs.readFileSync(arq, "utf8").split(/\r?\n/)) {
  if (!l.trim() || l.trim().startsWith("#")) continue;
  const i = l.indexOf("="); if (i < 1) { console.log(`⚠️  linha ignorada (sem "="): ${l.slice(0, 12)}…`); continue; }
  const k = l.slice(0, i).trim(); brutas[k] = l.slice(i + 1); env[k] = brutas[k].trim().replace(/^(["'])(.*)\1$/, "$2"); // valida o conteúdo mesmo se houver aspas (elas geram aviso próprio)
}
let erros = 0, avisos = 0;
const ok = (m) => console.log(`✅ ${m}`), aviso = (m) => { avisos++; console.log(`⚠️  ${m}`); }, erro = (m) => { erros++; console.log(`❌ ${m}`); };
for (const [k, v] of Object.entries(brutas)) {
  if (/^["'].*["']$/.test(v.trim())) aviso(`${k}: remova as aspas do valor`);
  if (v.trim() && v !== v.trim()) aviso(`${k}: há espaço no começo ou no fim`);
  if (/^NEXT_PUBLIC_.*(SECRET|SERVICE|PRIVATE|PASSWORD)/.test(k)) erro(`${k}: segredo NUNCA pode começar com NEXT_PUBLIC_`);
}
function banco(k, porta, pgb) {
  const v = env[k]; if (!v) return erro(`${k} está vazio`);
  if (/\[|\]|SUASENHA|YOUR-PASSWORD|REGIAO|\[SENHA/i.test(v)) return erro(`${k} ainda tem texto de exemplo ([SENHA], REGIAO…)`);
  let u; try { u = new URL(v); } catch { return erro(`${k} não é uma URL válida. Senha com @ # / : ? % precisa ser codificada, ou troque por uma só com letras e números`); }
  if (!/^postgres(ql)?:$/.test(u.protocol)) return erro(`${k} deve começar com postgresql://`);
  if (!u.password) return erro(`${k} está sem senha`);
  if (!u.username.startsWith("postgres.")) aviso(`${k}: no pooler o usuário costuma ser postgres.<código-do-projeto>`);
  if (u.port !== String(porta)) aviso(`${k}: porta ${u.port || "(padrão)"}; o esperado é ${porta}`);
  if (pgb && !u.searchParams.has("pgbouncer")) aviso(`${k}: acrescente ?pgbouncer=true no final`);
  if (!u.searchParams.has("connect_timeout")) aviso(`${k}: acrescente connect_timeout=30 (o padrão de 5 s falha em redes lentas: "Can't reach database server")`);
  ok(`${k} no formato certo (servidor ${u.hostname}, porta ${u.port})`);
}
banco("DATABASE_URL", 6543, true); banco("DIRECT_URL", 5432, false);
if (env.DATABASE_URL && env.DATABASE_URL === env.DIRECT_URL) aviso("DATABASE_URL e DIRECT_URL são iguais; o usual é 6543 (app) e 5432 (Prisma)");
const su = env.NEXT_PUBLIC_SUPABASE_URL;
if (!su) erro("NEXT_PUBLIC_SUPABASE_URL está vazio"); else if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(su)) aviso("NEXT_PUBLIC_SUPABASE_URL: esperado https://<projeto>.supabase.co, sem “/” no final"); else ok("NEXT_PUBLIC_SUPABASE_URL ok");
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!anon) erro("NEXT_PUBLIC_SUPABASE_ANON_KEY está vazio"); else if (!/^(sb_publishable_|eyJ)/.test(anon)) aviso("NEXT_PUBLIC_SUPABASE_ANON_KEY: formato incomum (esperado sb_publishable_… ou eyJ…)"); else ok("NEXT_PUBLIC_SUPABASE_ANON_KEY ok (chave pública)");
const srv = env.SUPABASE_SERVICE_ROLE_KEY;
if (!srv) aviso("SUPABASE_SERVICE_ROLE_KEY vazio: Documentos e exclusão de conta ficarão desativados");
else if (srv === anon) erro("SUPABASE_SERVICE_ROLE_KEY igual à chave pública: use a chave SECRETA (sb_secret_… ou service_role)");
else if (!/^(sb_secret_|eyJ)/.test(srv)) aviso("SUPABASE_SERVICE_ROLE_KEY: formato incomum (esperado sb_secret_… ou eyJ…)"); else ok("SUPABASE_SERVICE_ROLE_KEY ok (SECRETA: nunca compartilhe)");
const site = env.NEXT_PUBLIC_SITE_URL;
if (!site) erro("NEXT_PUBLIC_SITE_URL está vazio"); else if (!/^https?:\/\//.test(site)) erro("NEXT_PUBLIC_SITE_URL deve começar com http:// ou https://"); else if (site.endsWith("/")) aviso("NEXT_PUBLIC_SITE_URL: tire a “/” do final"); else ok(`NEXT_PUBLIC_SITE_URL = ${site}`);
env.DATAJUD_API_KEY ? (env.DATAJUD_API_KEY.length >= 20 ? ok("DATAJUD_API_KEY preenchida") : aviso("DATAJUD_API_KEY parece curta demais")) : aviso("DATAJUD_API_KEY vazia: a consulta de processos não funciona");
const llm = !!(env.LLM_API_KEY && env.LLM_BASE_URL && env.LLM_MODEL), ant = !!(env.ANTHROPIC_API_KEY && env.ANTHROPIC_MODEL);
if ((env.LLM_API_KEY || env.LLM_BASE_URL || env.LLM_MODEL) && !llm) aviso("LLM_*: preencha LLM_API_KEY, LLM_BASE_URL e LLM_MODEL juntos");
if (llm && !/^https:\/\//.test(env.LLM_BASE_URL)) erro("LLM_BASE_URL deve começar com https://");
if ((env.ANTHROPIC_API_KEY || env.ANTHROPIC_MODEL) && !ant) aviso("ANTHROPIC_*: preencha ANTHROPIC_API_KEY e ANTHROPIC_MODEL juntos");
if (llm) ok("IA alternativa (LLM_*) configurada"); if (ant) ok("IA alternativa (Anthropic) configurada");
if (!env.GEMINI_API_KEY) (llm || ant) ? aviso("GEMINI_API_KEY vazia: a IA usará o provedor alternativo") : aviso("Nenhum provedor de IA configurado: a IA não funciona");
else { ok(`GEMINI_API_KEY preenchida (${env.GEMINI_API_KEY.length} caracteres)`); }
env.GEMINI_MODELS ? ok("GEMINI_MODELS definido") : aviso("GEMINI_MODELS vazio: serão usados os modelos padrão");
const tc = (env.TRIAL_PLAN_CODE ?? "").toUpperCase();
if (!tc) aviso("TRIAL_PLAN_CODE vazio: escritórios novos nascem SEM plano (módulos bloqueados até o admin conceder)");
else if (!["START", "PRO", "PREMIUM", "ENTERPRISE"].includes(tc)) erro("TRIAL_PLAN_CODE inválido (use START, PRO, PREMIUM ou ENTERPRISE)");
else if (!(Number(env.TRIAL_DAYS ?? 14) >= 1 && Number(env.TRIAL_DAYS ?? 14) <= 90)) erro("TRIAL_DAYS deve estar entre 1 e 90"); else ok(`Teste grátis: plano ${tc} por ${env.TRIAL_DAYS ?? 14} dias`);
(!env.NEXT_PUBLIC_EMPRESA_NOME || !env.NEXT_PUBLIC_CONTATO_EMAIL) ? aviso("NEXT_PUBLIC_EMPRESA_NOME / NEXT_PUBLIC_CONTATO_EMAIL vazios: preencha ANTES de publicar (aparecem na Política de Privacidade)") : ok("Dados da empresa preenchidos");
(!!env.RESEND_API_KEY !== !!env.EMAIL_FROM) ? aviso("RESEND_API_KEY e EMAIL_FROM: preencha os dois ou nenhum") : ok(env.RESEND_API_KEY ? "E-mail de convites configurado" : "E-mail de convites desligado (o convite gera só o link)");
const gi = fs.existsSync(".gitignore") ? fs.readFileSync(".gitignore", "utf8") : "";
/^\.env$/m.test(gi) ? ok(".env está no .gitignore") : erro(".env NÃO está no .gitignore: risco de vazar segredos");
console.log(`\n${erros ? `${erros} erro(s)` : "Sem erros"}${avisos ? `, ${avisos} aviso(s)` : ""}.`);
process.exit(erros ? 1 : 0);
