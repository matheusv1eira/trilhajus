"use server";
import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRecurso } from "@/lib/auth";
import { forOffice } from "@/lib/db";
import { can } from "@/lib/permissions";
import { BUCKET, clienteStorage, storageConfigurado } from "@/lib/storage";
import { validarArquivo } from "@/lib/upload";
const ctxDoc = (perm: string) => requireRecurso("documentos", perm);
export async function enviarDocumento(fd: FormData): Promise<{ erro?: string }> {
  const ctx = await ctxDoc("docs:write");
  if (!storageConfigurado()) return { erro: "Armazenamento não configurado." };
  const v = await validarArquivo(fd.get("arquivo"));
  if ("erro" in v) return { erro: v.erro };
  const meta = z.object({ category: z.string().trim().max(60).optional(), clientId: z.string().uuid().optional().or(z.literal("")) }).safeParse(Object.fromEntries(fd));
  if (!meta.success) return { erro: "Dados inválidos." };
  const db = forOffice(ctx.officeId);
  if (meta.data.clientId && !(await db.client.findFirst({ where: { id: meta.data.clientId }, select: { id: true } }))) return { erro: "Cliente inválido." };
  const path = `${ctx.officeId}/${randomUUID()}.${v.arquivo.ext}`; // nome gerado: nunca usa o nome enviado
  const { error } = await clienteStorage().storage.from(BUCKET).upload(path, v.arquivo.buf, { contentType: v.arquivo.mime, upsert: false });
  if (error) return { erro: "Falha ao enviar o arquivo. Confira se o bucket “documentos” existe." };
  await db.document.create({ data: { officeId: ctx.officeId, clientId: meta.data.clientId || null, name: v.arquivo.nome, category: meta.data.category || null, storagePath: path, uploadedById: ctx.id } });
  revalidatePath("/advogado/dashboard/documentos");
  return {};
}
/** URL assinada de 60 s: o arquivo nunca é público. */
export async function baixarDocumento(id: string): Promise<{ url?: string; erro?: string }> {
  const ctx = await ctxDoc("docs:read");
  if (!z.string().uuid().safeParse(id).success) return { erro: "Documento inválido." };
  const d = await forOffice(ctx.officeId).document.findFirst({ where: { id } });
  if (!d || !d.storagePath.startsWith(ctx.officeId + "/")) return { erro: "Documento não encontrado." };
  const { data, error } = await clienteStorage().storage.from(BUCKET).createSignedUrl(d.storagePath, 60, { download: d.name });
  return error || !data ? { erro: "Não foi possível gerar o link." } : { url: data.signedUrl };
}
export async function excluirDocumento(id: string): Promise<{ erro?: string }> {
  const ctx = await ctxDoc("docs:read");
  if (!can(ctx, "docs:delete")) return { erro: "Sem permissão para excluir." };
  if (!z.string().uuid().safeParse(id).success) return { erro: "Documento inválido." };
  const db = forOffice(ctx.officeId); const d = await db.document.findFirst({ where: { id } });
  if (!d || !d.storagePath.startsWith(ctx.officeId + "/")) return { erro: "Documento não encontrado." };
  await clienteStorage().storage.from(BUCKET).remove([d.storagePath]);
  await db.document.deleteMany({ where: { id } });
  revalidatePath("/advogado/dashboard/documentos");
  return {};
}
