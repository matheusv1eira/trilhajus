import { describe, it, expect } from "vitest";
import { dataIso, normalizarComunicacao, prioridadeSugerida, semHtml } from "@/lib/djen";
const V = "00012345820268170001";
describe("DJEN: normalização de comunicações", () => {
  it("snake_case com processo válido", () => { const c = normalizarComunicacao({ id: 99, data_disponibilizacao: "2026-09-14", numero_processo: V, siglaTribunal: "tjpe", tipoComunicacao: "Intimação", nomeOrgao: "1ª Vara", texto: "<p>Prazo de 15 dias</p>", link: "https://exemplo.gov.br/x" }); expect(c).toMatchObject({ externalId: "99", cnj: V, tribunal: "TJPE", tipo: "Intimação", data: "2026-09-14", texto: "Prazo de 15 dias", link: "https://exemplo.gov.br/x" }); });
  it("camelCase e número com máscara", () => { const m = `${V.slice(0, 7)}-${V.slice(7, 9)}.${V.slice(9, 13)}.${V[13]}.${V.slice(14, 16)}.${V.slice(16)}`; expect(normalizarComunicacao({ dataDisponibilizacao: "2026-09-14", numeroProcesso: m })?.cnj).toBe(V); });
  it("número inválido não vira processo, mas a comunicação é mantida", () => { const c = normalizarComunicacao({ data_disponibilizacao: "2026-09-14", numero_processo: "12345" }); expect(c?.cnj).toBeNull(); expect(c?.externalId).toBeTruthy(); });
  it("sem data a comunicação é descartada", () => expect(normalizarComunicacao({ numero_processo: V })).toBeNull());
  it("datas no formato brasileiro", () => { expect(dataIso("14/09/2026")).toBe("2026-09-14"); expect(dataIso("2026-09-14T10:00:00Z")).toBe("2026-09-14"); expect(dataIso("lixo")).toBeNull(); });
  it("remove HTML e preserva quebras", () => expect(semHtml("<p>Olá&nbsp;mundo</p><p>Linha 2</p><script>x</script>")).toBe("Olá mundo\nLinha 2\nx"));
  it("só aceita link https", () => expect(normalizarComunicacao({ data_disponibilizacao: "2026-09-14", link: "http://inseguro" })?.link).toBeNull());
  it("advogados em formato aninhado", () => expect(normalizarComunicacao({ data_disponibilizacao: "2026-09-14", destinatarioadvogados: [{ advogado: { nome: "Maria", numero_oab: "858474", uf_oab: "PE" } }] })?.advogados).toEqual([{ nome: "Maria", oab: "858474", uf: "PE" }]));
  it("prioridade sugerida", () => { const base = { externalId: "1", cnj: null, tribunal: "", orgao: "", classe: "", data: "2026-09-14", link: null, advogados: [] }; expect(prioridadeSugerida({ ...base, tipo: "Intimação", texto: "" })).toBe("ALTA"); expect(prioridadeSugerida({ ...base, tipo: "Lista de distribuição", texto: "" })).toBe("MEDIA"); });
});
