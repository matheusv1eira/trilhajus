import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
type Ev = { id: string; title: string; kind: string; startsAt: string };
const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const COR: Record<string, string> = { AUDIENCIA: "bg-red-100 text-red-800", PERICIA: "bg-amber-100 text-amber-800", REUNIAO: "bg-blue-100 text-azul", COMPROMISSO: "bg-slate-100 text-slate-700" };
/** Visão mensal (horário de Brasília). Navegação por ?mes=AAAA-MM. */
export function CalendarioMes({ ano, mes, eventos }: { ano: number; mes: number; eventos: Ev[] }) {
  const local = (iso: string) => new Date(+new Date(iso) - 3 * 3600e3); // UTC-3
  const porDia = new Map<number, Ev[]>(); for (const e of eventos) { const d = local(e.startsAt).getUTCDate(); porDia.set(d, [...(porDia.get(d) ?? []), e]); }
  const dias = new Date(Date.UTC(ano, mes, 0)).getUTCDate(), inicio = new Date(Date.UTC(ano, mes - 1, 1)).getUTCDay();
  const ant = mes === 1 ? `${ano - 1}-12` : `${ano}-${String(mes - 1).padStart(2, "0")}`, prox = mes === 12 ? `${ano + 1}-01` : `${ano}-${String(mes + 1).padStart(2, "0")}`;
  const hoje = local(new Date().toISOString()), ehHoje = (d: number) => hoje.getUTCFullYear() === ano && hoje.getUTCMonth() === mes - 1 && hoje.getUTCDate() === d;
  const cel = [...Array(inicio).fill(0), ...Array.from({ length: dias }, (_, i) => i + 1)];
  return (
    <div className="card mb-4 space-y-3">
      <div className="flex items-center justify-between"><Link href={`?mes=${ant}`} aria-label="Mês anterior" className="rounded p-1 hover:bg-cinza"><ChevronLeft /></Link><h2 className="font-semibold">{MESES[mes - 1]} de {ano}</h2><Link href={`?mes=${prox}`} aria-label="Próximo mês" className="rounded p-1 hover:bg-cinza"><ChevronRight /></Link></div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500">{["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => <div key={d}>{d}</div>)}</div>
      <div className="grid grid-cols-7 gap-1">{cel.map((d, i) => (
        <div key={i} className={`min-h-[72px] rounded-lg border p-1 text-xs ${d ? "border-slate-200" : "border-transparent"} ${d && ehHoje(d) ? "bg-dourado/10 ring-1 ring-dourado" : ""}`}>
          {d ? <><div className="font-medium">{d}</div>{(porDia.get(d) ?? []).slice(0, 3).map((e) => <div key={e.id} title={e.title} className={`mt-0.5 truncate rounded px-1 ${COR[e.kind] ?? COR.COMPROMISSO}`}>{local(e.startsAt).toISOString().slice(11, 16)} {e.title}</div>)}{(porDia.get(d)?.length ?? 0) > 3 && <div className="text-slate-500">+{(porDia.get(d)?.length ?? 0) - 3}</div>}</> : null}</div>))}</div>
    </div>
  );
}
