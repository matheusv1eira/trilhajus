// Regras puras (sem banco), testáveis.
export const STATUS_ATIVOS = ["ACTIVE", "TRIAL"];
export type PlanoAtual = { codigo: string | null; nome: string | null; ativo: boolean; recursos: string[]; status: string | null; fim?: Date | null };
export const SEM_PLANO: PlanoAtual = { codigo: null, nome: null, ativo: false, recursos: [], status: null };
export function recursosDe(limits: unknown): string[] {
  const f = (limits as { features?: unknown } | null)?.features;
  return Array.isArray(f) ? f.filter((x): x is string => typeof x === "string") : [];
}
export function assinaturaAtiva(sub: { status: string; currentPeriodEnd: Date | null } | null, agora = new Date()): boolean {
  return !!sub && STATUS_ATIVOS.includes(sub.status) && (!sub.currentPeriodEnd || sub.currentPeriodEnd > agora);
}
/** Sem plano ativo = nenhum recurso. */
export const temRecurso = (p: PlanoAtual, r: string) => p.ativo && p.recursos.includes(r);
