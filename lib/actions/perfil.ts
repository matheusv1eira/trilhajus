"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/app/(auth)/actions";
import { requireUser } from "@/lib/auth";
import { formatarOab, parseOab } from "@/lib/oab";
import { prisma } from "@/lib/db";
import { supabaseServer } from "@/lib/supabase/server";
export async function salvarPerfil(_: FormState, fd: FormData): Promise<FormState> {
  const ctx = await requireUser();
  const p = z.object({ name: z.string().trim().min(2).max(120), phone: z.string().trim().max(30).optional(), oab: z.string().trim().max(30).optional(), officeName: z.string().trim().min(2).max(120).optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: "Confira os campos (nome com pelo menos 2 letras)." };
  const oab = p.data.oab ? parseOab(p.data.oab) : null;
  if (p.data.oab && !oab) return { erro: "OAB inválida. Use a UF e o número, ex.: PE 858474." };
  const atual = await prisma.user.findUnique({ where: { id: ctx.id }, select: { oab: true } });
  const nova = formatarOab(oab);
  await prisma.user.update({ where: { id: ctx.id }, data: { name: p.data.name, phone: p.data.phone || null, oab: nova, ...(nova !== atual?.oab ? { oabSyncedAt: null } : {}) } });
  if (ctx.role === "ADMIN" && p.data.officeName) await prisma.office.update({ where: { id: ctx.officeId }, data: { name: p.data.officeName } });
  revalidatePath("/", "layout");
  return { ok: "Perfil atualizado." };
}
export async function alterarSenha(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser();
  const p = z.object({ senha: z.string().min(8, "A senha deve ter ao menos 8 caracteres."), confirma: z.string() }).refine((d) => d.senha === d.confirma, { message: "As senhas não conferem." }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: p.error.issues[0].message };
  const { error } = await supabaseServer().auth.updateUser({ password: p.data.senha });
  return error ? { erro: "Não foi possível alterar a senha. Entre novamente e tente de novo." } : { ok: "Senha alterada." };
}
