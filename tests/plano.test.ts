import { describe, it, expect } from "vitest";
import fs from "fs";
import { assinaturaAtiva, recursosDe, SEM_PLANO, temRecurso } from "@/lib/plano-regras";
import { RECURSOS } from "@/lib/features";
import { todosItens } from "@/lib/navigation";
const hoje = new Date("2026-12-10"), futuro = new Date("2027-01-10"), passado = new Date("2026-11-10");
describe("regras de plano", () => {
  it("sem plano = sem nenhum recurso", () => expect(temRecurso(SEM_PLANO, "processos")).toBe(false));
  it("assinatura ativa/teste dentro da validade libera", () => { expect(assinaturaAtiva({ status: "ACTIVE", currentPeriodEnd: futuro }, hoje)).toBe(true); expect(assinaturaAtiva({ status: "TRIAL", currentPeriodEnd: null }, hoje)).toBe(true); });
  it("expirada, cancelada ou inexistente bloqueia", () => { expect(assinaturaAtiva({ status: "ACTIVE", currentPeriodEnd: passado }, hoje)).toBe(false); expect(assinaturaAtiva({ status: "CANCELED", currentPeriodEnd: futuro }, hoje)).toBe(false); expect(assinaturaAtiva(null, hoje)).toBe(false); });
  it("só libera o que o plano lista", () => { const p = { codigo: "START", nome: "Start", ativo: true, status: "ACTIVE", recursos: ["processos"] }; expect(temRecurso(p, "processos")).toBe(true); expect(temRecurso(p, "financeiro")).toBe(false); });
  it("plano inativo não libera nem com a lista preenchida", () => expect(temRecurso({ codigo: "PRO", nome: "Pro", ativo: false, status: "CANCELED", recursos: ["processos"] }, "processos")).toBe(false));
  it("limits inválido vira lista vazia", () => { expect(recursosDe(null)).toEqual([]); expect(recursosDe({ features: "x" })).toEqual([]); });
});
describe("consistência de recursos", () => {
  it("todo recurso do menu existe em lib/features", () => { for (const i of todosItens) if (i.recurso) expect(Object.keys(RECURSOS)).toContain(i.recurso); });
  it("o seed de planos só usa recursos conhecidos", () => {
    const sql = fs.readFileSync("prisma/sql/planos.sql", "utf8");
    const usados = new Set([...sql.matchAll(/"([a-z]+(?:\.[a-z]+)?)"/g)].map((m) => m[1]).filter((x) => x !== "features" && x !== "id" && x !== "code" && x !== "name" && x !== "limits" && x !== "priceCents"));
    for (const r of usados) if (/^[a-z.]+$/.test(r) && !["officeId", "planId", "status", "currentPeriodEnd"].includes(r)) expect(Object.keys(RECURSOS), r).toContain(r);
  });
});
