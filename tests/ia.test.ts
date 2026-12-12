import { describe, it, expect } from "vitest";
import { paraAnthropic, paraOpenAI, provedoresConfigurados } from "@/lib/ia/provedores";
const c = (role: "user" | "model", t: string) => ({ role, parts: [{ text: t }] });
describe("provedores de IA", () => {
  it("só entram os provedores com credenciais completas", () => {
    expect(provedoresConfigurados({ GEMINI_API_KEY: "x" })).toEqual(["gemini"]);
    expect(provedoresConfigurados({ LLM_API_KEY: "x", LLM_BASE_URL: "https://a/v1" })).toEqual([]);
    expect(provedoresConfigurados({ GEMINI_API_KEY: "x", LLM_API_KEY: "k", LLM_BASE_URL: "https://a/v1", LLM_MODEL: "m", ANTHROPIC_API_KEY: "a", ANTHROPIC_MODEL: "c" })).toEqual(["gemini", "openai", "anthropic"]);
  });
  it("IA_PROVEDORES define a ordem e ignora nomes inválidos", () => expect(provedoresConfigurados({ GEMINI_API_KEY: "x", ANTHROPIC_API_KEY: "a", ANTHROPIC_MODEL: "c", IA_PROVEDORES: "anthropic, foo ,gemini,anthropic" })).toEqual(["anthropic", "gemini"]));
  it("OpenAI: prompt de sistema primeiro e papéis traduzidos", () => expect(paraOpenAI("S", [c("user", "a"), c("model", "b")])).toEqual([{ role: "system", content: "S" }, { role: "user", content: "a" }, { role: "assistant", content: "b" }]));
  it("Anthropic: a conversa começa pelo usuário", () => expect(paraAnthropic([c("model", "x"), c("user", "a"), c("model", "b")])).toEqual([{ role: "user", content: "a" }, { role: "assistant", content: "b" }]));
});
