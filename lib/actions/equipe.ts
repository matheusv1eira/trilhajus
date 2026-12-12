"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/db";
const ROLES = ["ADMIN", "ADVOGADO", "SOCIO", "ASSISTENTE", "SECRETARIA", "FINANCEIRO", "ESTAGIARIO"] as const;
const outrosAdmins = (officeId: string, exceto: string) => prisma.user.count({ where: { officeId, role: "ADMIN", active: true, id: { not: exceto } } });
async function alvoDe(fd: FormData) {
  const ctx = await requirePermission("team:manage");
  const id = z.string().uuid().safeParse(fd.get("userId"));
  if (!id.success) return null;
  const alvo = await prisma.user.findFirst({ where: { id: id.data, officeId: ctx.officeId } }); // escritório vem da sessão
  return alvo && alvo.id !== ctx.id ? { ctx, alvo } : null; // ninguém altera a si mesmo (evita se trancar fora)
}
export async function alterarCargo(fd: FormData): Promise<void> {
  const a = await alvoDe(fd); const role = z.enum(ROLES).safeParse(fd.get("role"));
  if (!a || !role.success) return;
  if (a.alvo.role === "ADMIN" && role.data !== "ADMIN" && !(await outrosAdmins(a.ctx.officeId, a.alvo.id))) return; // sempre sobra um admin
  await prisma.user.update({ where: { id: a.alvo.id }, data: { role: role.data } });
  await prisma.activityLog.create({ data: { officeId: a.ctx.officeId, userId: a.ctx.id, action: `equipe.cargo.${role.data}`, entity: "User", entityId: a.alvo.id } });
  revalidatePath("/advogado/dashboard/equipe");
}
export async function alternarAtivo(fd: FormData): Promise<void> {
  const a = await alvoDe(fd); if (!a) return;
  if (a.alvo.active && a.alvo.role === "ADMIN" && !(await outrosAdmins(a.ctx.officeId, a.alvo.id))) return;
  await prisma.user.update({ where: { id: a.alvo.id }, data: { active: !a.alvo.active } });
  await prisma.activityLog.create({ data: { officeId: a.ctx.officeId, userId: a.ctx.id, action: a.alvo.active ? "equipe.desativar" : "equipe.reativar", entity: "User", entityId: a.alvo.id } });
  revalidatePath("/advogado/dashboard/equipe");
}
export async function revogarConvite(fd: FormData): Promise<void> {
  const ctx = await requirePermission("team:manage"); const id = z.string().uuid().safeParse(fd.get("id"));
  if (!id.success) return;
  await prisma.invite.deleteMany({ where: { id: id.data, officeId: ctx.officeId, acceptedAt: null } });
  revalidatePath("/advogado/dashboard/equipe");
}
