import { headers } from "next/headers";
// Limitador em memória (janela deslizante). ATENÇÃO: reinicia com o servidor e não é compartilhado entre instâncias
// serverless. Em produção com várias instâncias, trocar por Redis/Upstash mantendo esta mesma interface.
const baldes = new Map<string, number[]>();
/** true = permitido; false = limite estourado. */
export function limitar(chave: string, max: number, janelaMs: number): boolean {
  const agora = Date.now();
  const lista = (baldes.get(chave) ?? []).filter((t) => agora - t < janelaMs);
  if (lista.length >= max) { baldes.set(chave, lista); return false; }
  lista.push(agora); baldes.set(chave, lista);
  if (baldes.size > 5000) for (const [k, v] of baldes) if (!v.some((t) => agora - t < janelaMs)) baldes.delete(k);
  return true;
}
export function ipDoCliente(): string {
  const h = headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "local").trim();
}
