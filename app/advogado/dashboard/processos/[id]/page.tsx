import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ResultadoProcesso } from "@/components/features/processos/resultado-processo";
import { PageHeader } from "@/components/ui/page-header";
import { requireRecurso } from "@/lib/auth";
import { formatarCnj } from "@/lib/cnj";
import { prisma } from "@/lib/db";
import { portalOficial } from "@/lib/portais";
import type { Instancia } from "@/lib/actions/consulta";
export default async function Detalhe({ params }: { params: { id: string } }) {
  const ctx = await requireRecurso("processos", "cases:read");
  if (!z.string().uuid().safeParse(params.id).success) notFound();
  const t = await prisma.trackedProcess.findFirst({ where: { id: params.id, ownerId: ctx.id } }); // só o que é do próprio usuário
  if (!t) notFound();
  const snap = t.snapshot as { instancias?: Instancia[]; consultadoEm?: string; ultimaComunicacao?: { data: string; tipo: string; orgao: string } };
  const modo = process.env.DATAJUD_HORA === "utc" ? "utc" : "escrito";
  return (<div className="space-y-4"><Link href="/advogado/dashboard/processos" className="text-sm text-azul">← Meus processos</Link>
    <PageHeader titulo={formatarCnj(t.cnj)} subtitulo={`${t.tribunal} · dados do DataJud consultados em ${snap.consultadoEm ? new Date(snap.consultadoEm).toLocaleDateString("pt-BR") : "—"}`} />
    {(snap.instancias ?? []).length ? JSON.parse(JSON.stringify(snap.instancias)).map((i: Instancia, k: number) => <ResultadoProcesso key={k} numero={formatarCnj(t.cnj)} instancia={i} modoHora={modo} portal={portalOficial(t.cnj)} />)
      : <p className="card text-sm text-slate-600">Detalhes ainda não carregados do DataJud. {snap.ultimaComunicacao && `Última comunicação (DJEN): ${snap.ultimaComunicacao.tipo} em ${new Date(snap.ultimaComunicacao.data).toLocaleDateString("pt-BR", { timeZone: "UTC" })}.`} Use “Completar no DataJud” na lista de processos.</p>}</div>);
}
