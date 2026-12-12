import { FerramentaIA } from "@/components/features/ia/ferramenta-ia";
import { PageHeader } from "@/components/ui/page-header";
import { analisarProcesso } from "@/lib/actions/ia-ferramentas";
import { requireRecurso } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatarCnj } from "@/lib/cnj";
export const maxDuration = 60;
export default async function Analise() {
  const ctx = await requireRecurso("ia.analise", "ai:use");
  const acomp = await prisma.trackedProcess.findMany({ where: { ownerId: ctx.id }, orderBy: { updatedAt: "desc" }, take: 100, select: { id: true, cnj: true, tribunal: true } });
  return (<><PageHeader titulo="Análise de Processos" subtitulo="Resumo, riscos e próximos passos a partir de um processo acompanhado e/ou de texto colado." />
    <FerramentaIA acao={analisarProcesso} botao="Analisar" arquivo="analise-trilhajus" campos={[{ nome: "processoId", rotulo: "Processo acompanhado (opcional)", tipo: "select", opcoes: [{ valor: "", rotulo: "— nenhum —" }, ...acomp.map((a) => ({ valor: a.id, rotulo: `${formatarCnj(a.cnj)} · ${a.tribunal}` }))] }, { nome: "texto", rotulo: "Texto (peça, decisão, movimentações)", tipo: "textarea", linhas: 10, placeholder: "Cole aqui o conteúdo a analisar (evite dados sigilosos)." }]} /></>);
}
