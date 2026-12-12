import { describe, it, expect } from "vitest";
import fs from "fs"; import path from "path";
const IGNORAR = new Set(["node_modules", ".next", ".git", "tests", "design", "public"]);
const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => IGNORAR.has(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : /\.(tsx?|mjs|json|sql|md)$/.test(e.name) ? [path.join(d, e.name)] : []);
const arquivos = walk(".").filter((f) => !f.endsWith("package-lock.json"));
const ler = (f: string) => fs.readFileSync(f, "utf8");
describe("segurança do repositório", () => {
  it("nenhuma chave ou senha no código", () => {
    const padroes = [/AIza[0-9A-Za-z_-]{35}/, /sb_secret_[A-Za-z0-9_-]+/, /eyJ[A-Za-z0-9_-]{30,}\.[A-Za-z0-9_-]{10,}/, /postgres(?:ql)?:\/\/[^:\s/]+:(?![\[<*]|SUA|SENHA|NOVA)[^@\s]{4,}@/];
    const achados = arquivos.flatMap((f) => padroes.filter((p) => p.test(ler(f))).map((p) => `${f} ~ ${p}`));
    expect(achados).toEqual([]);
  });
  it(".env está no .gitignore", () => { const g = ler(".gitignore"); expect(g).toMatch(/^\.env$/m); expect(g).toMatch(/^\.env\.\*$/m); });
  it("nenhuma variável NEXT_PUBLIC guarda segredo", () => { expect(arquivos.filter((f) => /NEXT_PUBLIC_\w*(SECRET|SERVICE|PRIVATE|PASSWORD)/.test(ler(f)))).toEqual([]); });
  it("sem HTML injetado, SQL cru ou eval", () => { const ruins = /dangerouslySetInnerHTML|\$queryRawUnsafe|\$executeRawUnsafe|\beval\(/; expect(arquivos.filter((f) => /\.tsx?$/.test(f) && ruins.test(ler(f)))).toEqual([]); });
  it("headers de segurança configurados", () => { const c = ler("next.config.mjs"); for (const h of ["Content-Security-Policy", "X-Frame-Options", "X-Content-Type-Options", "Referrer-Policy"]) expect(c).toContain(h); expect(c).toContain("poweredByHeader: false"); });
  it("login, cadastro e recuperação têm limite de tentativas", () => { const a = ler("app/(auth)/actions.ts"); expect((a.match(/limitar\(/g) ?? []).length).toBeGreaterThanOrEqual(4); });
  it("otimizador de imagens desligado e bloqueado (avisos do Next)", () => { expect(ler("next.config.mjs")).toContain("unoptimized: true"); expect(ler("middleware.ts")).toContain('"/_next/image"'); });
  it("rota da IA recusa corpo gigante", () => expect(ler("app/api/ia/route.ts")).toContain("content-length"));
});
