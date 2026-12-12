"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRecurso } from "@/lib/auth";
import { formatarCnj, tribunalDe } from "@/lib/cnj";
import { forOffice, prisma } from "@/lib/db";
import { buscarPorOab, DjenErro, prioridadeSugerida, type Comunicacao } from "@/lib/djen";
import { parseOab } from "@/lib/oab";
import { hojeBR } from "@/lib/prazos";
import { limitar } from "@/lib/rate-limit";
export type ResumoOab = { comunicacoes: number; publicacoesNovas: number; processosNovos: number; processosTotais: number; inicio: string; fim: string; truncado: boolean };
const conteudo = (c: Comunicacao) => `${c.orgao ? c.orgao + "\n" : ""}${c.classe ? "Classe: " + c.classe + "\n" : ""}${c.texto}${c.link ? "\n\nLink oficial: " + c.link : ""}`.slice(0, 8000);
/** Reconhece os processos do advogado pela OAB do PERFIL, usando as publicações/intimações do DJEN (CNJ). Dados públicos. */
export async function sincronizarPorOab(dias: number): Promise<{ erro?: string; resumo?: ResumoOab }> {
  const ctx = await requireRecurso("publicacoes", "cases:write");
  const d = z.coerce.number().int().min(7).max(365).safeParse(dias);
  if (!d.success) return { erro: "Período inválido." };
  const u = await prisma.user.findUnique({ where: { id: ctx.id }, select: { oab: true } });
  const oab = parseOab(u?.oab);
  if (!oab) return { erro: "Informe sua OAB com a UF no Perfil (ex.: PE 858474)." };
  if (!limitar(`oab:${ctx.id}`, 3, 10 * 60_000)) return { erro: "Aguarde alguns minutos antes de sincronizar de novo." };
  const fimD = hojeBR(), iniD = new Date(+fimD - d.data * 864e5), iso = (x: Date) => x.toISOString().slice(0, 10);
  let busca: Awaited<ReturnType<typeof buscarPorOab>>;
  try { busca = await buscarPorOab({ numeroOab: oab.numero, ufOab: oab.uf, inicio: iso(iniD), fim: iso(fimD) }); }
  catch (e) {
    if (e instanceof DjenErro) return { erro: e.codigo === "limite" ? "O CNJ limitou as consultas. Tente de novo em alguns minutos." : e.codigo === "bloqueado" ? "O CNJ recusou o acesso. O serviço pode bloquear acessos de fora do Brasil: em produção, hospede o app no Brasil." : "O serviço do CNJ está indisponível no momento. Tente mais tarde." };
    return { erro: "Não foi possível sincronizar agora." };
  }
  const itens = busca.itens, db = forOffice(ctx.officeId);
  const ids = itens.map((i) => i.externalId);
  const existentes = new Set((ids.length ? await db.publication.findMany({ where: { externalId: { in: ids } }, select: { externalId: true } }) : []).map((p) => p.externalId));
  const novas = itens.filter((i, k) => !existentes.has(i.externalId) && ids.indexOf(i.externalId) === k);
  if (novas.length) await db.publication.createMany({ skipDuplicates: true, data: novas.map((i) => ({ officeId: ctx.officeId, externalId: i.externalId, cnj: i.cnj ? formatarCnj(i.cnj) : null, source: `${i.tribunal} · ${i.tipo}`.slice(0, 300), publishedAt: new Date(i.data + "T00:00:00Z"), content: conteudo(i), priority: prioridadeSugerida(i) })) });
  const cnjs = [...new Set(itens.map((i) => i.cnj).filter((c): c is string => !!c))];
  const ja = new Set((cnjs.length ? await prisma.trackedProcess.findMany({ where: { ownerId: ctx.id, cnj: { in: cnjs } }, select: { cnj: true } }) : []).map((p) => p.cnj));
  const criar = cnjs.filter((c) => !ja.has(c)).map((c) => {
    const ultima = itens.filter((i) => i.cnj === c).sort((a, b) => b.data.localeCompare(a.data))[0]; const t = tribunalDe(c);
    return { ownerId: ctx.id, officeId: ctx.officeId, cnj: c, tribunal: t?.nome ?? ultima.tribunal, origem: "OAB", snapshot: { numero: formatarCnj(c), tribunalNome: t?.nome ?? ultima.tribunal, ramo: t?.ramo ?? "", instancias: [], origem: "OAB", ultimaComunicacao: { data: ultima.data, tipo: ultima.tipo, orgao: ultima.orgao } } };
  });
  if (criar.length) await prisma.trackedProcess.createMany({ data: criar, skipDuplicates: true });
  await prisma.user.update({ where: { id: ctx.id }, data: { oabSyncedAt: new Date() } });
  await prisma.activityLog.create({ data: { officeId: ctx.officeId, userId: ctx.id, action: "oab.sincronizar", entity: "TrackedProcess" } });
  revalidatePath("/advogado/dashboard", "layout");
  return { resumo: { comunicacoes: itens.length, publicacoesNovas: novas.length, processosNovos: criar.length, processosTotais: await prisma.trackedProcess.count({ where: { ownerId: ctx.id } }), inicio: iso(iniD), fim: iso(fimD), truncado: busca.truncado } };
}
