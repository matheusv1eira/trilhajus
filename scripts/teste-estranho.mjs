// npm run teste:estranho — age como alguém SEM login contra http://localhost:3000 (ou BASE_URL). O servidor precisa estar rodando.
const base = process.env.BASE_URL ?? "http://localhost:3000"; let falhas = 0;
const ok = (nome, cond, det = "") => { console.log(`${cond ? "✅" : "❌"} ${nome}${det ? "  → " + det : ""}`); if (!cond) falhas++; };
const get = (p, init = {}) => fetch(base + p, { redirect: "manual", ...init });
for (const p of ["/advogado/dashboard", "/advogado/dashboard/processos", "/advogado/dashboard/clientes", "/minha-area", "/minha-area/processos", "/admin"]) {
  const r = await get(p); ok(`Sem login, ${p} não abre`, [301, 302, 303, 307, 308].includes(r.status) && (r.headers.get("location") ?? "").includes("/login"), `HTTP ${r.status}`);
}
const ia = await get("/api/ia", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: [{ role: "user", content: "oi" }] }) });
ok("Sem login, /api/ia não responde", ia.status !== 200, `HTTP ${ia.status}`);
const cross = await get("/api/ia", { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://site-malicioso.example" }, body: "{}" });
ok("Origem estranha é recusada em /api/ia", cross.status !== 200, `HTTP ${cross.status}`);
for (const p of ["/.env", "/.env.local", "/prisma/schema.prisma", "/package.json", "/lib/auth.ts", "/.git/config", "/design/originais/estatua-justica.png"]) {
  const r = await get(p); ok(`Arquivo interno ${p} não é servido`, r.status === 404 || [301, 302, 303, 307, 308].includes(r.status), `HTTP ${r.status}`);
}
const otim = await get("/_next/image?url=%2Fimages%2Fhero%2Festatua-justica.png&w=640&q=75"); ok("Otimizador de imagens fechado (/_next/image)", otim.status === 404, `HTTP ${otim.status}`);
const home = await get("/");
for (const h of ["content-security-policy", "x-frame-options", "x-content-type-options", "referrer-policy"]) ok(`Header ${h} presente`, !!home.headers.get(h));
ok("Não anuncia X-Powered-By", !home.headers.get("x-powered-by"));
const img = await get("/images/hero/estatua-justica.png"); ok("Imagens da landing abrem sem login", img.status === 200, `HTTP ${img.status}`);
let bloqueou = false; for (let i = 0; i < 8 && !bloqueou; i++) { const f = new FormData(); f.append("email", "estranho@exemplo.com"); f.append("password", "errada" + i); const r = await get("/login", { method: "POST", body: f }); bloqueou = (await r.text()).includes("Muitas tentativas"); }
console.log(bloqueou ? "✅ Limite de tentativas de login atua" : "ℹ️  Limite de login não observado por este teste (ações de servidor exigem token do Next); teste manualmente: erre a senha 6 vezes.");
console.log(falhas ? `\n${falhas} falha(s)` : "\nTudo certo para um visitante sem login."); process.exit(falhas ? 1 : 0);
