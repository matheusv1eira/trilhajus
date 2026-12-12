import { describe, it, expect } from "vitest";
import { cnpjValido, cpfValido, mascararDoc } from "@/lib/validacao";
describe("CPF e CNPJ", () => {
  it("CPF", () => { expect(cpfValido("529.982.247-25")).toBe(true); expect(cpfValido("111.111.111-11")).toBe(false); expect(cpfValido("529.982.247-26")).toBe(false); });
  it("CNPJ", () => { expect(cnpjValido("11.222.333/0001-81")).toBe(true); expect(cnpjValido("11.222.333/0001-82")).toBe(false); expect(cnpjValido("00000000000000")).toBe(false); });
  it("máscara", () => { expect(mascararDoc("52998224725")).toBe("529.982.247-25"); expect(mascararDoc("11222333000181")).toBe("11.222.333/0001-81"); });
});
