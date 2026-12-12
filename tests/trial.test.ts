import { describe, it, expect } from "vitest";
import { configTrial } from "@/lib/trial";
describe("teste grátis de escritório novo", () => {
  it("plano e dias válidos", () => expect(configTrial("pro", "14")).toEqual({ code: "PRO", dias: 14 }));
  it("vazio desliga", () => { expect(configTrial("", "14")).toBeNull(); expect(configTrial(undefined, undefined)).toBeNull(); });
  it("plano desconhecido ou dias fora de 1–90 desligam", () => { expect(configTrial("VIP", "14")).toBeNull(); expect(configTrial("PRO", "0")).toBeNull(); expect(configTrial("PRO", "365")).toBeNull(); expect(configTrial("PRO", "abc")).toBeNull(); });
  it("dias ausentes usam 14", () => expect(configTrial("START", undefined)).toEqual({ code: "START", dias: 14 }));
});
