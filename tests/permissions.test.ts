import { describe, it, expect } from "vitest";
import { can } from "@/lib/permissions";
describe("permissões", () => {
  it("admin pode tudo", () => expect(can({ role: "ADMIN" }, "team:manage")).toBe(true));
  it("estagiário não exclui documentos", () => expect(can({ role: "ESTAGIARIO" }, "docs:delete")).toBe(false));
  it("financeiro acessa fin, não cases:write", () => { expect(can({ role: "FINANCEIRO" }, "fin:write")).toBe(true); expect(can({ role: "FINANCEIRO" }, "cases:write")).toBe(false); });
  it("deny do admin vence o perfil", () => expect(can({ role: "ADVOGADO", permissions: { deny: ["clients:*"] } }, "clients:read")).toBe(false));
  it("grant soma ao perfil", () => expect(can({ role: "SECRETARIA", permissions: { grant: ["fin:read"] } }, "fin:read")).toBe(true));
  it("só admin gerencia equipe", () => { expect(can({ role: "SOCIO" }, "team:manage")).toBe(false); });
});
