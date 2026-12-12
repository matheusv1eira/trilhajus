import Link from "next/link";
import { notFound } from "next/navigation";
import { MovimentosCivil } from "@/components/features/civil/movimentos-civil";
import { PageHeader } from "@/components/ui/page-header";
import { requireCivil } from "@/lib/auth";
import { formatarCnj } from "@/lib/cnj";
import { prisma } from "@/lib/db";
import { z } from "zod";
export const maxDuration = 60;
export default async function Detalhe({ params }: { params: { id: string } }) {
  const c = await requireCivil();
  if (!z.string().uuid().safeParse(params.id).success) notFound();
  const t = await prisma.trackedProcess.findFirst({ where: { id: params.id, ownerId: c.id } }); // só o que é da própria conta
  if (!t) notFound();
  const snap = t.snapshot as { instancias?: unknown[]; consultadoEm?: string };
  return (<div className="space-y-4"><Link href="/minha-area/processos" className="text-sm text-azul">← Meus processos</Link>
    <PageHeader titulo={formatarCnj(t.cnj)} subtitulo={`${t.tribunal} · dados do DataJud consultados em ${snap.consultadoEm ? new Date(snap.consultadoEm).toLocaleDateString("pt-BR") : "—"}`} />
    <MovimentosCivil processoId={t.id} instancias={JSON.parse(JSON.stringify(snap.instancias ?? []))} modoHora={process.env.DATAJUD_HORA === "utc" ? "utc" : "escrito"} /></div>);
}
