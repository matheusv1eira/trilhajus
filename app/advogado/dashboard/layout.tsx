import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { planoDoEscritorio } from "@/lib/plano";
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireUser(); // bloqueia pessoa civil e usuário inativo
  const plano = await planoDoEscritorio(ctx.officeId);
  const superAdmin = !!(await prisma.platformAdmin.findUnique({ where: { id: ctx.id }, select: { id: true } }));
  return <AppShell area="advogado" role={ctx.role} nome={ctx.name} recursos={plano.recursos} superAdmin={superAdmin}>{children}</AppShell>;
}
