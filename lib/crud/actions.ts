"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRecurso } from "@/lib/auth";
import { forOffice, prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { planoDoEscritorio } from "@/lib/plano";
import { temRecurso } from "@/lib/plano-regras";
import { converter } from "./engine";
import { MODULOS, temModulo } from "./modulos";
// Toda ação: módulo vindo do REGISTRO do servidor, permissão + plano checados, e acesso a dados só via forOffice (officeId automático).
async function ctxDe(chave: string, perm: "permEscrever" | "permExcluir") {
  if (!temModulo(chave)) throw new Error("Módulo inválido.");
  const m = MODULOS[chave];
  const ctx = await requireRecurso(m.recurso, m.permLer);
  const exigida = perm === "permExcluir" ? m.permExcluir ?? m.permEscrever : m.permEscrever;
  if (!can(ctx, exigida)) throw new Error("Sem permissão para esta ação.");
  return { m, ctx, db: forOffice(ctx.officeId) as any };
}
const uuid = z.string().uuid();
export async function salvarRegistro(chave: string, fd: FormData): Promise<{ erro?: string }> {
  const { m, ctx, db } = await ctxDe(chave, "permEscrever");
  const r = converter(m, fd);
  if (!r.dados) return { erro: r.erro };
  for (const c of m.campos) {
    const v = r.dados[c.nome];
    if (c.tipo === "relacao" && v && !(await db[c.relacao!].findFirst({ where: { id: v }, select: { id: true } }))) return { erro: `${c.rotulo} inválido.` };
  }
  const idRaw = String(fd.get("id") ?? ""); const editando = idRaw !== "";
  if (editando) {
    if (!uuid.safeParse(idRaw).success) return { erro: "Registro inválido." };
    const n = await db[m.model].updateMany({ where: { id: idRaw }, data: r.dados });
    if (!n.count) return { erro: "Registro não encontrado." };
  } else await db[m.model].create({ data: { ...r.dados, officeId: ctx.officeId } });
  await prisma.activityLog.create({ data: { officeId: ctx.officeId, userId: ctx.id, action: `${chave}.${editando ? "update" : "create"}`, entity: m.model } });
  revalidatePath(`/advogado/dashboard/${chave}`); revalidatePath("/advogado/dashboard");
  return {};
}
export async function excluirRegistro(chave: string, id: string): Promise<{ erro?: string }> {
  const { m, ctx, db } = await ctxDe(chave, "permExcluir");
  if (!uuid.safeParse(id).success) return { erro: "Registro inválido." };
  await db[m.model].deleteMany({ where: { id } });
  await prisma.activityLog.create({ data: { officeId: ctx.officeId, userId: ctx.id, action: `${chave}.delete`, entity: m.model } });
  revalidatePath(`/advogado/dashboard/${chave}`); revalidatePath("/advogado/dashboard");
  return {};
}
export async function acaoRegistro(chave: string, indice: number, id: string): Promise<{ erro?: string }> {
  const { m, ctx, db } = await ctxDe(chave, "permEscrever");
  const acao = m.acoes?.[indice];
  if (!acao || !uuid.safeParse(id).success) return { erro: "Ação inválida." };
  if (acao.criar) { // cria uma TAREFA a partir do registro (ex.: publicação), exigindo permissão e plano da tarefa
    if (!can(ctx, "tasks:write") || !temRecurso(await planoDoEscritorio(ctx.officeId), "tarefas")) return { erro: "Seu cargo ou plano não permite criar tarefas." };
    const linha = await db[m.model].findFirst({ where: { id } });
    if (!linha) return { erro: "Registro não encontrado." };
    const preencher = (t: string) => t.replace(/\{(\w+)\}/g, (_, k) => String(linha[k] ?? "")).replace(/\s+/g, " ").trim();
    const prioridade = preencher(acao.criar.dados.priority);
    await db.task.create({ data: { officeId: ctx.officeId, title: preencher(acao.criar.dados.title).slice(0, 200), priority: ["BAIXA", "MEDIA", "ALTA", "URGENTE"].includes(prioridade) ? prioridade : "MEDIA" } });
    revalidatePath("/advogado/dashboard/tarefas");
  }
  if (acao.set) await db[m.model].updateMany({ where: { id }, data: Object.fromEntries(Object.entries(acao.set).map(([k, v]) => [k, v === "AGORA" ? new Date() : v])) });
  revalidatePath(`/advogado/dashboard/${chave}`); revalidatePath("/advogado/dashboard");
  return {};
}
