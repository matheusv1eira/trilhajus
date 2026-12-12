"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { registrarAdmin } from "@/lib/admin-audit";
import { requirePlatformAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { RECURSOS, type Recurso } from "@/lib/features";
// Toda função daqui chama requirePlatformAdmin() PRIMEIRO (há teste que garante) e registra auditoria.
// O admin da plataforma vê só metadados (escritório, nº de usuários, plano): nenhum dado de clientes ou processos.
const CODIGOS = ["START", "PRO", "PREMIUM", "ENTERPRISE"] as const;
const conceder = z.object({ officeId: z.string().uuid(), code: z.enum(CODIGOS), dias: z.coerce.number().int().min(1).max(366) });
export async function concederPlano(fd: FormData): Promise<void> {
  const admin = await requirePlatformAdmin();
  const p = conceder.safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const plano = await prisma.plan.findUnique({ where: { code: p.data.code } });
  if (!plano || !(await prisma.office.findUnique({ where: { id: p.data.officeId }, select: { id: true } }))) return;
  const fim = new Date(Date.now() + p.data.dias * 864e5);
  await prisma.subscription.upsert({ where: { officeId: p.data.officeId }, create: { officeId: p.data.officeId, planId: plano.id, status: "ACTIVE", currentPeriodEnd: fim }, update: { planId: plano.id, status: "ACTIVE", currentPeriodEnd: fim } });
  await registrarAdmin(admin.id, "plano.conceder", p.data.officeId, `${p.data.code} por ${p.data.dias} dias`);
  revalidatePath("/admin", "layout");
}
export async function removerPlano(fd: FormData): Promise<void> {
  const admin = await requirePlatformAdmin();
  const id = z.string().uuid().safeParse(fd.get("officeId"));
  if (!id.success) return;
  await prisma.subscription.deleteMany({ where: { officeId: id.data } });
  await registrarAdmin(admin.id, "plano.remover", id.data);
  revalidatePath("/admin", "layout");
}
const plano = z.object({ id: z.string().uuid(), name: z.string().trim().min(2).max(40), preco: z.coerce.number().min(0).max(1_000_000), features: z.array(z.enum(Object.keys(RECURSOS) as [Recurso, ...Recurso[]])) });
export async function salvarPlano(fd: FormData): Promise<void> {
  const admin = await requirePlatformAdmin();
  const p = plano.safeParse({ id: fd.get("id"), name: fd.get("name"), preco: String(fd.get("preco") ?? "0").replace(",", "."), features: fd.getAll("features") });
  if (!p.success) return;
  const atual = await prisma.plan.findUnique({ where: { id: p.data.id } });
  if (!atual) return;
  const limites = atual.limits && typeof atual.limits === "object" && !Array.isArray(atual.limits) ? (atual.limits as Record<string, unknown>) : {};
  await prisma.plan.update({ where: { id: p.data.id }, data: { name: p.data.name, priceCents: Math.round(p.data.preco * 100), limits: { ...limites, features: p.data.features } } });
  await registrarAdmin(admin.id, "plano.editar", undefined, `${atual.code}: ${p.data.features.length} recursos, R$ ${p.data.preco}`);
  revalidatePath("/admin", "layout");
}
