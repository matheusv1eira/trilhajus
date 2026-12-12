export type Role = "ADMIN" | "ADVOGADO" | "SOCIO" | "ASSISTENTE" | "SECRETARIA" | "FINANCEIRO" | "ESTAGIARIO";
export type Overrides = { grant?: string[]; deny?: string[] } | null;
// Formato "recurso:ação". "*" = tudo. Recursos: clients, cases, docs, deadlines, agenda, tasks, fin, ai, team, settings.
const R: Record<Role, string[]> = {
  ADMIN: ["*"],
  SOCIO: ["clients:*", "cases:*", "docs:*", "deadlines:*", "agenda:*", "tasks:*", "fin:*", "ai:*", "team:read"],
  ADVOGADO: ["clients:*", "cases:*", "docs:*", "deadlines:*", "agenda:*", "tasks:*", "ai:*", "fin:read"],
  ASSISTENTE: ["clients:read", "clients:write", "cases:read", "cases:write", "docs:read", "docs:write", "deadlines:read", "deadlines:write", "agenda:*", "tasks:*"],
  SECRETARIA: ["clients:read", "clients:write", "cases:read", "docs:read", "deadlines:read", "agenda:*", "tasks:*"],
  FINANCEIRO: ["clients:read", "cases:read", "fin:*"],
  ESTAGIARIO: ["clients:read", "cases:read", "docs:read", "deadlines:read", "agenda:read", "tasks:read", "tasks:write"],
};
const match = (list: string[], perm: string) => {
  const [res] = perm.split(":");
  return list.includes("*") || list.includes(perm) || list.includes(`${res}:*`);
};
/** Negações do administrador vencem sempre; concessões somam ao perfil. */
export function can(u: { role: Role; permissions?: Overrides }, perm: string): boolean {
  if (u.permissions?.deny && match(u.permissions.deny, perm)) return false;
  if (u.permissions?.grant && match(u.permissions.grant, perm)) return true;
  return match(R[u.role], perm);
}
