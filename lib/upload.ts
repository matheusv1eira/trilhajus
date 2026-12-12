export const MAX_UPLOAD = 4 * 1024 * 1024; // abaixo do limite de corpo de requisição das funções da Vercel (~4,5 MB)
// Extensão permitida E conferida pelo CONTEÚDO (assinatura do arquivo), nunca só pelo nome.
const TIPOS: Record<string, { mime: string; ok: (b: Uint8Array) => boolean }> = {
  pdf: { mime: "application/pdf", ok: (b) => b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 },
  png: { mime: "image/png", ok: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  jpg: { mime: "image/jpeg", ok: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  jpeg: { mime: "image/jpeg", ok: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  docx: { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ok: (b) => b[0] === 0x50 && b[1] === 0x4b },
  doc: { mime: "application/msword", ok: (b) => b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0 },
  txt: { mime: "text/plain", ok: (b) => !b.slice(0, 1024).includes(0) },
};
export type ArquivoValido = { ext: string; mime: string; buf: Uint8Array; nome: string };
type Candidato = { name: string; size: number; arrayBuffer(): Promise<ArrayBuffer> };
export async function validarArquivo(arq: unknown): Promise<{ erro: string } | { arquivo: ArquivoValido }> {
  const a = arq as Candidato | string | null;
  if (!a || typeof a === "string" || typeof a.arrayBuffer !== "function" || !a.size) return { erro: "Escolha um arquivo." };
  if (a.size > MAX_UPLOAD) return { erro: "Arquivo acima de 4 MB." };
  const ext = (a.name.split(".").pop() ?? "").toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(TIPOS, ext)) return { erro: "Tipo não permitido (PDF, DOC, DOCX, PNG, JPG ou TXT)." };
  const buf = new Uint8Array(await a.arrayBuffer());
  if (!TIPOS[ext].ok(buf)) return { erro: "O conteúdo do arquivo não corresponde ao tipo informado." };
  return { arquivo: { ext, mime: TIPOS[ext].mime, buf, nome: a.name.replace(/[\u0000-\u001f\\/]/g, "").slice(0, 150) } };
}
