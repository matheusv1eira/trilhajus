import { describe, it, expect } from "vitest";
import fs from "fs"; import path from "path";
const ler = (f: string) => fs.readFileSync(f, "utf8");
const paginas = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? paginas(path.join(d, e.name)) : /\.tsx$/.test(e.name) ? [path.join(d, e.name)] : []);
describe("admin da plataforma", () => {
  it("toda ação de admin chama requirePlatformAdmin e registra auditoria", () => {
    const src = ler("lib/actions/admin.ts"); const n = (src.match(/export async function/g) ?? []).length;
    expect(n).toBeGreaterThan(0);
    expect((src.match(/await requirePlatformAdmin\(\)/g) ?? []).length).toBe(n);
    expect((src.match(/await registrarAdmin\(/g) ?? []).length).toBeGreaterThanOrEqual(n);
  });
  it("layout e TODAS as páginas do painel exigem admin", () => {
    expect(ler("app/admin/(painel)/layout.tsx")).toContain("requirePlatformAdmin");
    for (const f of paginas("app/admin/(painel)").filter((f) => f.endsWith("page.tsx"))) expect(ler(f), f).toContain("requirePlatformAdmin");
  });
  it("login do admin: limite de tentativas, checagem da tabela e mensagem única", () => {
    const src = ler("app/admin/login/actions.ts");
    expect(src).toContain("limitar("); expect(src).toContain("platformAdmin.findUnique");
    expect((src.match(/E-mail ou senha incorretos\./g) ?? []).length).toBe(1);
  });
  it("não existe ação que promova alguém a admin", () => { for (const f of ["lib/actions/admin.ts", "app/admin/login/actions.ts"]) expect(ler(f)).not.toMatch(/platformAdmin\.(create|upsert|update)/); });
  it("middleware libera /admin/login e manda o resto do /admin para o login do admin", () => { const m = ler("middleware.ts"); expect(m).toContain('"/admin/login"'); expect(m).toContain('startsWith("/admin") ? "/admin/login"'); });
});
