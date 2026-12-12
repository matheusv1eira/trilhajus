import { describe, it, expect } from "vitest";
import { converter } from "@/lib/crud/engine";
import { MODULOS } from "@/lib/crud/modulos";
import { RECURSOS } from "@/lib/features";
import { can } from "@/lib/permissions";
const fd = (o: Record<string, string>) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };
describe("motor de cadastros (validação no servidor)", () => {
  it("cliente PF válido guarda só os dígitos", () => { const r = converter(MODULOS.clientes, fd({ type: "PF", name: "Maria", document: "529.982.247-25" })); expect(r.erro).toBeUndefined(); expect(r.dados?.document).toBe("52998224725"); });
  it("CPF inválido é recusado", () => expect(converter(MODULOS.clientes, fd({ type: "PF", name: "Maria", document: "111.111.111-11" })).erro).toBe("CPF/CNPJ inválido."));
  it("pessoa física não aceita CNPJ", () => expect(converter(MODULOS.clientes, fd({ type: "PF", name: "Maria", document: "11.222.333/0001-81" })).erro).toContain("CPF"));
  it("campo obrigatório ausente", () => expect(converter(MODULOS.clientes, fd({ type: "PF" })).erro).toBe("Preencha: Nome / Razão social."));
  it("dinheiro e data", () => { const r = converter(MODULOS.financeiro, fd({ type: "RECEITA", description: "Honorários", amount: "1.234,56", dueDate: "2026-12-10", status: "ABERTO" })); expect(r.dados?.amount).toBe(1234.56); expect((r.dados?.dueDate as Date).toISOString()).toBe("2026-12-10T00:00:00.000Z"); });
  it("opção inválida de select é recusada", () => expect(converter(MODULOS.tarefas, fd({ title: "x", priority: "XYZ" })).erro).toContain("Prioridade"));
  it("data e hora são interpretadas no horário de Brasília (-03:00)", () => { const r = converter(MODULOS.agenda, fd({ title: "Audiência", kind: "AUDIENCIA", startsAt: "2026-12-10T09:30" })); expect((r.dados?.startsAt as Date).toISOString()).toBe("2026-12-10T12:30:00.000Z"); });
  it("campos que não estão no módulo (ex.: officeId) são ignorados", () => { const r = converter(MODULOS.tarefas, fd({ title: "x", priority: "ALTA", officeId: "00000000-0000-0000-0000-000000000000" })); expect(r.dados).not.toHaveProperty("officeId"); });
});
describe("registro de módulos", () => {
  it("cada módulo usa recurso e permissões válidos, e o ADMIN acessa todos", () => {
    for (const m of Object.values(MODULOS)) {
      expect(Object.keys(RECURSOS), m.chave).toContain(m.recurso);
      for (const p of [m.permLer, m.permEscrever, m.permExcluir ?? m.permEscrever]) { expect(p).toMatch(/^[a-z]+:[a-z]+$/); expect(can({ role: "ADMIN" }, p)).toBe(true); }
    }
  });
  it("campos select e relação estão completos", () => { for (const m of Object.values(MODULOS)) for (const c of m.campos) { if (c.tipo === "select") expect(c.opcoes?.length, `${m.chave}.${c.nome}`).toBeGreaterThan(0); if (c.tipo === "relacao") expect(c.relacao).toBeTruthy(); } });
  it("toda rota de módulo tem página", async () => { const fs = await import("fs"); for (const k of Object.keys(MODULOS)) expect(fs.existsSync(`app/advogado/dashboard/${k}/page.tsx`), k).toBe(true); });
});
