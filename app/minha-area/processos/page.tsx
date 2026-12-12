import { Acompanhados } from "@/components/features/processos/acompanhados";
import { ConsultaProcesso } from "@/components/features/processos/consulta-processo";
import { PageHeader } from "@/components/ui/page-header";
import { requireCivil } from "@/lib/auth";
import { prisma } from "@/lib/db";
export default async function Processos() {
  const c = await requireCivil();
  const itens = await prisma.trackedProcess.findMany({ where: { ownerId: c.id }, orderBy: { updatedAt: "desc" }, take: 50 });
  return (<div className="space-y-6"><PageHeader titulo="Consultar e acompanhar" subtitulo="Escolha a área, digite o número do processo e consulte no DataJud (CNJ)." /><ConsultaProcesso />
    <section><h2 className="mb-3 text-lg font-semibold">Acompanhados</h2><Acompanhados itens={itens} detalheBase="/minha-area/processos" /></section></div>);
}
