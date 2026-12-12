import { describe, it, expect } from "vitest";
import { formatarOab, parseOab } from "@/lib/oab";
describe("OAB", () => {
  it("aceita os formatos usuais", () => { for (const t of ["PE 858474", "858474/PE", "OAB/PE 858.474", "pe-858474", "858474PE", "OAB PE 858474"]) expect(parseOab(t), t).toEqual({ numero: "858474", uf: "PE" }); });
  it("inscrição com letra", () => expect(parseOab("12345A PE")).toEqual({ numero: "12345A", uf: "PE" }));
  it("recusa UF inválida, falta de UF, número vazio ou longo demais", () => { for (const t of ["XX 123", "858474", "", "PE", "PE 12345678", "PE 0"]) expect(parseOab(t), t).toBeNull(); expect(parseOab(null)).toBeNull(); });
  it("formata de forma padronizada", () => expect(formatarOab(parseOab("858474/pe"))).toBe("PE 858474"));
});
