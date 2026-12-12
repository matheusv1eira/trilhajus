import { describe, it, expect } from "vitest";
import fs from "fs"; import path from "path";
const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []));
describe('arquivos "use server"', () => {
  it("exportam somente funções assíncronas e tipos", () => {
    const erros: string[] = [];
    for (const f of [...walk("app"), ...walk("lib")]) {
      const src = fs.readFileSync(f, "utf8");
      if (!/^\s*["']use server["']/.test(src)) continue;
      src.split("\n").forEach((l, i) => { if (/^export\s/.test(l) && !/^export\s+(async\s+function|type|interface)\b/.test(l)) erros.push(`${f}:${i + 1}: ${l.trim()}`); });
    }
    expect(erros).toEqual([]);
  });
});
