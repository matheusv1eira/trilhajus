"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/app/(auth)/actions";
import { registrarAdmin } from "@/lib/admin-audit";
import { prisma } from "@/lib/db";
import { ipDoCliente, limitar } from "@/lib/rate-limit";
import { supabaseServer } from "@/lib/supabase/server";
/** Login EXCLUSIVO do admin da plataforma. A mensagem de erro é sempre a mesma (não revela se a conta existe nem se é admin). */
export async function loginAdmin(_: FormState, fd: FormData): Promise<FormState> {
  const p = z.object({ email: z.string().email().max(200), password: z.string().min(1).max(200) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: "Informe e-mail e senha." };
  const ip = ipDoCliente();
  if (!limitar(`admin-login:${ip}:${p.data.email.toLowerCase()}`, 4, 15 * 60e3) || !limitar(`admin-login-ip:${ip}`, 12, 15 * 60e3)) return { erro: "Muitas tentativas. Aguarde 15 minutos." };
  const sb = supabaseServer();
  const { data, error } = await sb.auth.signInWithPassword(p.data);
  if (error && (error.name === "AuthRetryableFetchError" || error.status === 0)) return { erro: "Não foi possível conectar ao serviço de autenticação. Tente novamente em instantes." };
  let admin: { id: string } | null = null;
  try { admin = !error && data.user ? await prisma.platformAdmin.findUnique({ where: { id: data.user.id } }) : null; } catch { return { erro: "Não foi possível acessar o banco de dados agora. Tente novamente em instantes." }; }
  if (!admin) { if (data?.user) await sb.auth.signOut(); return { erro: "E-mail ou senha incorretos." }; }
  await registrarAdmin(admin.id, "admin.login");
  redirect("/admin");
}
export async function logoutAdmin() { await supabaseServer().auth.signOut(); redirect("/admin/login"); }
