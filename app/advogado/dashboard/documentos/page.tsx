import { FolderLock } from "lucide-react";
import { DocumentosUI } from "@/components/features/documentos/documentos-ui";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireRecurso } from "@/lib/auth";
import { forOffice } from "@/lib/db";
import { can } from "@/lib/permissions";
import { storageConfigurado } from "@/lib/storage";
export default async function Documentos() {
  const ctx = await requireRecurso("documentos", "docs:read");
  if (!storageConfigurado()) return (<><PageHeader titulo="Documentos" subtitulo="Repositório seguro por escritório." /><EmptyState icon={FolderLock} titulo="Armazenamento ainda não configurado" descricao="No Supabase: Storage → New bucket → nome “documentos”, marcado como PRIVADO. Depois, copie a chave service_role (Project Settings → API) para SUPABASE_SERVICE_ROLE_KEY no .env e reinicie. Essa chave é secreta: nunca a coloque em NEXT_PUBLIC_ nem no Git." /></>);
  const db = forOffice(ctx.officeId);
  const [docs, clientes] = await Promise.all([db.document.findMany({ orderBy: { createdAt: "desc" }, take: 300, include: { client: { select: { name: true } } } }), db.client.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" }, take: 500 })]);
  return (<><PageHeader titulo="Documentos" subtitulo="Arquivos privados do escritório. O download usa link temporário de 60 segundos." /><DocumentosUI docs={JSON.parse(JSON.stringify(docs))} clientes={clientes} pode={can(ctx, "docs:write")} podeExcluir={can(ctx, "docs:delete")} /></>);
}
