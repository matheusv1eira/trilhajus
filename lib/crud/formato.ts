import { mascararDoc } from "@/lib/validacao";
import type { Opcao, TipoCampo } from "./config";
type Tipo = TipoCampo | "cpfcnpj";
export function formatar(v: unknown, tipo: Tipo = "texto", opcoes?: Opcao[]): string {
  if (v === null || v === undefined || v === "") return "—";
  const s = String(v);
  switch (tipo) {
    case "data": return new Date(s).toLocaleDateString("pt-BR", { timeZone: "UTC" });
    case "datahora": return new Date(s).toLocaleString("pt-BR", { timeZone: "America/Recife", dateStyle: "short", timeStyle: "short" });
    case "dinheiro": return Number(s).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    case "select": return opcoes?.find((o) => o.valor === s)?.rotulo ?? s;
    case "cpfcnpj": return mascararDoc(s);
    default: return s;
  }
}
/** Valor do registro → valor do <input>. */
export function paraInput(v: unknown, tipo: Tipo): string {
  if (v === null || v === undefined) return "";
  const s = String(v);
  if (tipo === "data") return s.slice(0, 10);
  if (tipo === "datahora") return new Date(+new Date(s) - 3 * 3600e3).toISOString().slice(0, 16);
  if (tipo === "dinheiro") return Number(s).toFixed(2).replace(".", ",");
  if (tipo === "cpfcnpj") return mascararDoc(s);
  return s;
}
