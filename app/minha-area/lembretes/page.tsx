import { LembretesUI } from "@/components/features/civil/lembretes-ui";
import { PageHeader } from "@/components/ui/page-header";
import { requireCivil } from "@/lib/auth";
import { prisma } from "@/lib/db";
export default async function Lembretes() {
  const c = await requireCivil();
  const itens = await prisma.civilReminder.findMany({ where: { accountId: c.id }, orderBy: [{ doneAt: { sort: "asc", nulls: "first" } }, { dueAt: "asc" }], take: 200 });
  return (<><PageHeader titulo="Lembretes e datas" subtitulo="Audiências, perícias e prazos informados pelo seu advogado (horário de Brasília)." /><LembretesUI itens={JSON.parse(JSON.stringify(itens))} /></>);
}
