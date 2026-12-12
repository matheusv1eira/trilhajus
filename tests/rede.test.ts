import { describe, it, expect } from "vitest";
import fs from "fs";
const ler = (f: string) => fs.readFileSync(f, "utf8");
describe("rede e conexão com o Supabase", () => {
  it("dev e start forçam IPv4 primeiro (sem depender do PowerShell)", () => { const s = JSON.parse(ler("package.json")).scripts; expect(s.dev).toContain("--dns-result-order=ipv4first"); expect(s.start).toContain("--dns-result-order=ipv4first"); });
  it("instrumentation força IPv4 e está ligada no Next", () => { expect(ler("instrumentation.ts")).toContain("ipv4first"); expect(ler("next.config.mjs")).toContain("instrumentationHook: true"); });
  it("login e cadastro distinguem falha de conexão de senha errada", () => { expect(ler("app/(auth)/actions.ts")).toContain("AuthRetryableFetchError"); expect(ler("app/admin/login/actions.ts")).toContain("AuthRetryableFetchError"); });
  it("falha do banco no login vira mensagem amigável (sem tela de erro)", () => { expect(ler("app/(auth)/actions.ts")).toContain("Não foi possível acessar o banco de dados"); expect(ler("app/admin/login/actions.ts")).toContain("Não foi possível acessar o banco de dados"); });
});
