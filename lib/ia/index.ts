import { gerarGemini, type Conteudo, type ResultadoIA } from "./gemini";
import { chamarAnthropic, chamarOpenAI, provedoresConfigurados } from "./provedores";
const dev = process.env.NODE_ENV !== "production";
/** Tenta cada provedor configurado, em ordem, dentro de ~52 s (limite de 60 s das rotas). Se um falhar (chave suspensa, cota, rede), segue para o próximo. */
export async function gerar(sistema: string, contents: Conteudo[], op: { maxTokens?: number; timeoutMs?: number } = {}): Promise<ResultadoIA> {
  const provs = provedoresConfigurados();
  if (!provs.length) return { erro: dev ? "Nenhuma IA configurada: defina GEMINI_API_KEY (ou LLM_* / ANTHROPIC_*)." : "Serviço de IA indisponível no momento.", status: 503 };
  const t0 = Date.now(); const falhas: string[] = []; let ultimo: ResultadoIA = {};
  for (let i = 0; i < provs.length; i++) {
    const restante = 52000 - (Date.now() - t0); if (restante < 6000) break;
    const orcamento = i < provs.length - 1 ? Math.min(restante, 30000) : restante; // deixa tempo para o próximo
    const p = provs[i], o = { ...op, timeoutMs: Math.min(op.timeoutMs ?? 20000, orcamento) };
    const r = p === "gemini" ? await gerarGemini(sistema, contents, { ...o, orcamentoMs: orcamento }) : p === "openai" ? await chamarOpenAI(sistema, contents, o) : await chamarAnthropic(sistema, contents, o);
    if (r.texto) return r;
    falhas.push(`${p}: ${r.erro}`); ultimo = r;
  }
  return { erro: dev ? falhas.join(" | ") : ultimo.erro ?? "Serviço de IA indisponível no momento.", status: ultimo.status ?? 502 };
}
