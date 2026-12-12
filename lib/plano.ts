import { prisma } from "./db";
import { assinaturaAtiva, recursosDe, SEM_PLANO, type PlanoAtual } from "./plano-regras";
/** Plano vigente do escritório, lido do banco a cada chamada (nunca do cliente). */
export async function planoDoEscritorio(officeId: string): Promise<PlanoAtual> {
  const sub = await prisma.subscription.findUnique({ where: { officeId }, include: { plan: true } });
  if (!sub) return SEM_PLANO;
  const ativo = assinaturaAtiva(sub);
  return { codigo: sub.plan.code, nome: sub.plan.name, ativo, recursos: ativo ? recursosDe(sub.plan.limits) : [], status: sub.status, fim: sub.currentPeriodEnd };
}
