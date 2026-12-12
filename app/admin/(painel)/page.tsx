import Link from "next/link";
import { Building2, CalendarClock, CreditCard, Users, UserRound } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { requirePlatformAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { assinaturaAtiva } from "@/lib/plano-regras";
const dt = (d: Date | null) => (d ? d.toLocaleDateString("pt-BR") : "—");
export default async function Visao() {
  await requirePlatformAdmin();
  const agora = new Date(), em7 = new Date(+agora + 7 * 864e5);
  const [escritorios, subs, usuarios, civis, recentes, vencendo] = await Promise.all([
    prisma.office.count(), prisma.subscription.findMany({ include: { plan: true } }), prisma.user.count({ where: { active: true } }), prisma.civilAccount.count(),
    prisma.office.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { subscription: { include: { plan: true } }, _count: { select: { users: true } } } }),
    prisma.subscription.findMany({ where: { status: { in: ["ACTIVE", "TRIAL"] }, currentPeriodEnd: { gte: agora, lte: em7 } }, include: { office: true, plan: true }, orderBy: { currentPeriodEnd: "asc" }, take: 10 }),
  ]);
  const ativas = subs.filter((s) => assinaturaAtiva(s));
  const dist = ["START", "PRO", "PREMIUM", "ENTERPRISE"].map((c) => [c, ativas.filter((s) => s.plan.code === c).length] as const);
  const max = Math.max(1, ...dist.map((d) => d[1]));
  return (
    <div className="space-y-6">
      <PageHeader titulo="Visão geral" subtitulo="Indicadores da plataforma. Só metadados de cadastro: nada de clientes, processos ou conversas." />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        <StatCard titulo="Escritórios" valor={escritorios} icon={Building2} /><StatCard titulo="Com plano ativo" valor={ativas.length} icon={CreditCard} nota={`${escritorios - ativas.length} sem plano ativo`} />
        <StatCard titulo="Advogados/equipe ativos" valor={usuarios} icon={Users} /><StatCard titulo="Contas de pessoa civil" valor={civis} icon={UserRound} /><StatCard titulo="Planos vencendo em 7 dias" valor={vencendo.length} icon={CalendarClock} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card"><h2 className="mb-3 font-semibold">Escritórios por plano (ativos)</h2><ul className="space-y-2">{dist.map(([c, n]) => <li key={c} className="text-sm"><div className="flex justify-between"><span>{c}</span><b>{n}</b></div><div className="mt-1 h-2 rounded bg-cinza"><div className="h-2 rounded bg-dourado" style={{ width: `${(n / max) * 100}%` }} /></div></li>)}</ul></section>
        <section className="card"><h2 className="mb-3 font-semibold">Vencendo nos próximos 7 dias</h2>{!vencendo.length ? <p className="text-sm text-slate-500">Nenhum plano vencendo.</p> : <ul className="space-y-1.5 text-sm">{vencendo.map((v) => <li key={v.id} className="flex justify-between gap-3"><span>{v.office.name} · {v.plan.name}</span><b>{dt(v.currentPeriodEnd)}</b></li>)}</ul>}</section>
      </div>
      <section className="card"><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Últimos escritórios</h2><Link href="/admin/escritorios" className="text-sm text-azul">Ver todos →</Link></div>
        {!recentes.length ? <p className="text-sm text-slate-500">Nenhum escritório ainda.</p> : <ul className="divide-y divide-slate-100 text-sm">{recentes.map((o) => <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span><b>{o.name}</b> · {o._count.users} usuário(s) · criado em {dt(o.createdAt)}</span>{o.subscription ? <StatusBadge tom={assinaturaAtiva(o.subscription) ? "ok" : "alerta"}>{o.subscription.plan.name}</StatusBadge> : <StatusBadge>Sem plano</StatusBadge>}</li>)}</ul>}</section>
    </div>
  );
}
