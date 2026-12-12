import { z } from "zod";
import { cnpjValido, cpfValido } from "@/lib/validacao";
import type { Campo, Modulo } from "./config";
function esquema(c: Campo): z.ZodTypeAny {
  switch (c.tipo) {
    case "numero": return z.coerce.number().finite();
    case "dinheiro": return z.string().transform((v) => Number(v.replace(/\./g, "").replace(",", "."))).pipe(z.number().min(0).max(1e12));
    case "data": return z.string().regex(/^\d{4}-\d{2}-\d{2}$/).transform((v) => new Date(v + "T00:00:00Z")).pipe(z.date());
    case "datahora": return z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/).transform((v) => new Date(v + ":00-03:00")).pipe(z.date());
    case "select": return z.enum((c.opcoes ?? []).map((x) => x.valor) as [string, ...string[]]);
    case "relacao": return z.string().uuid();
    default: return z.string().trim().max(c.max ?? (c.tipo === "textarea" ? 8000 : 300));
  }
}
/** Converte e valida o formulário NO SERVIDOR, só com os campos declarados no módulo (campos extras são ignorados). */
export function converter(m: Modulo, fd: FormData): { dados?: Record<string, unknown>; erro?: string } {
  const dados: Record<string, unknown> = {};
  for (const c of m.campos) {
    const bruto = String(fd.get(c.nome) ?? "").trim();
    if (!bruto) { if (c.obrigatorio) return { erro: `Preencha: ${c.rotulo}.` }; dados[c.nome] = null; continue; }
    if (c.mascara === "cpfcnpj") {
      const d = bruto.replace(/\D/g, "");
      if (!(d.length === 11 ? cpfValido(d) : d.length === 14 ? cnpjValido(d) : false)) return { erro: "CPF/CNPJ inválido." };
      dados[c.nome] = d; continue;
    }
    const r = esquema(c).safeParse(bruto);
    if (!r.success) return { erro: `Valor inválido: ${c.rotulo}.` };
    dados[c.nome] = r.data;
  }
  if (m.chave === "clientes" && dados.document) {
    const n = String(dados.document).length;
    if ((dados.type === "PF" && n !== 11) || (dados.type === "PJ" && n !== 14)) return { erro: dados.type === "PF" ? "Pessoa física exige CPF (11 dígitos)." : "Pessoa jurídica exige CNPJ (14 dígitos)." };
  }
  return { dados };
}
