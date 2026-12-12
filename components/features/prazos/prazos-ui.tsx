"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { StatusBadge } from "@/components/ui/status-badge";
import { adicionarFeriado, concluirPrazo, criarPrazo, excluirPrazo, removerFeriado } from "@/lib/actions/prazos";
import { situacao, vencimento, type Modo } from "@/lib/prazos";
type P = { id: string; type: string; description: string | null; cnj: string | null; startDate: string; dueDate: string; legalBasis: string | null; doneAt: string | null };
type F = { id: string; date: string; name: string };
const TOM = { concluido: "ok", vencido: "erro", hoje: "alerta", proximo: "alerta", ok: "info" } as const;
const ROT = { concluido: "Concluído", vencido: "Vencido", hoje: "Vence hoje", proximo: "Próximos 7 dias", ok: "No prazo" } as const;
const dt = (s: string | Date) => new Date(s).toLocaleDateString("pt-BR", { timeZone: "UTC", weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
export function PrazosUI({ prazos, feriados, cnjs, podeEscrever }: { prazos: P[]; feriados: F[]; cnjs: string[]; podeEscrever: boolean }) {
  const router = useRouter(); const [pend, go] = useTransition(); const [erro, setErro] = useState("");
  const [inicio, setInicio] = useState(""); const [dias, setDias] = useState(15); const [modo, setModo] = useState<Modo>("uteis");
  const set = useMemo(() => new Set(feriados.map((f) => f.date.slice(0, 10))), [feriados]);
  const previa = inicio && dias > 0 ? vencimento(new Date(inicio + "T00:00:00Z"), dias, modo, set) : null;
  const rodar = (fn: () => Promise<{ erro?: string } | void>) => go(async () => { const r = await fn(); if (r && r.erro) setErro(r.erro); else { setErro(""); router.refresh(); } });
  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">A contagem é um <b>auxílio</b>: considera só os feriados e suspensões cadastrados abaixo e deve ser <b>conferida pelo advogado</b> (CPC/CLT, regras do tribunal e do caso).</div>
      {erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
      {podeEscrever && <form className="card grid gap-3 md:grid-cols-4" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget, fd = new FormData(f); rodar(async () => { const r = await criarPrazo(fd); if (!r.erro) { f.reset(); setInicio(""); } return r; }); }}>
        <h2 className="font-semibold md:col-span-4">Novo prazo</h2>
        <label className="text-sm md:col-span-2">Tipo / ato<input className="input mt-1" name="tipo" list="tipos" required placeholder="Ex.: Contestação" /><datalist id="tipos">{["Contestação", "Réplica", "Recurso de apelação", "Embargos de declaração", "Agravo", "Contrarrazões", "Manifestação", "Cumprimento de sentença"].map((t) => <option key={t} value={t} />)}</datalist></label>
        <label className="text-sm md:col-span-2">Processo (CNJ)<input className="input mt-1" name="cnj" list="cnjs" placeholder="Opcional" /><datalist id="cnjs">{cnjs.map((c) => <option key={c} value={c} />)}</datalist></label>
        <label className="text-sm">Data da intimação/publicação<input className="input mt-1" type="date" name="inicio" required value={inicio} onChange={(e) => setInicio(e.target.value)} /></label>
        <label className="text-sm">Dias<input className="input mt-1" type="number" name="dias" min={1} max={365} required value={dias} onChange={(e) => setDias(Number(e.target.value))} /></label>
        <label className="text-sm">Contagem<select className="input mt-1" name="modo" value={modo} onChange={(e) => setModo(e.target.value as Modo)}><option value="uteis">Dias úteis</option><option value="corridos">Dias corridos</option></select></label>
        <label className="text-sm">Fundamentação<input className="input mt-1" name="legalBasis" placeholder="Ex.: art. 335 CPC" /></label>
        <label className="text-sm md:col-span-4">Observações<input className="input mt-1" name="description" /></label>
        <div className="rounded-lg bg-cinza p-3 text-sm md:col-span-4">{previa ? <>Vencimento calculado: <b>{dt(previa)}</b></> : "Informe data e dias para ver o vencimento."}</div>
        <label className="flex items-start gap-2 text-sm md:col-span-3"><input type="checkbox" name="conferido" required className="mt-1" />Conferi a contagem, os feriados e as regras aplicáveis. Responsabilizo-me pela validação deste prazo.</label>
        <button className="btn" disabled={pend}>Salvar prazo</button></form>}
      <section><h2 className="mb-3 font-semibold">Prazos</h2>
        {!prazos.length ? <p className="card text-sm text-slate-500">Nenhum prazo cadastrado.</p> : <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full text-left text-sm"><thead className="bg-cinza text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Vencimento</th><th className="px-4 py-3">Ato</th><th className="px-4 py-3">Processo</th><th className="px-4 py-3">Situação</th><th /></tr></thead>
          <tbody>{prazos.map((p) => { const s = situacao(new Date(p.dueDate), p.doneAt ? new Date(p.doneAt) : null); return (
            <tr key={p.id} className="border-t border-slate-100"><td className="px-4 py-3 font-medium">{dt(p.dueDate)}</td><td className="px-4 py-3">{p.type}{p.legalBasis && <div className="text-xs text-slate-500">{p.legalBasis}</div>}</td><td className="px-4 py-3">{p.cnj ?? "—"}</td><td className="px-4 py-3"><StatusBadge tom={TOM[s]}>{ROT[s]}</StatusBadge></td>
              <td className="whitespace-nowrap px-4 py-3 text-right">{podeEscrever && <>{!p.doneAt && <button disabled={pend} onClick={() => rodar(() => concluirPrazo(p.id))} className="mr-2 rounded border border-azul px-2 py-1 text-xs text-azul">Concluir</button>}<button disabled={pend} onClick={() => window.confirm("Excluir este prazo?") && rodar(() => excluirPrazo(p.id))} className="text-xs text-red-600 hover:underline">Excluir</button></>}</td></tr>); })}</tbody></table></div>}</section>
      <section className="card"><h2 className="mb-1 font-semibold">Feriados e suspensões do escritório</h2><p className="mb-3 text-sm text-slate-500">Cadastre as datas que não contam como dia útil (feriados locais, recesso, suspensões do tribunal). O sistema não traz calendário forense pronto.</p>
        <ul className="mb-3 flex flex-wrap gap-2">{feriados.map((f) => <li key={f.id} className="flex items-center gap-2 rounded-full bg-cinza px-3 py-1 text-sm">{dt(f.date)} · {f.name}{podeEscrever && <button aria-label="Remover" disabled={pend} onClick={() => rodar(() => removerFeriado(f.id))} className="text-slate-400 hover:text-red-600">×</button>}</li>)}{!feriados.length && <li className="text-sm text-slate-500">Nenhuma data cadastrada.</li>}</ul>
        {podeEscrever && <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget, fd = new FormData(f); rodar(async () => { const r = await adicionarFeriado(fd); if (!r.erro) f.reset(); return r; }); }}><input className="input !w-auto" type="date" name="date" required /><input className="input !w-56" name="name" placeholder="Nome (ex.: Recesso forense)" required /><button className="btn" disabled={pend}>Adicionar</button></form>}</section>
    </div>
  );
}
