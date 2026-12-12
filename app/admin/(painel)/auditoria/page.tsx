import { PageHeader } from "@/components/ui/page-header";
import { requirePlatformAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
const ROT: Record<string, string> = { "admin.login": "Login no painel", "plano.conceder": "Plano concedido", "plano.remover": "Plano removido", "plano.editar": "Plano editado" };
export default async function Auditoria() {
  await requirePlatformAdmin();
  const logs = await prisma.adminAudit.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  const [admins, escs] = await Promise.all([prisma.platformAdmin.findMany({ where: { id: { in: [...new Set(logs.map((l) => l.adminId))] } } }), prisma.office.findMany({ where: { id: { in: logs.flatMap((l) => (l.officeId ? [l.officeId] : [])) } }, select: { id: true, name: true } })]);
  const em = new Map(admins.map((a) => [a.id, a.email])), no = new Map(escs.map((o) => [o.id, o.name]));
  return (
    <div className="space-y-4"><PageHeader titulo="Auditoria" subtitulo="Últimas 200 ações do painel de administração." />
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full text-left text-sm"><thead className="bg-cinza text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Quando</th><th className="px-4 py-3">Administrador</th><th className="px-4 py-3">Ação</th><th className="px-4 py-3">Escritório</th><th className="px-4 py-3">Detalhe</th></tr></thead>
        <tbody>{logs.map((l) => <tr key={l.id} className="border-t border-slate-100"><td className="whitespace-nowrap px-4 py-3">{l.createdAt.toLocaleString("pt-BR", { timeZone: "America/Recife", dateStyle: "short", timeStyle: "short" })}</td><td className="px-4 py-3">{em.get(l.adminId) ?? l.adminId.slice(0, 8)}</td><td className="px-4 py-3">{ROT[l.action] ?? l.action}</td><td className="px-4 py-3">{l.officeId ? no.get(l.officeId) ?? l.officeId.slice(0, 8) : "—"}</td><td className="px-4 py-3 text-slate-500">{l.detail ?? "—"}</td></tr>)}
          {!logs.length && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Nenhuma ação registrada ainda.</td></tr>}</tbody></table></div></div>
  );
}
