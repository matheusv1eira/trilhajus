import { prisma } from "./db";
/** Registra ação do admin da plataforma. Nunca grava senhas ou dados de clientes. */
export async function registrarAdmin(adminId: string, action: string, officeId?: string, detail?: string) {
  await prisma.adminAudit.create({ data: { adminId, action, officeId: officeId ?? null, detail: detail ?? null } });
}
