import { notFound, redirect } from "next/navigation";
import { supabaseServer } from "./supabase/server";
import { prisma } from "./db";
import { planoDoEscritorio } from "./plano";
import { temRecurso } from "./plano-regras";
import { can, type Overrides, type Role } from "./permissions";
export type Ctx = { id: string; officeId: string; role: Role; permissions: Overrides; name: string };
async function sessao() { const { data: { user } } = await supabaseServer().auth.getUser(); return user; }
/** ÁREA DO ADVOGADO. officeId e role vêm SEMPRE do banco (sessão validada), nunca da requisição. Pessoa civil é desviada à sua área. */
export async function requireUser(): Promise<Ctx> {
  const user = await sessao();
  if (!user) redirect("/login");
  const u = await prisma.user.findUnique({ where: { id: user.id } });
  if (!u || !u.active) {
    const c = await prisma.civilAccount.findUnique({ where: { id: user.id }, select: { id: true } });
    const a = await prisma.platformAdmin.findUnique({ where: { id: user.id }, select: { id: true } });
    redirect(c ? "/minha-area" : a ? "/admin" : "/login");
  }
  return { id: u.id, officeId: u.officeId, role: u.role, permissions: u.permissions as Overrides, name: u.name };
}
/** Para PÁGINAS: sem a permissão, volta ao dashboard. */
export async function requireLawyer(perm?: string): Promise<Ctx> {
  const ctx = await requireUser();
  if (perm && !can(ctx, perm)) redirect("/advogado/dashboard?negado=1");
  return ctx;
}
/** Para PÁGINAS de módulos pagos: sem plano ativo que inclua o recurso, vai à página de planos. */
export async function requireRecurso(recurso: string, perm?: string): Promise<Ctx> {
  const ctx = await requireLawyer(perm);
  if (!temRecurso(await planoDoEscritorio(ctx.officeId), recurso)) redirect(`/advogado/dashboard/planos?bloqueado=${encodeURIComponent(recurso)}`);
  return ctx;
}
/** Para AÇÕES de servidor: sem a permissão, lança erro. */
export async function requirePermission(perm: string): Promise<Ctx> {
  const ctx = await requireUser();
  if (!can(ctx, perm)) throw new Error("Sem permissão para esta ação.");
  return ctx;
}
/** ÁREA DA PESSOA CIVIL. Advogado é desviado ao /advogado/dashboard. */
export async function requireCivil() {
  const user = await sessao();
  if (!user) redirect("/login");
  const c = await prisma.civilAccount.findUnique({ where: { id: user.id } });
  if (!c) {
    const l = await prisma.user.findFirst({ where: { id: user.id, active: true }, select: { id: true } });
    redirect(l ? "/advogado/dashboard" : "/login");
  }
  return c;
}
/** ADMIN DA PLATAFORMA: existe só na tabela PlatformAdmin (inserida por SQL). Quem não é admin recebe 404 (não revela que a área existe). */
export async function requirePlatformAdmin(): Promise<{ id: string; email: string }> {
  const user = await sessao();
  if (!user) redirect("/admin/login");
  const a = await prisma.platformAdmin.findUnique({ where: { id: user.id } });
  if (!a) notFound();
  return { id: a.id, email: a.email };
}
