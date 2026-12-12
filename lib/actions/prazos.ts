"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRecurso } from "@/lib/auth";
import { forOffice, prisma } from "@/lib/db";
import { vencimento } from "@/lib/prazos";
const dia = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).transform((v) => new Date(v + "T00:00:00Z")).pipe(z.date());
const prazo = z.object({ tipo: z.string().trim().min(3).max(120), description: z.string().trim().max(500).optional(), cnj: z.string().trim().max(30).optional(), inicio: dia, dias: z.coerce.number().int().min(1).max(365), modo: z.enum(["uteis", "corridos"]), legalBasis: z.string().trim().max(300).optional(), conferido: z.literal("on") });
const ctxPrazos = () => requireRecurso("prazos", "deadlines:write");
/** O vencimento é SEMPRE recalculado aqui com os feriados do banco; o valor mostrado no navegador é só prévia. */
export async function criarPrazo(fd: FormData): Promise<{ erro?: string }> {
  const ctx = await ctxPrazos();
  const p = prazo.safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: "Preencha tipo, data, dias e marque que conferiu a contagem." };
  const db = forOffice(ctx.officeId);
  const feriados = new Set((await db.holiday.findMany({ select: { date: true } })).map((h) => h.date.toISOString().slice(0, 10)));
  const due = vencimento(p.data.inicio, p.data.dias, p.data.modo, feriados);
  await db.deadline.create({ data: { officeId: ctx.officeId, type: p.data.tipo, description: p.data.description || null, cnj: p.data.cnj || null, startDate: p.data.inicio, dueDate: due, legalBasis: p.data.legalBasis || null, responsibleId: ctx.id, validatedById: ctx.id, validatedAt: new Date() } });
  revalidatePath("/advogado/dashboard/prazos"); revalidatePath("/advogado/dashboard");
  return {};
}
const uid = z.string().uuid();
export async function concluirPrazo(id: string): Promise<void> {
  const ctx = await ctxPrazos(); if (!uid.safeParse(id).success) return;
  await forOffice(ctx.officeId).deadline.updateMany({ where: { id }, data: { doneAt: new Date() } });
  revalidatePath("/advogado/dashboard/prazos"); revalidatePath("/advogado/dashboard");
}
export async function excluirPrazo(id: string): Promise<void> {
  const ctx = await ctxPrazos(); if (!uid.safeParse(id).success) return;
  await forOffice(ctx.officeId).deadline.deleteMany({ where: { id } });
  revalidatePath("/advogado/dashboard/prazos"); revalidatePath("/advogado/dashboard");
}
export async function adicionarFeriado(fd: FormData): Promise<{ erro?: string }> {
  const ctx = await ctxPrazos();
  const p = z.object({ date: dia, name: z.string().trim().min(2).max(80) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: "Informe a data e o nome." };
  const db = forOffice(ctx.officeId);
  if (await db.holiday.findFirst({ where: { date: p.data.date } })) return { erro: "Essa data já está cadastrada." };
  await db.holiday.create({ data: { officeId: ctx.officeId, date: p.data.date, name: p.data.name } });
  revalidatePath("/advogado/dashboard/prazos");
  return {};
}
export async function removerFeriado(id: string): Promise<void> {
  const ctx = await ctxPrazos(); if (!uid.safeParse(id).success) return;
  await forOffice(ctx.officeId).holiday.deleteMany({ where: { id } });
  revalidatePath("/advogado/dashboard/prazos");
}
