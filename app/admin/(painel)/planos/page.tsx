import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { salvarPlano } from "@/lib/actions/admin";
import { requirePlatformAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { RECURSOS } from "@/lib/features";
import { recursosDe } from "@/lib/plano-regras";
import { CreditCard } from "lucide-react";
const ORDEM = ["START", "PRO", "PREMIUM", "ENTERPRISE"];
export default async function Planos() {
  await requirePlatformAdmin();
  const planos = (await prisma.plan.findMany({ include: { _count: { select: { subscriptions: true } } } })).sort((a, b) => ORDEM.indexOf(a.code) - ORDEM.indexOf(b.code));
  return (
    <div className="space-y-4">
      <PageHeader titulo="Planos" subtitulo="Preço e recursos de cada plano. Mudanças valem para todos os escritórios assinantes, na próxima página que abrirem." />
      {!planos.length ? <EmptyState icon={CreditCard} titulo="Nenhum plano cadastrado" descricao="Rode prisma/sql/planos.sql no SQL Editor do Supabase." /> : (
        <div className="grid gap-4 xl:grid-cols-2">{planos.map((p) => { const rec = recursosDe(p.limits); return (
          <form key={p.id} action={salvarPlano} className="card space-y-3"><input type="hidden" name="id" value={p.id} />
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold">{p.code}</h2><span className="text-xs text-slate-500">{p._count.subscriptions} assinatura(s)</span></div>
            <div className="grid grid-cols-2 gap-3"><label className="text-sm">Nome<input className="input mt-1" name="name" defaultValue={p.name} required /></label><label className="text-sm">Preço mensal (R$)<input className="input mt-1" name="preco" type="number" min={0} step="0.01" defaultValue={(p.priceCents / 100).toFixed(2)} /></label></div>
            <fieldset><legend className="mb-1 text-sm font-medium">Recursos liberados</legend><div className="grid gap-1 sm:grid-cols-2">{Object.entries(RECURSOS).map(([k, r]) => <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" name="features" value={k} defaultChecked={rec.includes(k)} />{r}</label>)}</div></fieldset>
            <button className="btn">Salvar {p.code}</button></form>); })}</div>)}
      <p className="text-xs text-slate-500">Preço 0,00 aparece como “a definir”. A cobrança online (Stripe/Mercado Pago) ainda não está implementada.</p>
    </div>
  );
}
