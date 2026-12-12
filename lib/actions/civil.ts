"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/app/(auth)/actions";
import { requireCivil } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gerar } from "@/lib/ia";
import { PROMPT } from "@/lib/ia/prompts";
import { limitar } from "@/lib/rate-limit";
import { BUCKET, clienteStorage, storageConfigurado } from "@/lib/storage";
import { supabaseServer } from "@/lib/supabase/server";
const uid = z.string().uuid();
const quando = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/).transform((v) => new Date(v + ":00-03:00")).pipe(z.date());
// ---- Lembretes ----
export async function criarLembrete(fd: FormData): Promise<{ erro?: string }> {
  const c = await requireCivil();
  const p = z.object({ title: z.string().trim().min(2).max(120), dueAt: quando, notes: z.string().trim().max(500).optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: "Informe o título e a data/hora." };
  await prisma.civilReminder.create({ data: { accountId: c.id, title: p.data.title, dueAt: p.data.dueAt, notes: p.data.notes || null } });
  revalidatePath("/minha-area", "layout"); return {};
}
export async function concluirLembrete(id: string): Promise<{ erro?: string }> {
  const c = await requireCivil(); if (!uid.safeParse(id).success) return { erro: "Inválido." };
  await prisma.civilReminder.updateMany({ where: { id, accountId: c.id }, data: { doneAt: new Date() } }); revalidatePath("/minha-area", "layout"); return {};
}
export async function excluirLembrete(id: string): Promise<{ erro?: string }> {
  const c = await requireCivil(); if (!uid.safeParse(id).success) return { erro: "Inválido." };
  await prisma.civilReminder.deleteMany({ where: { id, accountId: c.id } }); revalidatePath("/minha-area", "layout"); return {};
}
// ---- Perfil e LGPD ----
export async function salvarPerfilCivil(_: FormState, fd: FormData): Promise<FormState> {
  const c = await requireCivil();
  const p = z.object({ name: z.string().trim().min(2).max(120), phone: z.string().trim().max(30).optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: "Confira os campos (nome com pelo menos 2 letras)." };
  await prisma.civilAccount.update({ where: { id: c.id }, data: { name: p.data.name, phone: p.data.phone || null } });
  revalidatePath("/minha-area", "layout"); return { ok: "Dados atualizados." };
}
export async function alterarSenhaCivil(_: FormState, fd: FormData): Promise<FormState> {
  await requireCivil();
  const p = z.object({ senha: z.string().min(8, "A senha deve ter ao menos 8 caracteres."), confirma: z.string() }).refine((d) => d.senha === d.confirma, { message: "As senhas não conferem." }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: p.error.issues[0].message };
  const { error } = await supabaseServer().auth.updateUser({ password: p.data.senha });
  return error ? { erro: "Não foi possível alterar a senha. Entre novamente e tente de novo." } : { ok: "Senha alterada." };
}
/** Portabilidade (LGPD art. 18): tudo que a conta possui, em JSON. */
export async function exportarMeusDados(): Promise<{ json: string }> {
  const c = await requireCivil();
  const [processos, lembretes, documentos, conversas] = await Promise.all([
    prisma.trackedProcess.findMany({ where: { ownerId: c.id }, select: { cnj: true, tribunal: true, snapshot: true, createdAt: true } }),
    prisma.civilReminder.findMany({ where: { accountId: c.id } }), prisma.civilDocument.findMany({ where: { accountId: c.id }, select: { name: true, category: true, createdAt: true } }),
    prisma.civilAiConversation.findMany({ where: { accountId: c.id }, include: { messages: { orderBy: { createdAt: "asc" }, select: { role: true, content: true, createdAt: true } } } }),
  ]);
  return { json: JSON.stringify({ exportadoEm: new Date().toISOString(), conta: { nome: c.name, email: c.email, telefone: c.phone, criadaEm: c.createdAt }, processos, lembretes, documentos, conversas }, null, 2) };
}
/** Exclusão definitiva dos dados da conta. Sem a chave de serviço o login do Supabase não é removido (fica sem acesso a nada). */
export async function excluirMinhaConta(_: FormState, fd: FormData): Promise<FormState> {
  const c = await requireCivil();
  if (String(fd.get("confirmacao") ?? "").trim().toUpperCase() !== "EXCLUIR") return { erro: "Digite EXCLUIR para confirmar." };
  const docs = await prisma.civilDocument.findMany({ where: { accountId: c.id }, select: { storagePath: true } });
  if (storageConfigurado()) { try { if (docs.length) await clienteStorage().storage.from(BUCKET).remove(docs.map((d) => d.storagePath)); } catch { /* segue: dados do banco serão apagados */ } }
  await prisma.$transaction([prisma.trackedProcess.deleteMany({ where: { ownerId: c.id } }), prisma.civilAccount.delete({ where: { id: c.id } })]);
  if (storageConfigurado()) { try { await clienteStorage().auth.admin.deleteUser(c.id); } catch { /* login órfão sem perfil não acessa nada */ } }
  await supabaseServer().auth.signOut();
  redirect("/");
}
// ---- IA: traduzir movimentação ----
export async function traduzirMovimentacao(processoId: string, instancia: number, indice: number): Promise<{ texto?: string; erro?: string }> {
  const c = await requireCivil();
  if (!uid.safeParse(processoId).success) return { erro: "Processo inválido." };
  if (!limitar(`traduzir:${c.id}`, 8, 60_000)) return { erro: "Muitas solicitações. Aguarde um minuto." };
  const t = await prisma.trackedProcess.findFirst({ where: { id: processoId, ownerId: c.id } }); // só processos da própria conta
  const ins = (t?.snapshot as { instancias?: { classe: string; assuntos: string[]; movimentos: { nome: string; data: string }[] }[] } | null)?.instancias?.[instancia];
  const mov = ins?.movimentos?.[indice];
  if (!t || !ins || !mov) return { erro: "Movimentação não encontrada." };
  const r = await gerar(PROMPT.civil, [{ role: "user", parts: [{ text: `Explique esta movimentação de processo judicial para uma pessoa leiga, em até 120 palavras: (1) o que significa; (2) o que costuma acontecer depois; (3) se a pessoa normalmente precisa fazer algo. Não afirme prazos. Termine recomendando falar com o advogado ou a Defensoria Pública.\n\nMovimentação: ${mov.nome}\nData: ${mov.data?.slice(0, 10)}\nClasse: ${ins.classe}\nAssuntos: ${ins.assuntos.join("; ")}` }] }], { maxTokens: 800, timeoutMs: 25000 });
  return r.texto ? { texto: r.texto } : { erro: r.erro };
}
