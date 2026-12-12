import "@/lib/net";
import type { Conteudo, ResultadoIA } from "./gemini";
export type Provedor = "gemini" | "openai" | "anthropic";
type Env = Record<string, string | undefined>;
type Op = { maxTokens?: number; timeoutMs?: number };
const dev = process.env.NODE_ENV !== "production"; // detalhes técnicos só fora de produção
const GENERICO = "Serviço de IA indisponível no momento.";
/** Provedores com credenciais completas, na ordem de tentativa (IA_PROVEDORES; padrão gemini,openai,anthropic). */
export function provedoresConfigurados(env: Env = process.env): Provedor[] {
  const tem: Record<Provedor, boolean> = { gemini: !!env.GEMINI_API_KEY, openai: !!(env.LLM_API_KEY && env.LLM_BASE_URL && env.LLM_MODEL), anthropic: !!(env.ANTHROPIC_API_KEY && env.ANTHROPIC_MODEL) };
  const ordem = (env.IA_PROVEDORES ?? "gemini,openai,anthropic").split(",").map((s) => s.trim().toLowerCase());
  return [...new Set(ordem)].filter((p): p is Provedor => (p === "gemini" || p === "openai" || p === "anthropic") && tem[p]);
}
const texto = (m: Conteudo) => m.parts.map((p) => p.text).join("");
export const paraOpenAI = (sistema: string, c: Conteudo[]) => [{ role: "system", content: sistema }, ...c.map((m) => ({ role: m.role === "model" ? "assistant" : "user", content: texto(m) }))];
/** A API da Anthropic exige que a conversa comece com o usuário. */
export function paraAnthropic(c: Conteudo[]) {
  const msgs = c.map((m) => ({ role: m.role === "model" ? "assistant" : "user", content: texto(m) }));
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  return msgs;
}
const motivo = (r: Response) => r.text().then((t) => { try { return String(JSON.parse(t)?.error?.message ?? ""); } catch { return ""; } }).catch(() => "");
function falha(e: unknown): ResultadoIA { const x = e as { name?: string; cause?: { code?: string } }; return { erro: x?.name === "TimeoutError" ? "A IA demorou demais para responder." : dev ? `sem conexão (${x?.cause?.code ?? x?.name ?? "?"})` : GENERICO, status: 502 }; }
/** Qualquer serviço compatível com a API da OpenAI (OpenAI, Groq, OpenRouter, Together, Mistral…). */
export async function chamarOpenAI(sistema: string, contents: Conteudo[], op: Op = {}, env: Env = process.env): Promise<ResultadoIA> {
  const base = (env.LLM_BASE_URL ?? "").replace(/\/+$/, "");
  if (!/^https:\/\//.test(base)) return { erro: dev ? "LLM_BASE_URL deve começar com https://" : GENERICO, status: 503 };
  try {
    const r = await fetch(`${base}/chat/completions`, { method: "POST", headers: { Authorization: `Bearer ${env.LLM_API_KEY}`, "Content-Type": "application/json" }, signal: AbortSignal.timeout(op.timeoutMs ?? 20000), body: JSON.stringify({ model: env.LLM_MODEL, messages: paraOpenAI(sistema, contents), temperature: 0.3, max_tokens: op.maxTokens ?? 4096 }) });
    if (!r.ok) { const m = await motivo(r); return { erro: dev ? `HTTP ${r.status}${m ? ": " + m.slice(0, 170) : ""}` : GENERICO, status: 502 }; }
    const j = await r.json(); const t = String(j?.choices?.[0]?.message?.content ?? "").trim();
    return t ? { texto: t, modelo: env.LLM_MODEL } : { erro: "resposta vazia", status: 502 };
  } catch (e) { return falha(e); }
}
export async function chamarAnthropic(sistema: string, contents: Conteudo[], op: Op = {}, env: Env = process.env): Promise<ResultadoIA> {
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": env.ANTHROPIC_API_KEY ?? "", "anthropic-version": "2023-06-01", "Content-Type": "application/json" }, signal: AbortSignal.timeout(op.timeoutMs ?? 20000), body: JSON.stringify({ model: env.ANTHROPIC_MODEL, max_tokens: op.maxTokens ?? 4096, temperature: 0.3, system: sistema, messages: paraAnthropic(contents) }) });
    if (!r.ok) { const m = await motivo(r); return { erro: dev ? `HTTP ${r.status}${m ? ": " + m.slice(0, 170) : ""}` : GENERICO, status: 502 }; }
    const j = await r.json(); const t = ((j?.content ?? []) as { text?: string }[]).map((b) => b.text ?? "").join("").trim();
    return t ? { texto: t, modelo: env.ANTHROPIC_MODEL } : { erro: "resposta vazia", status: 502 };
  } catch (e) { return falha(e); }
}
