import { FolderLock } from "lucide-react";
import { DocumentosCivilUI } from "@/components/features/civil/documentos-civil-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireCivil } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { storageConfigurado } from "@/lib/storage";
export default async function Documentos() {
  const c = await requireCivil();
  if (!storageConfigurado()) return (<><PageHeader titulo="Meus documentos" /><EmptyState icon={FolderLock} titulo="Armazenamento indisponível no momento" descricao="Este recurso ainda não foi ativado pelo administrador do TrilhaJus. Tente novamente mais tarde." /></>);
  const docs = await prisma.civilDocument.findMany({ where: { accountId: c.id }, orderBy: { createdAt: "desc" }, take: 300 });
  return (<><PageHeader titulo="Meus documentos" subtitulo="Guarde e organize seus arquivos em um só lugar. Só você tem acesso." /><DocumentosCivilUI docs={JSON.parse(JSON.stringify(docs))} /></>);
}
