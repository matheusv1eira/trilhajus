import { PageHeader } from "@/components/ui/page-header";
import { requireRecurso } from "@/lib/auth";
import { MODULOS } from "@/lib/crud/modulos";
import { forOffice } from "@/lib/db";
import { can } from "@/lib/permissions";
import { Crud } from "./crud";
/** Página padrão de um cadastro: protegida por plano + permissão, com dados SEMPRE filtrados pelo escritório da sessão. */
export async function CrudPagina({ chave, topo }: { chave: string; topo?: React.ReactNode }) {
  const m = MODULOS[chave];
  const ctx = await requireRecurso(m.recurso, m.permLer);
  const db = forOffice(ctx.officeId) as any;
  const linhas = JSON.parse(JSON.stringify(await db[m.model].findMany({ orderBy: m.ordem, take: 500 })));
  const relacoes: Record<string, { id: string; name: string }[]> = {};
  if (m.campos.some((c) => c.relacao === "client")) relacoes.client = await db.client.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" }, take: 500 });
  return (<><PageHeader titulo={m.titulo} subtitulo={m.dica} />{topo}<Crud modulo={m} linhas={linhas} relacoes={relacoes} podeEscrever={can(ctx, m.permEscrever)} podeExcluir={can(ctx, m.permExcluir ?? m.permEscrever)} /></>);
}
