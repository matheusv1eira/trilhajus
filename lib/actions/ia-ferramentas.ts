"use server";
import { z } from "zod";
import { requireRecurso } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gerar } from "@/lib/ia";
import { PROMPT } from "@/lib/ia/prompts";
import { limitar } from "@/lib/rate-limit";
export type SaidaIA = { erro?: string; texto?: string };
async function executar(userId: string, sistema: string, pedido: string): Promise<SaidaIA> {
  if (!limitar(`ia-tool:${userId}`, 6, 60_000)) return { erro: "Muitas solicitações seguidas. Aguarde um minuto." };
  const r = await gerar(sistema, [{ role: "user", parts: [{ text: pedido }] }], { maxTokens: 6000, timeoutMs: 40000 });
  return r.texto ? { texto: r.texto } : { erro: r.erro };
}
export async function pesquisarJuridico(_: SaidaIA, fd: FormData): Promise<SaidaIA> {
  const ctx = await requireRecurso("ia.pesquisa", "ai:use");
  const p = z.object({ area: z.string().max(40), tema: z.string().trim().min(10).max(3000) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: "Descreva o tema com pelo menos 10 caracteres." };
  return executar(ctx.id, PROMPT.pesquisa, `Área: ${p.data.area}\nTema/pergunta: ${p.data.tema}`);
}
export async function redigirPeticao(_: SaidaIA, fd: FormData): Promise<SaidaIA> {
  const ctx = await requireRecurso("ia.peticoes", "ai:use");
  const p = z.object({ tipo: z.string().min(3).max(80), partes: z.string().trim().min(3).max(2000), fatos: z.string().trim().min(20).max(8000), pedidos: z.string().trim().min(5).max(3000), fundamentos: z.string().trim().max(3000).optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: "Preencha partes, fatos (mín. 20 caracteres) e pedidos." };
  const d = p.data;
  return executar(ctx.id, PROMPT.peticao, `Peça: ${d.tipo}\n\nPARTES:\n${d.partes}\n\nFATOS (informados pelo advogado):\n${d.fatos}\n\nPEDIDOS:\n${d.pedidos}\n\nFUNDAMENTOS PRETENDIDOS:\n${d.fundamentos || "(não informados)"}`);
}
export async function analisarProcesso(_: SaidaIA, fd: FormData): Promise<SaidaIA> {
  const ctx = await requireRecurso("ia.analise", "ai:use");
  const p = z.object({ processoId: z.string().uuid().optional().or(z.literal("")), texto: z.string().trim().max(20000).optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { erro: "Dados inválidos." };
  let material = p.data.texto ?? "";
  if (p.data.processoId) {
    const t = await prisma.trackedProcess.findFirst({ where: { id: p.data.processoId, ownerId: ctx.id } }); // só processos do próprio usuário
    const ins = (t?.snapshot as { instancias?: { grau: string; classe: string; orgao: string; assuntos: string[]; movimentos: { nome: string; data: string }[] }[] } | null)?.instancias ?? [];
    if (!t) return { erro: "Processo não encontrado." };
    material += `\n\nDADOS DO PROCESSO ${t.cnj} (DataJud):\n` + ins.map((i) => `Grau ${i.grau} | Classe: ${i.classe} | Órgão: ${i.orgao} | Assuntos: ${i.assuntos.join("; ")}\nMovimentações:\n${i.movimentos.map((m) => `- ${m.data?.slice(0, 10)} ${m.nome}`).join("\n")}`).join("\n\n");
  }
  if (material.trim().length < 30) return { erro: "Cole um texto (mín. 30 caracteres) ou escolha um processo acompanhado." };
  return executar(ctx.id, PROMPT.analise, material);
}
