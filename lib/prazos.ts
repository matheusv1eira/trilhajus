// Contagem de prazos. Datas "só dia" em UTC 00:00. NÃO há calendário forense embutido: feriados/suspensões vêm do cadastro do escritório.
// Toda contagem deve ser CONFERIDA pelo advogado (a UI e o banco registram essa validação).
export type Modo = "uteis" | "corridos";
const iso = (d: Date) => d.toISOString().slice(0, 10);
export const ehUtil = (d: Date, feriados: Set<string>) => { const w = d.getUTCDay(); return w !== 0 && w !== 6 && !feriados.has(iso(d)); };
export function proximoUtil(d: Date, feriados: Set<string>): Date { const x = new Date(d); while (!ehUtil(x, feriados)) x.setUTCDate(x.getUTCDate() + 1); return x; }
/** Dias úteis: exclui o dia do começo, conta só úteis e vence no último contado. Corridos: soma os dias e prorroga para o próximo dia útil. */
export function vencimento(inicio: Date, dias: number, modo: Modo, feriados: Set<string>): Date {
  const x = new Date(inicio);
  if (modo === "corridos") { x.setUTCDate(x.getUTCDate() + dias); return proximoUtil(x, feriados); }
  for (let n = 0; n < dias; ) { x.setUTCDate(x.getUTCDate() + 1); if (ehUtil(x, feriados)) n++; }
  return x;
}
/** Meia-noite UTC do dia ATUAL em Brasília (UTC-3). Evita marcar como "vencido" um prazo que ainda vence hoje à noite. */
export const hojeBR = (agora = new Date()): Date => { const l = new Date(+agora - 3 * 3600e3); return new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate())); };
export type Situacao = "concluido" | "vencido" | "hoje" | "proximo" | "ok";
export function situacao(dueDate: Date, doneAt: Date | null, agora = new Date()): Situacao {
  if (doneAt) return "concluido";
  const hoje = +hojeBR(agora), d = +dueDate;
  return d < hoje ? "vencido" : d === hoje ? "hoje" : d - hoje <= 7 * 864e5 ? "proximo" : "ok";
}
