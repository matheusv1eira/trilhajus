"use server";
import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireCivil } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BUCKET, clienteStorage, storageConfigurado } from "@/lib/storage";
import { validarArquivo } from "@/lib/upload";
export async function enviarDocumentoCivil(fd: FormData): Promise<{ erro?: string }> {
  const c = await requireCivil();
  if (!storageConfigurado()) return { erro: "Armazenamento não configurado." };
  const v = await validarArquivo(fd.get("arquivo"));
  if ("erro" in v) return { erro: v.erro };
  const cat = z.string().trim().max(60).safeParse(fd.get("category") ?? "Outros");
  const path = `civil/${c.id}/${randomUUID()}.${v.arquivo.ext}`;
  const { error } = await clienteStorage().storage.from(BUCKET).upload(path, v.arquivo.buf, { contentType: v.arquivo.mime, upsert: false });
  if (error) return { erro: "Falha ao enviar o arquivo." };
  await prisma.civilDocument.create({ data: { accountId: c.id, name: v.arquivo.nome, category: cat.success ? cat.data : "Outros", storagePath: path, sizeBytes: v.arquivo.buf.length } });
  revalidatePath("/minha-area/documentos"); return {};
}
export async function baixarDocumentoCivil(id: string): Promise<{ url?: string; erro?: string }> {
  const c = await requireCivil();
  if (!z.string().uuid().safeParse(id).success) return { erro: "Documento inválido." };
  const d = await prisma.civilDocument.findFirst({ where: { id, accountId: c.id } });
  if (!d || !d.storagePath.startsWith(`civil/${c.id}/`)) return { erro: "Documento não encontrado." };
  const { data, error } = await clienteStorage().storage.from(BUCKET).createSignedUrl(d.storagePath, 60, { download: d.name });
  return error || !data ? { erro: "Não foi possível gerar o link." } : { url: data.signedUrl };
}
export async function excluirDocumentoCivil(id: string): Promise<{ erro?: string }> {
  const c = await requireCivil();
  if (!z.string().uuid().safeParse(id).success) return { erro: "Documento inválido." };
  const d = await prisma.civilDocument.findFirst({ where: { id, accountId: c.id } });
  if (!d) return { erro: "Documento não encontrado." };
  await clienteStorage().storage.from(BUCKET).remove([d.storagePath]);
  await prisma.civilDocument.deleteMany({ where: { id, accountId: c.id } });
  revalidatePath("/minha-area/documentos"); return {};
}
