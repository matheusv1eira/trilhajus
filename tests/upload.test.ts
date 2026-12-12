import { describe, it, expect } from "vitest";
import { validarArquivo } from "@/lib/upload";
const arq = (name: string, bytes: number[], size = bytes.length) => ({ name, size, arrayBuffer: async () => new Uint8Array(bytes).buffer });
const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31], EXE = [0x4d, 0x5a, 0x90, 0x00];
describe("validação de upload", () => {
  it("PDF verdadeiro passa", async () => { const r = await validarArquivo(arq("peticao.pdf", PDF)); expect("arquivo" in r && r.arquivo.mime).toBe("application/pdf"); });
  it("executável renomeado para .pdf é recusado pelo conteúdo", async () => expect(await validarArquivo(arq("virus.pdf", EXE))).toEqual({ erro: "O conteúdo do arquivo não corresponde ao tipo informado." }));
  it("extensão não permitida", async () => { for (const n of ["a.exe", "a.html", "a.svg", "a.constructor", "a.__proto__", "semextensao"]) expect("erro" in (await validarArquivo(arq(n, PDF))), n).toBe(true); });
  it("acima de 4 MB", async () => expect(await validarArquivo(arq("a.pdf", PDF, 5 * 1024 * 1024))).toEqual({ erro: "Arquivo acima de 4 MB." }));
  it("vazio ou ausente", async () => { expect("erro" in (await validarArquivo(null))).toBe(true); expect("erro" in (await validarArquivo(arq("a.pdf", [], 0)))).toBe(true); });
  it("nome é higienizado", async () => { const r = await validarArquivo(arq("..\\x/y\u0000.pdf", PDF)); expect("arquivo" in r && /[\\/\u0000]/.test(r.arquivo.nome)).toBe(false); });
  it("txt com byte nulo é recusado", async () => expect("erro" in (await validarArquivo(arq("a.txt", [0x68, 0x00, 0x69])))).toBe(true));
});
