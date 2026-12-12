import { AlertTriangle, ArrowDownCircle, ArrowUpCircle, CheckCircle2 } from "lucide-react";
import { CrudPagina } from "@/components/crud/crud-pagina";
import { StatCard } from "@/components/ui/stat-card";
import { requireRecurso } from "@/lib/auth";
import { forOffice } from "@/lib/db";
import { hojeBR } from "@/lib/prazos";
const R = (a: { _sum: { amount: unknown } }) => Number(a._sum.amount ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export default async function Financeiro() {
  const ctx = await requireRecurso("financeiro", "fin:read");
  const db = forOffice(ctx.officeId) as any; const dia = hojeBR(); const mes = new Date(Date.UTC(dia.getUTCFullYear(), dia.getUTCMonth(), 1));
  const soma = (where: object) => db.financialEntry.aggregate({ _sum: { amount: true }, where });
  const [rec, desp, pago, venc] = await Promise.all([soma({ type: "RECEITA", status: "ABERTO" }), soma({ type: "DESPESA", status: "ABERTO" }), soma({ type: "RECEITA", status: "PAGO", paidAt: { gte: mes } }), soma({ type: "RECEITA", status: "ABERTO", dueDate: { lt: dia } })]);
  return <CrudPagina chave="financeiro" topo={<div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4"><StatCard titulo="A receber" valor={R(rec)} icon={ArrowUpCircle} /><StatCard titulo="A pagar" valor={R(desp)} icon={ArrowDownCircle} /><StatCard titulo="Recebido no mês" valor={R(pago)} icon={CheckCircle2} /><StatCard titulo="Inadimplência (vencido)" valor={R(venc)} icon={AlertTriangle} /></div>} />;
}
