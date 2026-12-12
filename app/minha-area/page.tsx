import Link from "next/link";
import { Bookmark, Sparkles, BookOpen, Scale } from "lucide-react";
import { Acompanhados } from "@/components/features/processos/acompanhados";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { requireCivil } from "@/lib/auth";
import { prisma } from "@/lib/db";
export default async function Painel() {
  const c = await requireCivil();
  const where = { ownerId: c.id };
  const [total, itens, lembretes, docs] = await Promise.all([prisma.trackedProcess.count({ where }), prisma.trackedProcess.findMany({ where, orderBy: { updatedAt: "desc" }, take: 3 }), prisma.civilReminder.findMany({ where: { accountId: c.id, doneAt: null, dueAt: { gte: new Date() } }, orderBy: { dueAt: "asc" }, take: 3 }), prisma.civilDocument.count({ where: { accountId: c.id } })]);
  return (
    <div className="space-y-6">
      <PageHeader titulo={`Olá, ${c.name.split(" ")[0]}`} subtitulo="Acompanhe seus processos com dados oficiais do CNJ." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard titulo="Processos acompanhados" valor={total} icon={Bookmark} /><StatCard titulo="Documentos guardados" valor={docs} icon={BookOpen} />
        <Link href="/minha-area/assistente" className="card flex items-center gap-3"><Sparkles className="text-dourado" /><div><b>Assistente de IA</b><p className="text-sm text-slate-500">Tire dúvidas.</p></div></Link>
        <Link href="/minha-area/guias" className="card flex items-center gap-3"><BookOpen className="text-dourado" /><div><b>Glossário e guias</b><p className="text-sm text-slate-500">Sem juridiquês.</p></div></Link>
      </div>
      <section className="card"><h2 className="mb-2 font-semibold">Próximos lembretes</h2>{!lembretes.length ? <p className="text-sm text-slate-500">Nenhum lembrete futuro. <Link href="/minha-area/lembretes" className="text-azul">Adicionar</Link></p> : <ul className="space-y-1 text-sm">{lembretes.map((l) => <li key={l.id} className="flex justify-between gap-3"><span>{l.title}</span><b>{l.dueAt.toLocaleString("pt-BR", { timeZone: "America/Recife", dateStyle: "short", timeStyle: "short" })}</b></li>)}</ul>}</section>
      <section><h2 className="mb-3 text-lg font-semibold">Últimos acompanhados</h2>
        {total ? <Acompanhados itens={itens} detalheBase="/minha-area/processos" /> : <EmptyState icon={Scale} titulo="Você ainda não acompanha nenhum processo" descricao="Digite o número do processo para consultar e acompanhar." acao={{ label: "Consultar processo", href: "/minha-area/processos" }} />}</section>
    </div>
  );
}
