import { Hammer } from "lucide-react";
import { requireCivil, requireLawyer, requireRecurso } from "@/lib/auth";
import { todosItens } from "@/lib/navigation";
import { EmptyState } from "./empty-state";
import { PageHeader } from "./page-header";
/** Página de módulo ainda não implementado: protegida, honesta e sempre com um caminho de volta. */
export async function Proximamente({ href }: { href: string }) {
  const item = todosItens.find((i) => i.href === href)!;
  if (href.startsWith("/advogado/dashboard")) { if (item.recurso) await requireRecurso(item.recurso, item.perm); else await requireLawyer(item.perm); } else await requireCivil();
  const base = href.startsWith("/advogado/dashboard") ? "/advogado/dashboard" : "/minha-area";
  return (<><PageHeader titulo={item.label} subtitulo={item.desc} /><EmptyState icon={Hammer} titulo="Este módulo ainda não foi implementado" descricao={`Previsto para a Etapa ${item.etapa}. Nenhum dado de exemplo é exibido enquanto ele não existe.`} acao={{ label: "Voltar ao início", href: base }} /></>);
}
