import { describe, it, expect, vi } from "vitest";
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/db", () => ({ prisma: {} }));
vi.mock("@/lib/supabase/server", () => ({ supabaseServer: vi.fn() }));
import { signupSchema } from "@/lib/validation/auth";
describe("cadastro", () => {
  const base = { tipo: "ADVOGADO", name: "Maria", email: "A@B.com", phone: "11987654321", password: "12345678", confirm: "12345678", terms: "on", oab: "PE 123", officeName: "Silva Adv" };
  it("advogado válido normaliza e-mail", () => { const r = signupSchema.safeParse(base); expect(r.success && r.data.email).toBe("a@b.com"); });
  it("advogado exige OAB", () => expect(signupSchema.safeParse({ ...base, oab: "" }).success).toBe(false));
  it("advogado sem convite exige escritório", () => expect(signupSchema.safeParse({ ...base, officeName: "" }).success).toBe(false));
  it("advogado com convite dispensa escritório", () => expect(signupSchema.safeParse({ ...base, officeName: "", invite: "tok" }).success).toBe(true));
  it("pessoa civil dispensa OAB e escritório", () => expect(signupSchema.safeParse({ ...base, tipo: "CIVIL", oab: "", officeName: "" }).success).toBe(true));
  it("senhas diferentes falham", () => expect(signupSchema.safeParse({ ...base, confirm: "x1234567" }).success).toBe(false));
  it("exige aceite dos termos", () => expect(signupSchema.safeParse({ ...base, terms: undefined }).success).toBe(false));
});
