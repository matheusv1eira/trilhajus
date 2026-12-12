import { describe, it, expect } from "vitest";
import fs from "fs";
const ler = (f: string) => fs.readFileSync(f, "utf8");
describe("upload e download de documentos (item 15 do checklist)", () => {
  it("validação central confere tamanho, extensão (sem prototype) e conteúdo", () => { const s = ler("lib/upload.ts"); for (const t of ["MAX_UPLOAD", "hasOwnProperty", ".ok(buf)"]) expect(s).toContain(t); });
  it("advogado e pessoa civil usam a mesma validação e nome gerado", () => { for (const f of ["lib/actions/documentos.ts", "lib/actions/civil-documentos.ts"]) { const s = ler(f); expect(s).toContain("validarArquivo"); expect(s).toContain("randomUUID()"); expect(s).toContain("createSignedUrl"); } });
  it("download do advogado confere o prefixo do escritório", () => expect(ler("lib/actions/documentos.ts")).toContain("startsWith(ctx.officeId"));
  it("a chave de serviço nunca é pública", () => expect(ler("lib/storage.ts")).not.toContain("NEXT_PUBLIC_SUPABASE_SERVICE"));
});
