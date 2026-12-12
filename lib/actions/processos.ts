"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRecurso } from "@/lib/auth";
import { forOffice, prisma } from "@/lib/db";
const schema = z.object({ id: z.string().uuid(), clientId: z.string().uuid().optional().or(z.literal("")), labels: z.string().max(400).optional(), notes: z.string().trim().max(2000).optional() });
export async function atualizarAcompanhamento(fd: FormData): Promise<{ erro?: string }> {
  const ctx = await requireRecurso("processos", "cases:write");
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: "Dados inválidos." };
  if (p.data.clientId && !(await forOffice(ctx.officeId).client.findFirst({ where: { id: p.data.clientId }, select: { id: true } }))) return { erro: "Cliente inválido." };
  const labels = [...new Set((p.data.labels ?? "").split(",").map((s) => s.trim().slice(0, 30)).filter(Boolean))].slice(0, 10);
  const n = await prisma.trackedProcess.updateMany({ where: { id: p.data.id, ownerId: ctx.id }, data: { clientId: p.data.clientId || null, labels, notes: p.data.notes || null, officeId: ctx.officeId } }); // só processos do próprio usuário
  if (!n.count) return { erro: "Processo não encontrado." };
  revalidatePath("/advogado/dashboard/processos"); return {};
}
