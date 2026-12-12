import Link from "next/link";
import { AlarmClock, AlertTriangle, Bell, Bookmark, CalendarClock, CalendarDays, CheckCircle2, CheckSquare, Circle, DatabaseZap, Gavel, Lock, Newspaper, Users, Wallet } from "lucide-react";
import { ListaCard } from "@/components/dashboard/lista-card";
import { Barras } from "@/components/ui/barras";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireUser } from "@/lib/auth";
import { dataExtensa, diasRestantes, saudacao } from "@/lib/dashboard-calc";
import { carregarDashboard } from "@/lib/dashboard";
import { formatar } from "@/lib/crud/formato";
import { formatarCnj } from "@/lib/cnj";
import { RECURSOS } from "@/lib/features";
import { can } from "@/lib/permissions";
import { planoDoEscritorio } from "@/lib/plano";
import { temRecurso } from "@/lib/plano-regras";
const R = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const hora = (d: Date) => d.toLocaleTimeString("pt-BR", { timeZone: "America/Recife", hour: "2-digit", minute: "2-digit" });
const Titulo = ({ children }: { children: React.ReactNode }) => <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{children}</h2>;
// Somente dados reais do banco, DataJud e DJEN. Zero é zero; nada é inventado; módulos fora do plano não viram "0".
export default async function Dashboard({ searchParams }: { searchParams: { negado?: string } }) {
  const ctx = await requireUser(); const plano = await planoDoEscritorio(ctx.officeId); const d = await carregarDashboard(ctx, plano);
  const b = "/advogado/dashboard", { L } = d, resto = diasRestantes(plano.fim);
  const acoes = [L.prazos && can(ctx, "deadlines:write") && { t: "Novo prazo", h: `${b}/prazos` }, L.tarefas && can(ctx, "tasks:write") && { t: "Nova tarefa", h: `${b}/tarefas` }, L.agenda && can(ctx, "agenda:write") && { t: "Novo compromisso", h: `${b}/agenda` }, L.proc && { t: "Consultar processo", h: `${b}/processos` }, L.clientes && can(ctx, "clients:write") && { t: "Novo cliente", h: `${b}/clientes` }].filter(Boolean) as { t: string; h: string }[];
  const hojeTxt = [d.prazos.hoje + d.prazos.vencidos > 0 && `${d.prazos.hoje + d.prazos.vencidos} prazo(s) para tratar`, d.agenda.hoje.length > 0 && `${d.agenda.hoje.length} compromisso(s)`, d.tarefas.hoje + d.tarefas.atrasadas > 0 && `${d.tarefas.hoje + d.tarefas.atrasadas} tarefa(s) para hoje ou atrasada(s)`].filter(Boolean).join(" · ");
  const alertas = ([
    !plano.ativo && { n: 0, t: "Seu escritório não tem plano ativo: os módulos pagos estão bloqueados.", h: `${b}/planos` },
    plano.ativo && plano.status === "TRIAL" && resto !== null && resto <= 5 && { n: 2, t: `O teste grátis termina em ${resto} dia(s).`, h: `${b}/planos` },
    d.prazos.vencidos > 0 && { n: 0, t: `${d.prazos.vencidos} prazo(s) vencido(s) em aberto.`, h: `${b}/prazos` },
    d.prazos.hoje > 0 && { n: 1, t: `${d.prazos.hoje} prazo(s) vencem hoje.`, h: `${b}/prazos` },
    d.tarefas.atrasadas > 0 && { n: 1, t: `${d.tarefas.atrasadas} tarefa(s) atrasada(s).`, h: `${b}/tarefas` },
    d.fin.vencido > 0 && { n: 1, t: `${R(d.fin.vencido)} em honorários vencidos e não recebidos.`, h: `${b}/financeiro` },
    d.pubs.novas > 0 && { n: 2, t: `${d.pubs.novas} publicação(ões) nova(s) para tratar.`, h: `${b}/publicacoes` },
    d.prazos.em7 > 0 && { n: 3, t: `${d.prazos.em7} prazo(s) nos próximos 7 dias.`, h: `${b}/prazos` },
    d.agenda.audiencias > 0 && { n: 3, t: `${d.agenda.audiencias} audiência(s) nos próximos 30 dias.`, h: `${b}/agenda` },
    d.proc.parados30 > 0 && { n: 4, t: `${d.proc.parados30} processo(s) sem movimentação há mais de 30 dias.`, h: `${b}/processos` },
  ].filter(Boolean) as { n: number; t: string; h: string }[]).sort((x, y) => x.n - y.n);
  const feed = [...d.proc.feed.map((f) => ({ data: f.data, titulo: f.titulo, sub: `${formatarCnj(f.cnj)} · ${f.tribunal}`, h: `${b}/processos`, tipo: "Processo" })), ...d.pubs.recentes.map((p) => ({ data: p.data.toISOString(), titulo: p.fonte ?? "Publicação", sub: p.cnj ?? "sem processo identificado", h: `${b}/publicacoes`, tipo: "Publicação" }))].sort((x, y) => +new Date(y.data) - +new Date(x.data)).slice(0, 8);
  const bloqueados = (["processos", "prazos", "tarefas", "agenda", "publicacoes", "clientes", "financeiro"] as const).filter((r) => !temRecurso(plano, r)).map((r) => RECURSOS[r]);
  const concluidos = d.passos.filter((p) => p.feito).length;
  return (
    <div className="space-y-8">
      {searchParams.negado && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Seu cargo não tem acesso a essa área.</p>}
      <header className="rounded-2xl bg-gradient-to-r from-marinho to-[#13376a] p-6 text-white">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm capitalize text-dourado">{dataExtensa()}</p><h1 className="text-2xl font-bold">{saudacao()}, {ctx.name.split(" ")[0]}</h1><p className="mt-1 text-sm text-slate-300">{hojeTxt ? `Hoje: ${hojeTxt}.` : "Nada urgente para hoje. Bom trabalho!"}</p></div>
          <Link href={`${b}/planos`} className="rounded-full border border-dourado/60 px-3 py-1 text-xs text-dourado">{plano.ativo ? (plano.status === "TRIAL" ? `Teste grátis · ${resto} dia(s)` : `Plano ${plano.nome}`) : "Sem plano ativo"}</Link></div>
        {!!acoes.length && <div className="mt-4 flex flex-wrap gap-2">{acoes.map((a) => <Link key={a.t} href={a.h} className="rounded-full bg-white/10 px-4 py-1.5 text-sm hover:bg-white/20">{a.t}</Link>)}</div>}
      </header>
      {searchParams.negado === undefined && d.passos.length > 0 && concluidos < d.passos.length && (
        <section className="card border-dourado/60"><div className="mb-2 flex items-center justify-between"><h2 className="font-semibold">Primeiros passos</h2><span className="text-sm text-slate-500">{concluidos} de {d.passos.length}</span></div>
          <div className="mb-3 h-2 rounded bg-cinza"><div className="h-2 rounded bg-dourado" style={{ width: `${(concluidos / d.passos.length) * 100}%` }} /></div>
          <ul className="grid gap-1.5 text-sm sm:grid-cols-2">{d.passos.map((p) => <li key={p.chave}><Link href={p.href} className={`flex items-center gap-2 ${p.feito ? "text-slate-400 line-through" : "hover:text-azul"}`}>{p.feito ? <CheckCircle2 size={16} className="text-verde" /> : <Circle size={16} />}{p.titulo}</Link></li>)}</ul></section>)}
      <section className="card"><h2 className="mb-2 flex items-center gap-2 font-semibold"><Bell size={18} className="text-dourado" />Central de Inteligência TrilhaJus</h2>
        {alertas.length ? <ul className="space-y-1.5 text-sm">{alertas.map((a) => <li key={a.t} className="flex items-start gap-2"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.n === 0 ? "bg-red-500" : a.n === 1 ? "bg-amber-500" : a.n === 2 ? "bg-azul" : "bg-slate-300"}`} /><Link href={a.h} className="hover:underline">{a.t}</Link></li>)}</ul> : <p className="text-sm text-slate-500">Nenhum alerta no momento.</p>}</section>
      {(L.prazos || L.agenda || L.tarefas) && <section><Titulo>Hoje</Titulo><div className="grid gap-4 lg:grid-cols-3">
        {L.prazos && <ListaCard titulo="Prazos de hoje e atrasados" vazio="Nenhum prazo vencendo ou atrasado." href={`${b}/prazos`}>{d.prazos.urgentes.map((p) => <li key={p.id} className="flex items-start justify-between gap-2"><span>{p.tipo}{p.cnj && <span className="block text-xs text-slate-500">{p.cnj}</span>}</span><StatusBadge tom={p.atraso > 0 ? "erro" : "alerta"}>{p.atraso > 0 ? `${p.atraso} dia(s) atrasado` : "Hoje"}</StatusBadge></li>)}</ListaCard>}
        {L.agenda && <ListaCard titulo="Agenda de hoje" vazio="Nenhum compromisso hoje." href={`${b}/agenda`}>{d.agenda.hoje.map((a) => <li key={a.id} className="flex justify-between gap-2"><span>{a.titulo}</span><b>{hora(a.inicio)}</b></li>)}</ListaCard>}
        {L.tarefas && <ListaCard titulo="Tarefas em aberto" vazio="Nenhuma tarefa pendente." href={`${b}/tarefas`}>{d.tarefas.lista.map((t) => <li key={t.id} className="flex justify-between gap-2"><span>{t.titulo}</span><span className="shrink-0 text-slate-500">{formatar(t.limite, "data")}</span></li>)}</ListaCard>}
      </div></section>}
      <section><Titulo>Indicadores</Titulo><div className="space-y-4">
        {L.proc && <div className="grid grid-cols-2 gap-3 xl:grid-cols-4"><StatCard titulo="Processos acompanhados" valor={d.proc.total} icon={Bookmark} href={`${b}/processos`} /><StatCard titulo="Descobertos pela OAB" valor={d.proc.pelaOab} icon={DatabaseZap} href={`${b}/processos`} nota={d.oabOk ? undefined : "informe sua OAB no Perfil"} /><StatCard titulo="Com movimento (7 dias)" valor={d.proc.comMov7} icon={Gavel} tom="ok" /><StatCard titulo="Sem movimento (30+ dias)" valor={d.proc.parados30} icon={AlertTriangle} tom={d.proc.parados30 ? "alerta" : "normal"} /></div>}
        {L.prazos && <div className="grid grid-cols-2 gap-3 xl:grid-cols-4"><StatCard titulo="Prazos vencidos" valor={d.prazos.vencidos} icon={AlarmClock} tom={d.prazos.vencidos ? "erro" : "normal"} href={`${b}/prazos`} /><StatCard titulo="Vencem hoje" valor={d.prazos.hoje} icon={AlarmClock} tom={d.prazos.hoje ? "alerta" : "normal"} href={`${b}/prazos`} /><StatCard titulo="Próximos 7 dias" valor={d.prazos.em7} icon={CalendarClock} href={`${b}/prazos`} /><StatCard titulo="Próximos 30 dias" valor={d.prazos.em30} icon={CalendarClock} href={`${b}/prazos`} /></div>}
        {(L.tarefas || L.agenda || L.pubs || L.clientes) && <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{L.tarefas && <StatCard titulo="Tarefas pendentes" valor={d.tarefas.pendentes} icon={CheckSquare} nota={d.tarefas.atrasadas ? `${d.tarefas.atrasadas} atrasada(s)` : undefined} href={`${b}/tarefas`} />}{L.agenda && <StatCard titulo="Audiências (30 dias)" valor={d.agenda.audiencias} icon={CalendarDays} href={`${b}/agenda`} />}{L.pubs && <StatCard titulo="Publicações novas" valor={d.pubs.novas} icon={Newspaper} tom={d.pubs.novas ? "alerta" : "normal"} href={`${b}/publicacoes`} />}{L.clientes && <StatCard titulo="Clientes" valor={d.clientes.pf + d.clientes.pj} icon={Users} nota={`${d.clientes.pf} PF · ${d.clientes.pj} PJ`} href={`${b}/clientes`} />}</div>}
        {L.fin && <div className="grid grid-cols-2 gap-3 xl:grid-cols-4"><StatCard titulo="Honorários a receber" valor={R(d.fin.receber)} icon={Wallet} href={`${b}/financeiro`} /><StatCard titulo="Vencidos e não recebidos" valor={R(d.fin.vencido)} icon={AlertTriangle} tom={d.fin.vencido ? "erro" : "normal"} href={`${b}/financeiro`} /><StatCard titulo="Recebido no mês" valor={R(d.fin.recebidoMes)} icon={CheckCircle2} tom="ok" href={`${b}/financeiro`} /><StatCard titulo="A pagar" valor={R(d.fin.pagar)} icon={Wallet} href={`${b}/financeiro`} /></div>}
      </div></section>
      {(L.prazos || L.fin || L.proc) && <section><Titulo>Panorama</Titulo><div className="grid gap-4 lg:grid-cols-3">
        {L.prazos && <section className="card"><h2 className="mb-3 font-semibold">Prazos em aberto por semana</h2><Barras itens={d.prazos.semanas} cor="bg-dourado" /></section>}
        {L.fin && <section className="card"><h2 className="mb-3 font-semibold">Receitas × despesas (6 meses)</h2><ul className="space-y-2">{d.meses.map((m) => { const max = Math.max(1, ...d.meses.flatMap((x) => [x.receita, x.despesa])); return <li key={m.rotulo} className="text-xs"><div className="flex justify-between"><span>{m.rotulo}</span><span>{R(m.receita)} · {R(m.despesa)}</span></div><div className="mt-1 h-1.5 rounded bg-cinza"><div className="h-1.5 rounded bg-verde" style={{ width: `${(m.receita / max) * 100}%` }} /></div><div className="mt-0.5 h-1.5 rounded bg-cinza"><div className="h-1.5 rounded bg-dourado" style={{ width: `${(m.despesa / max) * 100}%` }} /></div></li>; })}</ul><p className="mt-2 text-xs text-slate-400">Verde: receitas · Dourado: despesas (por vencimento)</p></section>}
        {L.proc && <section className="card"><h2 className="mb-3 font-semibold">Processos por tribunal</h2><Barras itens={d.proc.porTribunal} /></section>}
      </div></section>}
      {(L.proc || L.pubs) && <section><ListaCard titulo="Últimas movimentações e publicações" vazio="Nada ainda. Sincronize pela OAB ou acompanhe um processo." href={`${b}/processos`}>{feed.map((f, i) => <li key={i} className="flex items-start justify-between gap-3"><span><b>{f.titulo}</b><span className="block text-xs text-slate-500">{f.tipo} · {f.sub}</span></span><span className="shrink-0 text-xs text-slate-500">{new Date(f.data).toLocaleDateString("pt-BR", { timeZone: "UTC" })}</span></li>)}</ListaCard></section>}
      {bloqueados.length > 0 && <section className="card flex flex-wrap items-center justify-between gap-3 bg-cinza"><p className="flex items-center gap-2 text-sm text-slate-600"><Lock size={16} />Fora do seu plano: {bloqueados.join(", ")}.</p><Link href={`${b}/planos`} className="btn">Ver planos</Link></section>}
    </div>
  );
}
