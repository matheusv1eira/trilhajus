import { describe, it, expect } from "vitest";
import { formatarMovimento } from "@/lib/cnj";
import { portalOficial } from "@/lib/portais";
describe("consulta no formato do tribunal", () => {
  it("hora como escrita (padrão) bate com o relógio enviado pelo CNJ", () => expect(formatarMovimento("2026-11-27T18:25:00.000Z")).toEqual({ dia: "27/11/2026", hora: "18:25" }));
  it("modo utc converte para Brasília (UTC-3), inclusive virando o dia", () => { expect(formatarMovimento("2026-11-27T21:25:00.000Z", "utc")).toEqual({ dia: "27/11/2026", hora: "18:25" }); expect(formatarMovimento("2026-11-28T01:10:00.000Z", "utc")).toEqual({ dia: "27/11/2026", hora: "22:10" }); });
  it("só data e valores inválidos", () => { expect(formatarMovimento("2026-11-27")).toEqual({ dia: "27/11/2026", hora: "" }); expect(formatarMovimento("lixo")).toEqual({ dia: "—", hora: "" }); });
  it("link oficial só para o TJPE (verificado)", () => {
    expect(portalOficial("0070663-63.2025.8.17.2001")?.url).toBe("https://srv01.tjpe.jus.br/consultaprocessualunificada/processo/00706636320258172001");
    expect(portalOficial("00012345820268190001")).toBeNull(); // TJRJ: sem link verificado
  });
});
