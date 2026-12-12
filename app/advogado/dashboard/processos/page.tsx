import { ConsultaProcesso } from "@/components/features/processos/consulta-processo";
import { ProcessosAdvogado } from "@/components/features/processos/processos-advogado";
import { SincronizarOab } from "@/components/features/processos/sincronizar-oab";
import { PageHeader } from "@/components/ui/page-header";
import { requireRecurso } from "@/lib/auth";
import { forOffice, prisma } from "@/lib/db";
import { parseOab } from "@/lib/oab";
import { can } from "@/lib/permissions";
import { planoDoEscritorio } from "@/lib/plano";
import { temRecurso } from "@/lib/plano-regras";
export const maxDuration = 60;
export default async function Processos() {
  const ctx = await requireRecurso("processos", "cases:read");
  const [itens, clientes, eu, plano] = await Promise.all([
    prisma.trackedProcess.findMany({ where: { ownerId: ctx.id }, orderBy: { updatedAt: "desc" }, take: 500 }),
    forOffice(ctx.officeId).client.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" }, take: 500 }),
    prisma.user.findUnique({ where: { id: ctx.id }, select: { oab: true, oabSyncedAt: true } }),
    planoDoEscritorio(ctx.officeId),
  ]);
  const oab = parseOab(eu?.oab), pendentes = itens.filter((p) => !((p.snapshot as { instancias?: unknown[] } | null)?.instancias?.length)).length;
  return (
    <div className="space-y-6">
      <PageHeader titulo="Processos" subtitulo="Seus processos, reconhecidos pela OAB ou acompanhados por número, com dados do CNJ." />
      {temRecurso(plano, "publicacoes") && can(ctx, "cases:write") && <SincronizarOab oab={oab ? `OAB/${oab.uf} ${oab.numero}` : null} ultimaSync={eu?.oabSyncedAt?.toISOString() ?? null} pendentes={pendentes} total={itens.length} />}
      <section><h2 className="mb-3 text-lg font-semibold">Consultar por número</h2><ConsultaProcesso /></section>
      <section><h2 className="mb-3 text-lg font-semibold">Meus processos ({itens.length})</h2><ProcessosAdvogado itens={JSON.parse(JSON.stringify(itens))} clientes={clientes} podeEscrever={can(ctx, "cases:write")} /></section>
    </div>
  );
}
