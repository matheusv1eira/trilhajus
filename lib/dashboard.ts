import type { Ctx } from "./auth";
import { semanas, ultimoEvento } from "./dashboard-calc";
import { forOffice, prisma } from "./db";
import { parseOab } from "./oab";
import { can } from "./permissions";
import { temRecurso, type PlanoAtual } from "./plano-regras";
import { hojeBR } from "./prazos";
const contar = <T,>(a: T[], f: (x: T) => string) => { const m = new Map<string, number>(); for (const x of a) m.set(f(x), (m.get(f(x)) ?? 0) + 1); return [...m.entries()].sort((x, y) => y[1] - x[1]); };
const q = <T,>(ok: boolean, fn: () => Promise<T>, vazio: T): Promise<T> => (ok ? fn() : Promise.resolve(vazio));
/** Tudo que o dashboard mostra, calculado com dados REAIS e só dos módulos que o plano e o cargo liberam. */
export async function carregarDashboard(ctx: Ctx, plano: PlanoAtual) {
  const db = forOffice(ctx.officeId) as any;
  const hoje = hojeBR(), inicioHoje = new Date(+hoje + 3 * 3600e3), fimHoje = new Date(+inicioHoje + 864e5), em7 = new Date(+hoje + 7 * 864e5), em30 = new Date(+hoje + 30 * 864e5);
  const mes = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth(), 1)), seis = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() - 5, 1));
  const lib = (r: string, perm: string) => temRecurso(plano, r) && can(ctx, perm);
  const L = { prazos: lib("prazos", "deadlines:read"), tarefas: lib("tarefas", "tasks:read"), agenda: lib("agenda", "agenda:read"), pubs: lib("publicacoes", "cases:read"), clientes: lib("clientes", "clients:read"), fin: lib("financeiro", "fin:read"), proc: lib("processos", "cases:read") };
  const soma = (where: object): Promise<number> => db.financialEntry.aggregate({ _sum: { amount: true }, where }).then((r: any) => Number(r._sum.amount ?? 0));
  const [prazos, tarefasN, tarefasAtr, tarefasHoje, tarefasLista, agendaHoje, audiencias, pubsNovas, pubsRecentes, pf, pj, fin, lanc, acomp, perfil, feriados, equipe] = await Promise.all([
    q<any[]>(L.prazos, () => db.deadline.findMany({ where: { doneAt: null, dueDate: { lte: em30 } }, orderBy: { dueDate: "asc" }, take: 300, select: { id: true, type: true, cnj: true, dueDate: true } }), []),
    q<number>(L.tarefas, () => db.task.count({ where: { doneAt: null } }), 0),
    q<number>(L.tarefas, () => db.task.count({ where: { doneAt: null, dueDate: { lt: hoje } } }), 0),
    q<number>(L.tarefas, () => db.task.count({ where: { doneAt: null, dueDate: hoje } }), 0),
    q<any[]>(L.tarefas, () => db.task.findMany({ where: { doneAt: null }, orderBy: [{ dueDate: { sort: "asc", nulls: "last" } }], take: 5, select: { id: true, title: true, priority: true, dueDate: true } }), []),
    q<any[]>(L.agenda, () => db.appointment.findMany({ where: { startsAt: { gte: inicioHoje, lt: fimHoje } }, orderBy: { startsAt: "asc" }, take: 8, select: { id: true, title: true, kind: true, startsAt: true } }), []),
    q<number>(L.agenda, () => db.appointment.count({ where: { kind: "AUDIENCIA", startsAt: { gte: new Date(), lte: em30 } } }), 0),
    q<number>(L.pubs, () => db.publication.count({ where: { status: "NOVA" } }), 0),
    q<any[]>(L.pubs, () => db.publication.findMany({ orderBy: { publishedAt: "desc" }, take: 6, select: { id: true, cnj: true, source: true, publishedAt: true, status: true } }), []),
    q<number>(L.clientes, () => db.client.count({ where: { type: "PF" } }), 0),
    q<number>(L.clientes, () => db.client.count({ where: { type: "PJ" } }), 0),
    q<{ receber: number; pagar: number; vencido: number; recebidoMes: number }>(L.fin, async () => { const [receber, pagar, vencido, recebidoMes] = await Promise.all([soma({ type: "RECEITA", status: "ABERTO" }), soma({ type: "DESPESA", status: "ABERTO" }), soma({ type: "RECEITA", status: "ABERTO", dueDate: { lt: hoje } }), soma({ type: "RECEITA", status: "PAGO", paidAt: { gte: mes } })]); return { receber, pagar, vencido, recebidoMes }; }, { receber: 0, pagar: 0, vencido: 0, recebidoMes: 0 }),
    q<any[]>(L.fin, () => db.financialEntry.findMany({ where: { dueDate: { gte: seis }, status: { not: "CANCELADO" } }, select: { type: true, amount: true, dueDate: true }, take: 3000 }), []),
    q<any[]>(L.proc, () => prisma.trackedProcess.findMany({ where: { ownerId: ctx.id }, select: { id: true, cnj: true, tribunal: true, origem: true, snapshot: true }, take: 500 }), []),
    prisma.user.findUnique({ where: { id: ctx.id }, select: { oab: true, oabSyncedAt: true } }),
    q<number>(L.prazos, () => db.holiday.count(), 0),
    prisma.user.count({ where: { officeId: ctx.officeId, active: true } }),
  ]);
  const dd = (p: any) => +p.dueDate;
  const prazosInfo = { vencidos: prazos.filter((p) => dd(p) < +hoje).length, hoje: prazos.filter((p) => dd(p) === +hoje).length, em7: prazos.filter((p) => dd(p) > +hoje && dd(p) <= +em7).length, em30: prazos.filter((p) => dd(p) >= +hoje).length, semanas: semanas(prazos.map((p) => p.dueDate as Date), hoje),
    urgentes: prazos.filter((p) => dd(p) <= +hoje).slice(0, 6).map((p) => ({ id: p.id as string, tipo: p.type as string, cnj: p.cnj as string | null, atraso: Math.round((+hoje - dd(p)) / 864e5) })) };
  const meses: { rotulo: string; receita: number; despesa: number }[] = [];
  for (let i = 0; i < 6; i++) { const d = new Date(Date.UTC(seis.getUTCFullYear(), seis.getUTCMonth() + i, 1)), k = d.toISOString().slice(0, 7); const doMes = lanc.filter((l) => (l.dueDate as Date).toISOString().slice(0, 7) === k); const s = (t: string) => doMes.filter((l) => l.type === t).reduce((a: number, l) => a + Number(l.amount), 0); meses.push({ rotulo: `${k.slice(5)}/${k.slice(2, 4)}`, receita: s("RECEITA"), despesa: s("DESPESA") }); }
  const eventos = acomp.map((p) => ({ id: p.id as string, cnj: p.cnj as string, tribunal: p.tribunal as string, origem: p.origem as string, ev: ultimoEvento(p.snapshot as any) }));
  const limite = (dias: number) => +hoje - dias * 864e5;
  const proc = { total: acomp.length, pelaOab: eventos.filter((e) => e.origem === "OAB").length, comMov7: eventos.filter((e) => e.ev && +new Date(e.ev.data) >= limite(7)).length, parados30: eventos.filter((e) => !e.ev || +new Date(e.ev.data) < limite(30)).length, porTribunal: contar(eventos, (e) => e.tribunal).slice(0, 6) as [string, number][],
    feed: eventos.filter((e) => e.ev).sort((a, b) => +new Date(b.ev!.data) - +new Date(a.ev!.data)).slice(0, 8).map((e) => ({ data: e.ev!.data, titulo: e.ev!.descricao, cnj: e.cnj, tribunal: e.tribunal })) };
  const passos = [
    { chave: "oab", titulo: "Informar sua OAB com a UF no Perfil", feito: !!parseOab(perfil?.oab), href: "/advogado/dashboard/perfil", ativo: true },
    { chave: "sync", titulo: "Reconhecer seus processos pela OAB", feito: !!perfil?.oabSyncedAt || proc.total > 0, href: "/advogado/dashboard/processos", ativo: L.proc && L.pubs },
    { chave: "cliente", titulo: "Cadastrar o primeiro cliente", feito: pf + pj > 0, href: "/advogado/dashboard/clientes", ativo: L.clientes },
    { chave: "feriados", titulo: "Cadastrar feriados e suspensões do escritório", feito: feriados > 0, href: "/advogado/dashboard/prazos", ativo: L.prazos },
    { chave: "equipe", titulo: "Convidar a equipe", feito: equipe > 1, href: "/advogado/dashboard/equipe", ativo: temRecurso(plano, "equipe") && can(ctx, "team:manage") },
  ].filter((p) => p.ativo);
  return { L, prazos: prazosInfo, tarefas: { pendentes: tarefasN, atrasadas: tarefasAtr, hoje: tarefasHoje, lista: tarefasLista.map((t) => ({ id: t.id as string, titulo: t.title as string, prioridade: t.priority as string, limite: t.dueDate as Date | null })) }, agenda: { hoje: agendaHoje.map((a) => ({ id: a.id as string, titulo: a.title as string, tipo: a.kind as string, inicio: a.startsAt as Date })), audiencias },
    pubs: { novas: pubsNovas, recentes: pubsRecentes.map((p) => ({ id: p.id as string, cnj: p.cnj as string | null, fonte: p.source as string | null, data: p.publishedAt as Date, status: p.status as string })) }, clientes: { pf, pj }, fin, meses, proc, passos, equipe, oabOk: !!parseOab(perfil?.oab) };
}
