"use server";
import { createHash, randomBytes } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { enviarEmail, escHtml } from "@/lib/email";
const schema = z.object({ email: z.string().email(), role: z.enum(["ADVOGADO", "SOCIO", "ASSISTENTE", "SECRETARIA", "FINANCEIRO", "ESTAGIARIO"]) });
/** Gera link de convite (7 dias). O envio por e-mail depende de provedor SMTP (pendente). */
export async function createInvite(input: unknown) {
  const ctx = await requirePermission("team:manage");
  const d = schema.parse(input);
  const token = randomBytes(32).toString("hex");
  await prisma.invite.create({ data: { officeId: ctx.officeId, email: d.email.toLowerCase(), role: d.role, tokenHash: createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 7 * 864e5) } });
  await prisma.activityLog.create({ data: { officeId: ctx.officeId, userId: ctx.id, action: "invite.create", entity: "Invite" } });
  const link = `${process.env.NEXT_PUBLIC_SITE_URL}/cadastro?convite=${token}`;
  const office = await prisma.office.findUnique({ where: { id: ctx.officeId }, select: { name: true } });
  const enviado = await enviarEmail(d.email, "Convite para o TrilhaJus", `<p>Você foi convidado(a) para o escritório <b>${escHtml(office?.name ?? "")}</b> no TrilhaJus.</p><p><a href="${escHtml(link)}">Aceitar convite</a> (válido por 7 dias, somente para este e-mail).</p>`);
  return { link, enviado };
}
