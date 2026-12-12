import { describe, it, expect } from "vitest";
import { diasRestantes, saudacao, semanas, ultimoEvento } from "@/lib/dashboard-calc";
const d = (s: string) => new Date(s + "T00:00:00Z");
describe("dashboard: cálculos", () => {
  it("saudação segue o horário de Brasília", () => { expect(saudacao(new Date("2026-12-10T12:00:00Z"))).toBe("Bom dia"); expect(saudacao(new Date("2026-12-10T16:00:00Z"))).toBe("Boa tarde"); expect(saudacao(new Date("2026-12-10T22:00:00Z"))).toBe("Boa noite"); });
  it("prazos por semana (atrasados + 4 semanas)", () => expect(semanas([d("2026-12-09"), d("2026-12-10"), d("2026-12-16"), d("2026-12-17"), d("2027-01-07")], d("2026-12-10"))).toEqual([["Atrasados", 1], ["Esta semana", 2], ["Próxima semana", 1], ["Em 2 semanas", 0], ["Em 3 semanas", 0]]));
  it("último evento = o mais recente entre movimentação e comunicação", () => {
    const snap = { instancias: [{ movimentos: [{ nome: "A", data: "2026-09-01T10:00:00Z" }, { nome: "B", data: "2026-09-10T10:00:00Z" }] }], ultimaComunicacao: { data: "2026-09-12", tipo: "Intimação" } };
    expect(ultimoEvento(snap)).toEqual({ data: "2026-09-12", descricao: "Intimação" });
    expect(ultimoEvento({ instancias: [{ movimentos: [{ nome: "B", data: "2026-09-10T10:00:00Z" }] }] })?.descricao).toBe("B");
    expect(ultimoEvento({ instancias: [] })).toBeNull(); expect(ultimoEvento(null)).toBeNull();
  });
  it("dias restantes do teste grátis", () => { expect(diasRestantes(new Date("2026-12-15T12:00:00Z"), new Date("2026-12-10T12:00:00Z"))).toBe(5); expect(diasRestantes(new Date("2026-12-01T00:00:00Z"), new Date("2026-12-10T00:00:00Z"))).toBe(0); expect(diasRestantes(null)).toBeNull(); });
});
