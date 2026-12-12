const CODES = ["START", "PRO", "PREMIUM", "ENTERPRISE"];
/** Período de teste dado a TODO escritório novo. Decisão comercial: vazio em TRIAL_PLAN_CODE desliga. */
export function configTrial(code = process.env.TRIAL_PLAN_CODE, dias = process.env.TRIAL_DAYS): { code: string; dias: number } | null {
  const c = (code ?? "").trim().toUpperCase(), d = Number(dias ?? 14);
  return CODES.includes(c) && Number.isInteger(d) && d >= 1 && d <= 90 ? { code: c, dias: d } : null;
}
