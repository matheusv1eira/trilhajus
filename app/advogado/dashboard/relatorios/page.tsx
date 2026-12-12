import { Download } from "lucide-react";
import { Barras } from "@/components/ui/barras";
import { PageHeader } from "@/components/ui/page-header";
import { requireRecurso } from "@/lib/auth";
import { forOffice, prisma } from "@/lib/db";
import { hojeBR } from "@/lib/prazos";
const contar = <T,>(a: T[], f: (x: T) => string) => { const m = new Map<string, number>(); for (const x of a) m.set(f(x), (m.get(f(x)) ?? 0) + 1); return [...m.entries()].sort((x, y) => y[1] - x[1]); };
const R = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export default async function Relatorios() {
  const ctx = await requireRecurso("relatorios", "fin:read");
  const db = forOffice(ctx.officeId) as any;
  const ini = new Date(); ini.setUTCMonth(ini.getUTCMonth() - 5, 1); ini.setUTCHours(0, 0, 0, 0);
  const [lanc, tarefas, prazos, clientes, contratos, procs] = await Promise.all([
    db.financialEntry.findMany({ where: { dueDate: { gte: ini }, status: { not: "CANCELADO" } }, select: { type: true, amount: true, dueDate: true } }),
    db.task.findMany({ select: { priority: true, doneAt: true } }), db.deadline.findMany({ select: { dueDate: true, doneAt: true } }),
    db.client.findMany({ select: { type: true } }), db.contract.findMany({ select: { status: true } }),
    prisma.trackedProcess.findMany({ where: { ownerId: ctx.id }, select: { tribunal: true } }),
  ]);
  const meses: string[] = []; for (let i = 0; i < 6; i++) { const d = new Date(ini); d.setUTCMonth(d.getUTCMonth() + i); meses.push(d.toISOString().slice(0, 7)); }
  const soma = (t: string) => meses.map((m) => [m.split("-").reverse().join("/"), lanc.filter((l: any) => l.type === t && l.dueDate.toISOString().slice(0, 7) === m).reduce((s: number, l: any) => s + Number(l.amount), 0)] as [string, number]);
  const hoje = +hojeBR();
  const abertos = prazos.filter((p: any) => !p.doneAt);
  return (
    <div className="space-y-6">
      <PageHeader titulo="Relatórios" subtitulo="Indicadores calculados com os dados reais do escritório." acoes={<><a className="btn gap-2" href="/advogado/dashboard/relatorios/csv?tipo=financeiro"><Download size={15} />CSV financeiro</a><a className="btn gap-2" href="/advogado/dashboard/relatorios/csv?tipo=clientes"><Download size={15} />CSV clientes</a></>} />
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card"><h2 className="mb-3 font-semibold">Receitas por mês (vencimento)</h2><Barras itens={soma("RECEITA")} fmt={R} /></section>
        <section className="card"><h2 className="mb-3 font-semibold">Despesas por mês (vencimento)</h2><Barras itens={soma("DESPESA")} fmt={R} /></section>
        <section className="card"><h2 className="mb-3 font-semibold">Tarefas</h2><Barras itens={[["Concluídas", tarefas.filter((t: any) => t.doneAt).length], ["Pendentes", tarefas.filter((t: any) => !t.doneAt).length]]} /></section>
        <section className="card"><h2 className="mb-3 font-semibold">Prazos em aberto</h2><Barras itens={[["Vencidos", abertos.filter((p: any) => +new Date(p.dueDate) < hoje).length], ["Próximos 7 dias", abertos.filter((p: any) => { const d = +new Date(p.dueDate); return d >= hoje && d <= hoje + 7 * 864e5; }).length], ["Depois", abertos.filter((p: any) => +new Date(p.dueDate) > hoje + 7 * 864e5).length]]} /></section>
        <section className="card"><h2 className="mb-3 font-semibold">Clientes por tipo</h2><Barras itens={contar(clientes, (c: any) => (c.type === "PF" ? "Pessoa física" : "Pessoa jurídica"))} /></section>
        <section className="card"><h2 className="mb-3 font-semibold">Contratos por situação</h2><Barras itens={contar(contratos, (c: any) => c.status)} /></section>
        <section className="card lg:col-span-2"><h2 className="mb-3 font-semibold">Processos acompanhados por tribunal</h2><Barras itens={contar(procs, (p) => p.tribunal)} /></section>
      </div>
    </div>
  );
}
