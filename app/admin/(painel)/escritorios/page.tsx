import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { concederPlano, removerPlano } from "@/lib/actions/admin";
import { requirePlatformAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { assinaturaAtiva } from "@/lib/plano-regras";
const POR_PAGINA = 20;
const dt = (d: Date | null) => (d ? d.toLocaleDateString("pt-BR") : "—");
export default async function Escritorios({ searchParams }: { searchParams: { q?: string; plano?: string; p?: string } }) {
  await requirePlatformAdmin();
  const q = (searchParams.q ?? "").trim().slice(0, 80), filtro = searchParams.plano ?? "", pag = Math.max(1, Number(searchParams.p) || 1), agora = new Date();
  const ativo = { status: { in: ["ACTIVE", "TRIAL"] }, OR: [{ currentPeriodEnd: null }, { currentPeriodEnd: { gt: agora } }] };
  const where: any = { ...(q ? { name: { contains: q, mode: "insensitive" } } : {}), ...(filtro === "sem" ? { subscription: { is: null } } : filtro === "ativo" ? { subscription: { is: ativo } } : filtro === "expirado" ? { subscription: { is: { NOT: ativo } } } : {}) };
  const [total, lista] = await Promise.all([prisma.office.count({ where }), prisma.office.findMany({ where, orderBy: { createdAt: "desc" }, skip: (pag - 1) * POR_PAGINA, take: POR_PAGINA, include: { subscription: { include: { plan: true } }, _count: { select: { users: true } } } })]);
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const href = (p: number) => `/admin/escritorios?${new URLSearchParams({ ...(q && { q }), ...(filtro && { plano: filtro }), p: String(p) })}`;
  return (
    <div className="space-y-4">
      <PageHeader titulo="Escritórios" subtitulo={`${total} encontrado(s). Conceda ou remova planos; cada ação fica na auditoria.`} />
      <form className="flex flex-wrap gap-2"><input name="q" defaultValue={q} placeholder="Buscar por nome…" className="input !w-64" /><select name="plano" defaultValue={filtro} className="input !w-auto"><option value="">Todos</option><option value="ativo">Plano ativo</option><option value="expirado">Plano expirado/inativo</option><option value="sem">Sem plano</option></select><button className="btn">Filtrar</button></form>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full text-left text-sm"><thead className="bg-cinza text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Escritório</th><th className="px-4 py-3">Criado</th><th className="px-4 py-3">Usuários</th><th className="px-4 py-3">Plano</th><th className="px-4 py-3">Conceder plano</th></tr></thead>
        <tbody>{lista.map((o) => { const a = assinaturaAtiva(o.subscription); return (
          <tr key={o.id} className="border-t border-slate-100 align-top"><td className="px-4 py-3 font-medium">{o.name}</td><td className="px-4 py-3">{dt(o.createdAt)}</td><td className="px-4 py-3">{o._count.users}</td>
            <td className="px-4 py-3">{o.subscription ? <><StatusBadge tom={a ? "ok" : "alerta"}>{o.subscription.plan.name} · {a ? (o.subscription.status === "TRIAL" ? "teste" : "ativo") : "expirado"}</StatusBadge><div className="mt-1 text-xs text-slate-500">até {dt(o.subscription.currentPeriodEnd)}</div></> : <StatusBadge>Sem plano</StatusBadge>}</td>
            <td className="px-4 py-3"><form action={concederPlano} className="flex flex-wrap items-center gap-2"><input type="hidden" name="officeId" value={o.id} /><select name="code" defaultValue="START" className="input !w-auto !py-1.5">{["START", "PRO", "PREMIUM", "ENTERPRISE"].map((c) => <option key={c}>{c}</option>)}</select><input name="dias" type="number" min={1} max={366} defaultValue={30} className="input !w-20 !py-1.5" aria-label="Dias" /><button className="btn !py-1.5">Conceder</button></form>
              {o.subscription && <form action={removerPlano} className="mt-1"><input type="hidden" name="officeId" value={o.id} /><button className="text-xs text-red-600 hover:underline">Remover plano</button></form>}</td></tr>); })}
          {!lista.length && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Nenhum escritório encontrado.</td></tr>}</tbody></table></div>
      <div className="flex items-center justify-between text-sm"><span className="text-slate-500">Página {pag} de {paginas}</span><div className="flex gap-2">{pag > 1 && <Link className="rounded border px-3 py-1" href={href(pag - 1)}>← Anterior</Link>}{pag < paginas && <Link className="rounded border px-3 py-1" href={href(pag + 1)}>Próxima →</Link>}</div></div>
    </div>
  );
}
