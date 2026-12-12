import { z } from "zod";
import { parseOab } from "@/lib/oab";

export const signupSchema = z.object({
  tipo: z.enum(["ADVOGADO", "CIVIL"]),
  name: z.string().trim().min(2, "Informe seu nome completo."),
  email: z.string().trim().toLowerCase().email("E-mail inválido."),
  phone: z.string().trim().min(10, "Informe um telefone válido."),
  password: z.string().min(8, "A senha deve ter ao menos 8 caracteres."),
  confirm: z.string(),
  terms: z.literal("on", { message: "Aceite os Termos de Uso e a Política de Privacidade." }),
  oab: z.string().trim().optional(),
  officeName: z.string().trim().optional(),
  invite: z.string().optional(),
})
  .refine((d) => d.password === d.confirm, { message: "As senhas não conferem.", path: ["confirm"] })
  .refine((d) => d.tipo === "CIVIL" || !!parseOab(d.oab), { message: "Informe a OAB com a UF (ex.: PE 858474).", path: ["oab"] })
  .refine((d) => d.tipo === "CIVIL" || d.invite || (d.officeName && d.officeName.length >= 2), { message: "Informe o nome do escritório.", path: ["officeName"] });
