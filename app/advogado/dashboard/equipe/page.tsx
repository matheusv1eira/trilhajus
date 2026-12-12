import { ConviteForm } from "@/components/features/equipe/convite-form";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { alternarAtivo, alterarCargo, revogarConvite } from "@/lib/actions/equipe";
import { requireRecurso } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
const CARGOS: Record<string, string> = { ADMIN: "Administrador", ADVOGADO: "Advogado", SOCIO: "Sócio", ASSISTENTE: "Assistente jurídico", SECRETARIA: "Secretária", FINANCEIRO: "Financeiro", ESTAGIARIO: "Estagiário" };
export default async function Equipe() {
  const ctx = await requireRecurso("equipe", "team:read");
  const gerir = can(ctx, "team:manage");
  const [membros, convites, logs] = await Promise.all([
    prisma.user.findMany({ where: { officeId: ctx.officeId }, orderBy: { createdAt: "asc" } }),
    prisma.invite.findMany({ where: { officeId: ctx.officeId, acceptedAt: null, expiresAt: { gt: new Date() } }, orderBy: { expiresAt: "asc" } }),
    prisma.activityLog.findMany({ where: { officeId: ctx.officeId }, orderBy: { createdAt: "desc" }, take: 15 }),
  ]);
  const nome = new Map(membros.map((m) => [m.id, m.name]));
  return (
    <div className="space-y-6">
      <PageHeader titulo="Equipe" subtitulo="Integrantes, cargos e convites do escritório." />
      {gerir && <ConviteForm />}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full text-left text-sm"><thead className="bg-cinza text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Nome</th><th className="px-4 py-3">E-mail</th><th className="px-4 py-3">Cargo</th><th className="px-4 py-3">Situação</th>{gerir && <th className="px-4 py-3" />}</tr></thead>
        <tbody>{membros.map((m) => (<tr key={m.id} className="border-t border-slate-100"><td className="px-4 py-3 font-medium">{m.name}{m.oab && <div className="text-xs text-slate-500">OAB {m.oab}</div>}</td><td className="px-4 py-3">{m.email}</td>
          <td className="px-4 py-3">{gerir && m.id !== ctx.id ? <form action={alterarCargo} className="flex gap-1"><input type="hidden" name="userId" value={m.id} /><select name="role" defaultValue={m.role} className="input !w-auto !py-1">{Object.entries(CARGOS).map(([v, r]) => <option key={v} value={v}>{r}</option>)}</select><button className="rounded border border-azul px-2 text-xs text-azul">Salvar</button></form> : CARGOS[m.role]}</td>
          <td className="px-4 py-3"><StatusBadge tom={m.active ? "ok" : "neutro"}>{m.active ? "Ativo" : "Desativado"}</StatusBadge></td>
          {gerir && <td className="px-4 py-3 text-right">{m.id !== ctx.id && <form action={alternarAtivo}><input type="hidden" name="userId" value={m.id} /><button className="text-xs text-red-600 hover:underline">{m.active ? "Desativar" : "Reativar"}</button></form>}</td>}</tr>))}</tbody></table></div>
      {gerir && !!convites.length && <section className="card"><h2 className="mb-2 font-semibold">Convites pendentes</h2><ul className="space-y-1 text-sm">{convites.map((c) => <li key={c.id} className="flex items-center justify-between"><span>{c.email} · {CARGOS[c.role]} · expira em {c.expiresAt.toLocaleDateString("pt-BR")}</span><form action={revogarConvite}><input type="hidden" name="id" value={c.id} /><button className="text-xs text-red-600 hover:underline">Revogar</button></form></li>)}</ul></section>}
      <section className="card"><h2 className="mb-2 font-semibold">Atividade recente</h2>{!logs.length ? <p className="text-sm text-slate-500">Sem registros.</p> : <ul className="space-y-1 text-sm">{logs.map((l) => <li key={l.id} className="flex gap-3"><span className="w-36 shrink-0 text-slate-500">{l.createdAt.toLocaleString("pt-BR", { timeZone: "America/Recife", dateStyle: "short", timeStyle: "short" })}</span><span>{(l.userId && nome.get(l.userId)) ?? "—"}: {l.action}</span></li>)}</ul>}</section>
    </div>
  );
}
