// Funções puras do dashboard (testáveis). Datas "só dia" em UTC 00:00; horário de exibição: Brasília.
export const saudacao = (agora = new Date()) => { const h = new Date(+agora - 3 * 3600e3).getUTCHours(); return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; };
export const dataExtensa = (agora = new Date()) => new Date(+agora - 3 * 3600e3).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
export const diasRestantes = (fim: Date | null | undefined, agora = new Date()) => (fim ? Math.max(0, Math.ceil((+fim - +agora) / 864e5)) : null);
type Snap = { instancias?: { movimentos?: { nome?: string; data?: string }[] }[]; ultimaComunicacao?: { data?: string; tipo?: string } } | null | undefined;
/** Evento mais recente do processo: movimentação (DataJud) ou comunicação (DJEN). */
export function ultimoEvento(snap: Snap): { data: string; descricao: string } | null {
  let melhor: { data: string; descricao: string } | null = null;
  const considerar = (data?: string, descricao?: string) => { if (data && (!melhor || +new Date(data) > +new Date(melhor.data))) melhor = { data, descricao: descricao || "Movimentação" }; };
  for (const i of snap?.instancias ?? []) for (const m of i?.movimentos ?? []) considerar(m?.data, m?.nome);
  considerar(snap?.ultimaComunicacao?.data, snap?.ultimaComunicacao?.tipo);
  return melhor;
}
const ROTULO_SEMANA = ["Esta semana", "Próxima semana", "Em 2 semanas", "Em 3 semanas"];
/** Prazos em aberto: atrasados + próximas 4 semanas. */
export function semanas(vencimentos: Date[], hoje: Date): [string, number][] {
  const r: [string, number][] = [["Atrasados", 0], ...ROTULO_SEMANA.map((l) => [l, 0] as [string, number])];
  for (const d of vencimentos) { const dias = Math.floor((+d - +hoje) / 864e5); if (dias < 0) r[0][1]++; else if (dias < 28) r[1 + Math.floor(dias / 7)][1]++; }
  return r;
}
