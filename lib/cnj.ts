// Numeração única CNJ: NNNNNNN-DD.AAAA.J.TR.OOOO (Resolução CNJ 65/2008)
export const limpar = (s: string) => s.replace(/\D/g, "");
export const formatarCnj = (d: string) => `${d.slice(0, 7)}-${d.slice(7, 9)}.${d.slice(9, 13)}.${d[13]}.${d.slice(14, 16)}.${d.slice(16, 20)}`;
export function validarCnj(d: string): boolean {
  if (!/^\d{20}$/.test(d)) return false;
  const base = BigInt(d.slice(0, 7) + d.slice(9) + "00");
  return String(98n - (base % 97n)).padStart(2, "0") === d.slice(7, 9);
}
const UF = ["ac", "al", "ap", "am", "ba", "ce", "dft", "es", "go", "ma", "mt", "ms", "mg", "pa", "pb", "pr", "pe", "pi", "rj", "rn", "rs", "ro", "rr", "sc", "se", "sp", "to"];
export const RAMOS: Record<string, string> = { "3": "Tribunal Superior", "4": "Justiça Federal", "5": "Justiça do Trabalho", "6": "Justiça Eleitoral", "7": "Justiça Militar da União", "8": "Justiça Estadual", "9": "Justiça Militar Estadual" };
/** Deduz o tribunal pelos campos J e TR do número. STF/CNJ (J=1,2) não constam da API pública. */
export function tribunalDe(d: string): { alias: string; nome: string; ramo: string } | null {
  const j = d[13], tr = Number(d.slice(14, 16));
  let s: string | null = null;
  if (j === "3" && tr === 0) s = "stj";
  else if (j === "4" && tr >= 1 && tr <= 6) s = `trf${tr}`;
  else if (j === "5") s = tr === 0 ? "tst" : tr <= 24 ? `trt${tr}` : null;
  else if (j === "6") s = tr === 0 ? "tse" : tr <= 27 ? `tre-${UF[tr - 1] === "dft" ? "df" : UF[tr - 1]}` : null;
  else if (j === "7" && tr === 0) s = "stm";
  else if (j === "8" && tr >= 1 && tr <= 27) s = `tj${UF[tr - 1]}`;
  else if (j === "9") s = ({ 13: "tjmmg", 21: "tjmrs", 26: "tjmsp" } as Record<number, string>)[tr] ?? null;
  return s ? { alias: `api_publica_${s}`, nome: s.toUpperCase(), ramo: RAMOS[j] } : null;
}
/** A área (cível, criminal…) NÃO é identificável pelo número; só ramos de justiça são conferidos. */
export function avisoArea(area: string, j: string): string | undefined {
  if (area === "Trabalhista" && j !== "5") return `Este número pertence à ${RAMOS[j] ?? "outra justiça"}, não à Justiça do Trabalho.`;
  if (area === "Eleitoral" && j !== "6") return `Este número pertence à ${RAMOS[j] ?? "outra justiça"}, não à Justiça Eleitoral.`;
  if (area === "Militar" && j !== "7" && j !== "9") return `Este número pertence à ${RAMOS[j] ?? "outra justiça"}, não à Justiça Militar.`;
  if (["Cível", "Criminal", "Família", "Consumidor", "Previdenciário", "Tributário"].includes(area)) return "O número não indica a área (cível, criminal…); confira a classe e o órgão julgador abaixo.";
}

/** Data e hora de uma movimentação. DataJud manda "2026-11-27T18:25:00.000Z"; por padrão exibimos o relógio COMO ESCRITO
 *  (para bater com o site do tribunal). Se a hora sair 3 h adiantada, defina DATAJUD_HORA=utc. */
export function formatarMovimento(iso: string, modo: "escrito" | "utc" = "escrito"): { dia: string; hora: string } {
  const m = String(iso ?? "").match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (!m) return { dia: "—", hora: "" };
  if (modo === "utc" && m[4]) {
    const d = new Date(+new Date(iso) - 3 * 3600e3), p = (n: number) => String(n).padStart(2, "0");
    return { dia: `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`, hora: `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}` };
  }
  return { dia: `${m[3]}/${m[2]}/${m[1]}`, hora: m[4] ? `${m[4]}:${m[5]}` : "" };
}
