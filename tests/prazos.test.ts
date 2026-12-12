import { describe, it, expect } from "vitest";
import { hojeBR, situacao, vencimento } from "@/lib/prazos";
const d = (s: string) => new Date(s + "T00:00:00Z"), iso = (x: Date) => x.toISOString().slice(0, 10), nenhum = new Set<string>();
describe("contagem de prazos", () => {
  it("5 dias úteis a partir de sexta 04/12/2026 vence sexta 11/12", () => expect(iso(vencimento(d("2026-12-04"), 5, "uteis", nenhum))).toBe("2026-12-11"));
  it("feriado cadastrado empurra o vencimento", () => expect(iso(vencimento(d("2026-12-04"), 5, "uteis", new Set(["2026-12-08"])))).toBe("2026-12-14"));
  it("dias corridos que caem no sábado vão para a segunda", () => expect(iso(vencimento(d("2026-12-04"), 15, "corridos", nenhum))).toBe("2026-12-21"));
  it("o dia do começo não conta", () => expect(iso(vencimento(d("2026-12-07"), 1, "uteis", nenhum))).toBe("2026-12-08"));
  it("situação do prazo", () => {
    const agora = new Date("2026-12-10T15:00:00Z");
    expect(situacao(d("2026-12-09"), null, agora)).toBe("vencido"); expect(situacao(d("2026-12-10"), null, agora)).toBe("hoje");
    expect(situacao(d("2026-12-15"), null, agora)).toBe("proximo"); expect(situacao(d("2026-12-30"), null, agora)).toBe("ok"); expect(situacao(d("2026-12-01"), new Date(), agora)).toBe("concluido");
  });
  it("à noite em Brasília o prazo de HOJE continua 'hoje' (UTC já virou o dia)", () => {
    const noite = new Date("2026-12-11T01:00:00Z"); // 22:00 de 10/12 em Brasília
    expect(hojeBR(noite).toISOString().slice(0, 10)).toBe("2026-12-10");
    expect(situacao(d("2026-12-10"), null, noite)).toBe("hoje");
  });
});
