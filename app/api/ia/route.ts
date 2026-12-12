import { NextResponse } from "next/server";
import { z } from "zod";
import { forOffice, prisma } from "@/lib/db";
import { gerar } from "@/lib/ia";
import { PROMPT } from "@/lib/ia/prompts";
import { planoDoEscritorio } from "@/lib/plano";
import { temRecurso } from "@/lib/plano-regras";
import { limitar } from "@/lib/rate-limit";
import { supabaseServer } from "@/lib/supabase/server";
export const maxDuration = 60;
const body = z.object({ messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) })).min(1).max(40), conversationId: z.string().uuid().optional() });
type Quem = { tipo: "adv"; officeId: string } | { tipo: "civil" };
/** O tipo de conta vem SEMPRE do banco. */
async function quem(userId: string): Promise<Quem | null> {
  const adv = await prisma.user.findFirst({ where: { id: userId, active: true }, select: { officeId: true } });
  if (adv) return { tipo: "adv", officeId: adv.officeId };
  return (await prisma.civilAccount.findUnique({ where: { id: userId }, select: { id: true } })) ? { tipo: "civil" } : null;
}
const semPlano = async (q: Quem) => q.tipo === "adv" && !temRecurso(await planoDoEscritorio(q.officeId), "ia.assistente");
const NEGADO = () => NextResponse.json({ erro: "O plano do seu escritório não inclui o Assistente Jurídico.", plano: true }, { status: 403 });
/** Histórico amarrado ao dono: advogado → escritório (forOffice) + usuário; pessoa civil → a própria conta. Falha ao salvar não perde a resposta. */
async function salvar(q: Quem, userId: string, conversaId: string | undefined, pergunta: string, resposta: string): Promise<string | undefined> {
  try {
    if (q.tipo === "adv") {
      const db = forOffice(q.officeId);
      let cid = conversaId && (await db.aiConversation.findFirst({ where: { id: conversaId, userId }, select: { id: true } }))?.id;
      if (!cid) cid = (await db.aiConversation.create({ data: { officeId: q.officeId, userId, title: pergunta.slice(0, 60) } })).id;
      await db.aiMessage.createMany({ data: [{ officeId: q.officeId, conversationId: cid, role: "user", content: pergunta }, { officeId: q.officeId, conversationId: cid, role: "assistant", content: resposta }] });
      return cid;
    }
    let cid = conversaId && (await prisma.civilAiConversation.findFirst({ where: { id: conversaId, accountId: userId }, select: { id: true } }))?.id;
    if (!cid) cid = (await prisma.civilAiConversation.create({ data: { accountId: userId, title: pergunta.slice(0, 60) } })).id;
    await prisma.civilAiMessage.createMany({ data: [{ accountId: userId, conversationId: cid, role: "user", content: pergunta }, { accountId: userId, conversationId: cid, role: "assistant", content: resposta }] });
    return cid;
  } catch { return undefined; }
}
async function conversa(q: Quem, userId: string, id?: string): Promise<{ conversaId: string | null; mensagens: { role: string; content: string }[] }> {
  const inc = { messages: { orderBy: { createdAt: "asc" as const }, take: 100 } };
  const c: any = q.tipo === "adv"
    ? await forOffice(q.officeId).aiConversation.findFirst({ where: id ? { id, userId } : { userId }, orderBy: { createdAt: "desc" }, include: inc })
    : await prisma.civilAiConversation.findFirst({ where: id ? { id, accountId: userId } : { accountId: userId }, orderBy: { createdAt: "desc" }, include: inc });
  return { conversaId: c?.id ?? null, mensagens: (c?.messages ?? []).map((m: { role: string; content: string }) => ({ role: m.role, content: m.content })) };
}
export async function POST(req: Request) {
  const origem = req.headers.get("origin"); // CORS: só a própria aplicação pode chamar
  if (origem && new URL(origem).host !== req.headers.get("host")) return NextResponse.json({ erro: "Origem não permitida." }, { status: 403 });
  const { data: { user } } = await supabaseServer().auth.getUser();
  if (!user) return NextResponse.json({ erro: "Sessão expirada. Entre novamente." }, { status: 401 });
  if (!limitar(`ia:${user.id}`, 12, 60_000)) return NextResponse.json({ erro: "Muitas mensagens seguidas. Aguarde um minuto." }, { status: 429 });
  if (Number(req.headers.get("content-length") ?? 0) > 100_000) return NextResponse.json({ erro: "Mensagem grande demais." }, { status: 413 });
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ erro: "Mensagem inválida." }, { status: 400 });
  const q = await quem(user.id);
  if (!q) return NextResponse.json({ erro: "Conta sem perfil." }, { status: 403 });
  if (await semPlano(q)) return NEGADO();
  const msgs = p.data.messages;
  const r = await gerar(q.tipo === "adv" ? PROMPT.advogado : PROMPT.civil, msgs.slice(-12).map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.content }] })), { timeoutMs: 20000 });
  if (!r.texto) return NextResponse.json({ erro: r.erro }, { status: r.status ?? 502 });
  return NextResponse.json({ texto: r.texto, modelo: r.modelo, conversaId: await salvar(q, user.id, p.data.conversationId, msgs[msgs.length - 1].content, r.texto) });
}
/** GET → última conversa · ?lista=1 → conversas anteriores · ?id=UUID → uma conversa. */
export async function GET(req: Request) {
  const { data: { user } } = await supabaseServer().auth.getUser();
  if (!user) return NextResponse.json({ erro: "Sessão expirada." }, { status: 401 });
  const q = await quem(user.id);
  if (!q) return NextResponse.json({ conversaId: null, mensagens: [] });
  if (await semPlano(q)) return NEGADO();
  const sp = new URL(req.url).searchParams;
  if (sp.get("lista")) {
    const sel = { id: true, title: true, createdAt: true };
    const lista = q.tipo === "adv" ? await forOffice(q.officeId).aiConversation.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 20, select: sel }) : await prisma.civilAiConversation.findMany({ where: { accountId: user.id }, orderBy: { createdAt: "desc" }, take: 20, select: sel });
    return NextResponse.json({ conversas: lista });
  }
  const id = z.string().uuid().safeParse(sp.get("id") ?? undefined);
  return NextResponse.json(await conversa(q, user.id, id.success ? id.data : undefined));
}
