import { describe, it, expect } from "vitest";
import fs from "fs";
const ler = (f: string) => fs.readFileSync(f, "utf8");
describe("área da pessoa civil", () => {
  it("toda ação chama requireCivil", () => { for (const f of ["lib/actions/civil.ts", "lib/actions/civil-documentos.ts"]) { const s = ler(f); const n = (s.match(/export async function/g) ?? []).length; expect(n).toBeGreaterThan(0); expect((s.match(/await requireCivil\(\)/g) ?? []).length, f).toBeGreaterThanOrEqual(n); } });
  it("consultas sempre filtram pela própria conta", () => { const s = ler("lib/actions/civil.ts") + ler("lib/actions/civil-documentos.ts"); expect(s).toContain("ownerId: c.id"); expect(s).toContain("accountId: c.id"); });
  it("documentos da pessoa civil ficam sob civil/<conta>/", () => expect(ler("lib/actions/civil-documentos.ts")).toContain("`civil/${c.id}/"));
  it("exclusão de conta exige confirmação", () => expect(ler("lib/actions/civil.ts")).toContain('"EXCLUIR"'));
  it("páginas legais existem e são públicas", () => { expect(fs.existsSync("app/termos/page.tsx") && fs.existsSync("app/privacidade/page.tsx")).toBe(true); const m = ler("middleware.ts"); for (const p of ["/termos", "/privacidade", "/api/health"]) expect(m).toContain(`"${p}"`); });
  it("robots não indexa áreas privadas", () => { const r = ler("app/robots.ts"); for (const p of ["/advogado", "/minha-area", "/admin", "/api"]) expect(r).toContain(p); });
  it("IA: rota atende advogado e pessoa civil com histórico próprio", () => { const s = ler("app/api/ia/route.ts"); for (const t of ["civilAiConversation", "forOffice", "accountId: userId"]) expect(s).toContain(t); });
});
