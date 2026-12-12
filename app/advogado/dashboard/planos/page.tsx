import { Check, Lock } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { ativarPlanoTeste, removerPlanoTeste } from "@/lib/actions/plano";
import { requireLawyer } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { RECURSOS } from "@/lib/features";
import { planoDoEscritorio } from "@/lib/plano";
import { recursosDe } from "@/lib/plano-regras";
import { can } from "@/lib/permissions";
const ORDEM = ["START", "PRO", "PREMIUM", "ENTERPRISE"];
export default async function Planos({ searchParams }: { searchParams: { bloqueado?: string } }) {
  const ctx = await requireLawyer();
  const [atual, planos] = await Promise.all([planoDoEscritorio(ctx.officeId), prisma.plan.findMany()]);
  planos.sort((a, b) => ORDEM.indexOf(a.code) - ORDEM.indexOf(b.code));
  const dev = process.env.NODE_ENV !== "production", gerir = can(ctx, "settings:manage");
  const bloqueado = searchParams.bloqueado ? RECURSOS[searchParams.bloqueado as keyof typeof RECURSOS] : undefined;
  return (
    <div className="space-y-6">
      <PageHeader titulo="Planos e assinatura" subtitulo="Os recursos liberados dependem do plano do escritório." />
      {bloqueado && <p role="alert" className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800"><Lock size={16} />“{bloqueado}” não está incluído no plano atual do seu escritório.</p>}
      <div className="card flex flex-wrap items-center justify-between gap-3"><div><div className="text-xs text-slate-500">Plano atual</div><div className="text-lg font-semibold">{atual.ativo ? atual.nome : "Nenhum plano ativo"}</div></div>
        <StatusBadge tom={atual.ativo ? "ok" : "alerta"}>{atual.ativo ? (atual.status === "TRIAL" ? "Em teste" : "Ativo") : atual.status ? "Expirado/inativo" : "Sem plano"}</StatusBadge></div>
      {!planos.length ? <EmptyState icon={Lock} titulo="Planos ainda não cadastrados" descricao="Rode prisma/sql/planos.sql no SQL Editor do Supabase para criar os 4 planos." /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{planos.map((p) => { const rec = recursosDe(p.limits); const eh = atual.ativo && atual.codigo === p.code; return (
          <div key={p.id} className={`card flex flex-col ${eh ? "ring-2 ring-dourado" : ""}`}><h2 className="text-lg font-bold">{p.name}</h2>
            <div className="my-2 text-xl font-extrabold">{p.priceCents > 0 ? `R$ ${(p.priceCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}/mês` : "Preço a definir"}</div>
            <ul className="mb-4 flex-1 space-y-1.5 text-sm">{rec.map((r) => <li key={r} className="flex gap-2"><Check size={16} className="shrink-0 text-verde" />{RECURSOS[r as keyof typeof RECURSOS] ?? r}</li>)}</ul>
            {eh ? <StatusBadge tom="ok">Plano atual</StatusBadge> : dev && gerir ? <form action={ativarPlanoTeste}><input type="hidden" name="code" value={p.code} /><button className="btn w-full">Ativar em modo teste</button></form> : <p className="text-xs text-slate-500">Contratação online em implantação.</p>}
          </div>); })}</div>)}
      {dev && gerir && atual.ativo && <form action={removerPlanoTeste}><button className="text-sm text-red-600 hover:underline">Remover plano de teste (para testar o bloqueio)</button></form>}
      {dev && <p className="text-xs text-slate-400">Modo teste visível só em desenvolvimento. Em produção, a assinatura depende da cobrança (Etapa 7).</p>}
    </div>
  );
}
