import { describe, it, expect } from "vitest";
import fs from "fs";
import { NAV_ADVOGADO, NAV_CIVIL, todosItens } from "@/lib/navigation";
import { can } from "@/lib/permissions";
describe("navegação", () => {
  it("todo item de menu tem página correspondente", () => { for (const i of todosItens) { const f = i.href.startsWith("/admin") ? `app/admin/(painel)${i.href.slice(6)}/page.tsx` : `app${i.href}/page.tsx`; expect(fs.existsSync(f), i.href).toBe(true); } });
  it("rotas não se repetem", () => expect(new Set(todosItens.map((i) => i.href)).size).toBe(todosItens.length));
  it("advogado só em /advogado/dashboard e pessoa civil só em /minha-area", () => {
    expect(NAV_ADVOGADO.flatMap((g) => g.itens).every((i) => i.href.startsWith("/advogado/dashboard"))).toBe(true);
    expect(NAV_CIVIL.flatMap((g) => g.itens).every((i) => i.href.startsWith("/minha-area"))).toBe(true);
  });
  it("módulo não pronto declara a etapa prevista", () => { for (const i of todosItens) if (!i.pronto) expect(i.etapa, i.href).toBeGreaterThan(0); });
  it("estagiário não acessa financeiro nem IA; admin acessa tudo", () => {
    const fin = todosItens.find((i) => i.href === "/advogado/dashboard/financeiro")!;
    expect(can({ role: "ESTAGIARIO" }, fin.perm!)).toBe(false);
    expect(can({ role: "ESTAGIARIO" }, "ai:use")).toBe(false);
    expect(NAV_ADVOGADO.flatMap((g) => g.itens).every((i) => !i.perm || can({ role: "ADMIN" }, i.perm))).toBe(true);
  });
});
