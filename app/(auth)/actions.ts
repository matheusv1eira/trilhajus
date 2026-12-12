"use server";
import { createHash } from "crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { supabaseServer } from "@/lib/supabase/server";
import { ipDoCliente, limitar } from "@/lib/rate-limit";
import { configTrial } from "@/lib/trial";
import { formatarOab, parseOab } from "@/lib/oab";
import { signupSchema } from "@/lib/validation/auth";
const MSG_CONEXAO = "Não foi possível conectar ao serviço de autenticação. Verifique sua internet e tente novamente em instantes.";
const semConexao = (e: { name?: string; status?: number } | null) => !!e && (e.name === "AuthRetryableFetchError" || e.status === 0);
export type FormState = { erro?: string; ok?: string };
const site = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function signUp(_: FormState, fd: FormData): Promise<FormState> {
  const p = signupSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: p.error.issues[0].message };
  const d = p.data;
  if (!limitar(`signup:${ipDoCliente()}`, 5, 3600e3)) return { erro: "Muitas tentativas de cadastro. Tente novamente mais tarde." };
  const civil = d.tipo === "CIVIL";
  let invite = null;
  if (d.invite && !civil) {
    invite = await prisma.invite.findUnique({ where: { tokenHash: createHash("sha256").update(d.invite).digest("hex") } });
    if (!invite || invite.acceptedAt || invite.expiresAt < new Date() || invite.email !== d.email) return { erro: "Convite inválido, expirado ou emitido para outro e-mail." };
  }
  const { data, error } = await supabaseServer().auth.signUp({ email: d.email, password: d.password, options: { emailRedirectTo: `${site()}/auth/callback?next=/advogado/dashboard` } });
  if (error || !data.user) {
    if (semConexao(error)) return { erro: MSG_CONEXAO };
    return { erro: process.env.NODE_ENV !== "production" && error ? `Não foi possível criar a conta: ${error.message}` : "Não foi possível criar a conta. Verifique os dados e tente novamente." }; // motivo real só em desenvolvimento
  }
  const uid = data.user.id;
  try {
    if (civil) {
      await prisma.civilAccount.create({ data: { id: uid, name: d.name, email: d.email, phone: d.phone } });
    } else {
      await prisma.$transaction(async (tx) => {
        const officeId = invite ? invite.officeId : (await tx.office.create({ data: { name: d.officeName! } })).id;
        await tx.user.create({ data: { id: uid, officeId, name: d.name, email: d.email, phone: d.phone, oab: formatarOab(parseOab(d.oab)), role: invite ? invite.role : "ADMIN" } });
        const teste = invite ? null : configTrial();
      if (teste) { const plano = await tx.plan.findUnique({ where: { code: teste.code } }); if (plano) await tx.subscription.create({ data: { officeId, planId: plano.id, status: "TRIAL", currentPeriodEnd: new Date(Date.now() + teste.dias * 864e5) } }); }
      if (invite) await tx.invite.update({ where: { id: invite.id }, data: { acceptedAt: new Date() } });
        await tx.activityLog.create({ data: { officeId, userId: uid, action: invite ? "user.join" : "office.create" } });
      });
    }
  } catch (e) {
    if ((e as { code?: string })?.code === "P2002") return { ok: "Cadastro criado. Confirme seu e-mail para entrar." }; // e-mail já cadastrado: mesma resposta (não revela a conta)
    return { erro: "Não foi possível concluir o cadastro. Verifique os dados ou tente entrar." };
  }
  if (data.session) redirect(civil ? "/minha-area" : "/advogado/dashboard");
  return { ok: "Cadastro criado. Confirme seu e-mail para entrar." };
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const p = z.object({ email: z.string().email(), password: z.string().min(1) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: "Informe e-mail e senha." };
  const ip = ipDoCliente();
  if (!limitar(`login:${ip}:${p.data.email.toLowerCase()}`, 5, 15 * 60e3) || !limitar(`login-ip:${ip}`, 30, 15 * 60e3)) return { erro: "Muitas tentativas. Aguarde 15 minutos e tente novamente." };
  const sb = supabaseServer();
  const { data, error } = await sb.auth.signInWithPassword(p.data);
  if (semConexao(error)) return { erro: MSG_CONEXAO };
  if (error || !data.user) return { erro: "E-mail ou senha incorretos, ou e-mail ainda não confirmado." };
  // O tipo de conta vem do BANCO, nunca de metadados editáveis pelo usuário.
  let destino: string | null = null;
  try {
    if (await prisma.user.findFirst({ where: { id: data.user.id, active: true } })) destino = "/advogado/dashboard";
    else if (await prisma.civilAccount.findUnique({ where: { id: data.user.id } })) destino = "/minha-area";
    else if (await prisma.platformAdmin.findUnique({ where: { id: data.user.id } })) destino = "/admin";
  } catch { return { erro: "Não foi possível acessar o banco de dados agora. Tente novamente em instantes." }; }
  if (destino) redirect(destino); // fora do try: redirect() funciona lançando uma exceção interna
  await sb.auth.signOut();
  return { erro: "Conta sem perfil. Conclua o cadastro ou contate o suporte." };
}
export async function logout() { await supabaseServer().auth.signOut(); redirect("/login"); }

export async function forgotPassword(_: FormState, fd: FormData): Promise<FormState> {
  const p = z.string().email().safeParse(fd.get("email"));
  if (!limitar(`forgot:${ipDoCliente()}`, 3, 3600e3)) return { erro: "Muitas solicitações. Tente novamente mais tarde." };
  if (p.success) await supabaseServer().auth.resetPasswordForEmail(p.data, { redirectTo: `${site()}/auth/callback?next=/redefinir-senha` });
  return { ok: "Se o e-mail estiver cadastrado, enviaremos as instruções." }; // resposta idêntica: não revela contas
}
export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  const p = z.string().min(8, "A senha deve ter ao menos 8 caracteres.").safeParse(fd.get("password"));
  if (!p.success) return { erro: p.error.issues[0].message };
  const { error } = await supabaseServer().auth.updateUser({ password: p.data });
  if (error) return { erro: "Não foi possível redefinir. Solicite um novo link." };
  redirect("/advogado/dashboard");
}
