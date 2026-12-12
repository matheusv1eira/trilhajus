import "@/lib/net";
const dev = process.env.NODE_ENV !== "production"; // detalhes técnicos só fora de produção
export const modelos = () => [...new Set([...(process.env.GEMINI_MODELS ?? process.env.GEMINI_MODEL ?? "").split(",").map((s) => s.trim()).filter(Boolean), "gemini-2.5-flash", "gemini-2.5-flash-lite"])];
/** Motivo textual devolvido pelo Google (não contém a chave). */
const motivo = (r: Response) => r.text().then((t) => { try { return String(JSON.parse(t)?.error?.message ?? ""); } catch { return ""; } }).catch(() => "");
export type Conteudo = { role: "user" | "model"; parts: { text: string }[] };
export type ResultadoIA = { texto?: string; modelo?: string; erro?: string; status?: number };
async function chamar(model: string, key: string, base: object, ms: number, maxTokens: number): Promise<Response> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const go = (gc: object) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, signal: AbortSignal.timeout(ms), body: JSON.stringify({ ...base, generationConfig: gc }) });
  const gc = { temperature: 0.3, maxOutputTokens: maxTokens };
  const r = await go({ ...gc, thinkingConfig: { thinkingBudget: 0 } });
  return r.status === 400 ? go(gc) : r; // alguns modelos não aceitam thinkingBudget 0
}
/** Tenta os modelos em ordem, respeitando um orçamento total de ~52 s (limite de 60 s das rotas). */
export async function gerarGemini(sistema: string, contents: Conteudo[], op: { maxTokens?: number; timeoutMs?: number; orcamentoMs?: number } = {}): Promise<ResultadoIA> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { erro: dev ? "IA não configurada: defina GEMINI_API_KEY." : "Serviço de IA indisponível no momento.", status: 503 };
  const t0 = Date.now(); let cota = false, tempo = false, vazio = false, rede = ""; let ultimo = { status: 0, msg: "" };
  for (const model of modelos()) {
    const restante = (op.orcamentoMs ?? 52000) - (Date.now() - t0); if (restante < 8000) break;
    try {
      const r = await chamar(model, key, { systemInstruction: { parts: [{ text: sistema }] }, contents }, Math.min(op.timeoutMs ?? 20000, restante), op.maxTokens ?? 4096);
      if (r.status === 401 || r.status === 403) { const m = await motivo(r); return { erro: dev ? `Chave do Gemini recusada (HTTP ${r.status}${m ? ": " + m.slice(0, 170) : ""}). Confira a chave e o projeto no Google AI Studio (aistudio.google.com/apikey) e rode "npm run diag".` : "Serviço de IA indisponível no momento.", status: 502 }; }
      if (r.status === 429) { cota = true; continue; }
      if (!r.ok) { ultimo = { status: r.status, msg: await r.text().then((t) => { try { return String(JSON.parse(t)?.error?.message ?? ""); } catch { return ""; } }).catch(() => "") }; continue; }
      const j = await r.json();
      const texto = (j?.candidates?.[0]?.content?.parts ?? []).map((x: { text?: string }) => x.text ?? "").join("").trim();
      if (texto) return { texto, modelo: model };
      vazio = true;
    } catch (e: any) { if (e?.name === "TimeoutError") tempo = true; else rede = e?.cause?.code ?? e?.name ?? "desconhecido"; }
  }
  const erro = cota ? "Limite do plano gratuito atingido. Tente novamente mais tarde."
    : rede ? (dev ? `O servidor não conseguiu acessar a API do Google (código ${rede}). Rode "npm run diag".` : "Não foi possível acessar o serviço de IA agora. Tente novamente em instantes.")
    : tempo ? "A IA demorou demais para responder. Tente uma entrada mais curta ou repita em instantes."
    : vazio ? "A IA não gerou resposta (pode ter sido bloqueada por segurança). Reformule."
    : (dev ? `Nenhum modelo respondeu (HTTP ${ultimo.status}${ultimo.msg ? ": " + ultimo.msg.slice(0, 180) : ""}). Rode "npm run diag".` : "O serviço de IA está indisponível no momento. Tente novamente em instantes.");
  return { erro, status: 502 };
}
