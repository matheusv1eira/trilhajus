// npm run diag — testa a rede do Node até Google/DataJud e lista os modelos Gemini da sua chave.
import dns from "node:dns"; import fs from "node:fs";
for (const l of fs.readFileSync(".env", "utf8").split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ""); }
console.log("Node", process.version);
async function t(nome, url, init = {}) {
  const t0 = Date.now();
  try { const r = await fetch(url, { ...init, signal: AbortSignal.timeout(15000) }); console.log(`${nome}: HTTP ${r.status} em ${Date.now() - t0}ms`); return r; }
  catch (e) { console.log(`${nome}: FALHOU (${e.name}${e.cause?.code ? " / " + e.cause.code : ""}) em ${Date.now() - t0}ms`); }
}
for (const ordem of ["verbatim", "ipv4first"]) {
  dns.setDefaultResultOrder(ordem); console.log("\n== DNS:", ordem);
  await t("Google", "https://generativelanguage.googleapis.com/"); await t("DataJud", "https://api-publica.datajud.cnj.jus.br/");
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) await t("Supabase Auth", `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/health`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "" } });
}
const key = process.env.GEMINI_API_KEY;
if (!key) console.log("\nGEMINI_API_KEY ausente no .env");
else {
  const r = await t("\nListModels", "https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": key } });
  if (r?.ok) { const j = await r.json(); console.log("Modelos 'flash' com generateContent:\n" + (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => m.name.replace("models/", "")).filter((n) => /flash/.test(n)).join("\n")); }
}

if (key) { // testa uma geração de verdade com cada modelo configurado (a chave nunca é impressa)
  for (const m of (process.env.GEMINI_MODELS || "gemini-2.5-flash").split(",").map((x) => x.trim()).filter(Boolean)) {
    const t0 = Date.now();
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: "Responda apenas: OK" }] }], generationConfig: { maxOutputTokens: 20 } }), signal: AbortSignal.timeout(20000) });
      const j = await r.json().catch(() => ({}));
      console.log(`Geração com ${m}: HTTP ${r.status} em ${Date.now() - t0}ms${r.ok ? " ✅" : " ❌ " + (j.error?.message ?? "")}`);
    } catch (e) { console.log(`Geração com ${m}: FALHOU (${e.name}${e.cause?.code ? " / " + e.cause.code : ""})`); }
  }
}

const e = process.env;
if (e.LLM_API_KEY && e.LLM_BASE_URL && e.LLM_MODEL) {
  const t0 = Date.now();
  try { const r = await fetch(`${e.LLM_BASE_URL.replace(/\/+$/, "")}/chat/completions`, { method: "POST", headers: { Authorization: `Bearer ${e.LLM_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: e.LLM_MODEL, messages: [{ role: "user", content: "Responda apenas: OK" }], max_tokens: 20 }), signal: AbortSignal.timeout(20000) }); const j = await r.json().catch(() => ({})); console.log(`IA alternativa (LLM_*): HTTP ${r.status} em ${Date.now() - t0}ms${r.ok ? " ✅" : " ❌ " + (j.error?.message ?? "")}`); }
  catch (x) { console.log(`IA alternativa (LLM_*): FALHOU (${x.name}${x.cause?.code ? " / " + x.cause.code : ""})`); }
}
if (e.ANTHROPIC_API_KEY && e.ANTHROPIC_MODEL) {
  const t0 = Date.now();
  try { const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": e.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "Content-Type": "application/json" }, body: JSON.stringify({ model: e.ANTHROPIC_MODEL, max_tokens: 20, messages: [{ role: "user", content: "Responda apenas: OK" }] }), signal: AbortSignal.timeout(20000) }); const j = await r.json().catch(() => ({})); console.log(`IA alternativa (Anthropic): HTTP ${r.status} em ${Date.now() - t0}ms${r.ok ? " ✅" : " ❌ " + (j.error?.message ?? "")}`); }
  catch (x) { console.log(`IA alternativa (Anthropic): FALHOU (${x.name}${x.cause?.code ? " / " + x.cause.code : ""})`); }
}

// ---- Banco de dados (porta e consulta real). Nunca imprime senha: só servidor, porta e resultado. ----
const net = await import("node:net");
const tcp = (host, port) => new Promise((res) => { const t0 = Date.now(); const s = net.connect({ host, port, timeout: 15000 }); s.once("connect", () => { s.destroy(); res(`✅ conectou em ${Date.now() - t0}ms`); }); s.once("timeout", () => { s.destroy(); res("❌ sem resposta em 15 s (bloqueio de porta ou rede lenta)"); }); s.once("error", (x) => res(`❌ ${x.code ?? x.message}`)); });
console.log("");
for (const k of ["DATABASE_URL", "DIRECT_URL"]) {
  const v = process.env[k]; if (!v) { console.log(`${k}: ausente no .env`); continue; }
  try { const u = new URL(v); const porta = Number(u.port || 5432); console.log(`${k} (${u.hostname}:${porta}): ${await tcp(u.hostname, porta)}${u.searchParams.has("connect_timeout") ? "" : "  · dica: acrescente connect_timeout=30"}`); } catch { console.log(`${k}: URL inválida`); }
}
try {
  const { PrismaClient } = await import("@prisma/client"); const p = new PrismaClient({ datasources: { db: { url: process.env.DATABASE_URL } } }); const t0 = Date.now();
  await p.$queryRaw`SELECT 1`; console.log(`Prisma → banco: ✅ consulta em ${Date.now() - t0}ms`); await p.$disconnect();
} catch (x) { console.log(`Prisma → banco: ❌ ${x.code ?? ""} ${String(x.message).split("\n").filter(Boolean).slice(-2).join(" ").slice(0, 220)}`); }

// ---- DataJud: chamada real com a sua chave (a chave nunca é impressa) ----
if (process.env.DATAJUD_API_KEY) {
  const t0 = Date.now();
  try {
    const r = await fetch("https://api-publica.datajud.cnj.jus.br/api_publica_tjpe/_search", { method: "POST", headers: { Authorization: `APIKey ${process.env.DATAJUD_API_KEY}`, "Content-Type": "application/json", Accept: "application/json", "User-Agent": "TrilhaJus/1.0" }, body: JSON.stringify({ size: 1, query: { match_all: {} } }), signal: AbortSignal.timeout(20000) });
    const txt = await r.text(); let motivo = ""; try { const j = JSON.parse(txt); motivo = j.error?.reason ?? j.error?.root_cause?.[0]?.reason ?? j.message ?? (typeof j.error === "string" ? j.error : ""); } catch { motivo = txt.replace(/\s+/g, " ").slice(0, 120); }
    console.log(`\nDataJud (TJPE) com a sua chave: HTTP ${r.status} em ${Date.now() - t0}ms${r.ok ? " ✅" : " ❌ " + motivo}`);
    if (r.status === 401 || r.status === 403) console.log("→ Chave recusada: copie a chave pública vigente em https://datajud-wiki.cnj.jus.br/api-publica/acesso (sem espaços), salve o .env e reinicie.");
  } catch (x) { console.log(`\nDataJud (TJPE): FALHOU (${x.name}${x.cause?.code ? " / " + x.cause.code : ""})`); }
} else console.log("\nDATAJUD_API_KEY ausente no .env");
