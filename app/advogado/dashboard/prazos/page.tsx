import { PrazosUI } from "@/components/features/prazos/prazos-ui";
import { PageHeader } from "@/components/ui/page-header";
import { requireRecurso } from "@/lib/auth";
import { forOffice, prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
export default async function Prazos() {
  const ctx = await requireRecurso("prazos", "deadlines:read");
  const db = forOffice(ctx.officeId);
  const [prazos, feriados, acomp] = await Promise.all([
    db.deadline.findMany({ orderBy: [{ doneAt: { sort: "asc", nulls: "first" } }, { dueDate: "asc" }], take: 300 }),
    db.holiday.findMany({ orderBy: { date: "asc" } }),
    prisma.trackedProcess.findMany({ where: { ownerId: ctx.id }, select: { cnj: true }, take: 200 }),
  ]);
  return (<><PageHeader titulo="Prazos" subtitulo="Controle de prazos com contagem assistida e validação do advogado." />
    <PrazosUI prazos={JSON.parse(JSON.stringify(prazos))} feriados={JSON.parse(JSON.stringify(feriados))} cnjs={acomp.map((a) => a.cnj)} podeEscrever={can(ctx, "deadlines:write")} /></>);
}
