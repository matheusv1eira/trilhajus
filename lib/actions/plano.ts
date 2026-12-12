"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
// MODO TESTE (somente desenvolvimento): a cobrança online (Stripe/Mercado Pago + webhooks validados) ainda NÃO existe.
// Em produção estas ações não fazem nada; planos devem ser concedidos pelo pagamento/administrador da plataforma.
export async function ativarPlanoTeste(fd: FormData): Promise<void> {
  if (process.env.NODE_ENV === "production") return;
  const ctx = await requirePermission("settings:manage");
  const code = z.enum(["START", "PRO", "PREMIUM", "ENTERPRISE"]).safeParse(fd.get("code"));
  if (!code.success) return;
  const plano = await prisma.plan.findUnique({ where: { code: code.data } });
  if (!plano) return;
  const fim = new Date(Date.now() + 30 * 864e5);
  await prisma.subscription.upsert({ where: { officeId: ctx.officeId }, create: { officeId: ctx.officeId, planId: plano.id, status: "TRIAL", currentPeriodEnd: fim }, update: { planId: plano.id, status: "TRIAL", currentPeriodEnd: fim } });
  await prisma.activityLog.create({ data: { officeId: ctx.officeId, userId: ctx.id, action: `plano.teste.${code.data}`, entity: "Subscription" } });
  revalidatePath("/", "layout");
}
export async function removerPlanoTeste(): Promise<void> {
  if (process.env.NODE_ENV === "production") return;
  const ctx = await requirePermission("settings:manage");
  await prisma.subscription.deleteMany({ where: { officeId: ctx.officeId } });
  revalidatePath("/", "layout");
}
