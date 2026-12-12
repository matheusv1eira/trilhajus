"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { DatabaseZap, RefreshCw } from "lucide-react";
import { atualizarDetalhes } from "@/lib/actions/consulta";
import { sincronizarPorOab, type ResumoOab } from "@/lib/actions/oab";
const dt = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("pt-BR", { timeZone: "UTC" });
export function SincronizarOab({ oab, ultimaSync, pendentes, total }: { oab: string | null; ultimaSync: string | null; pendentes: number; total: number }) {
  const router = useRouter(); const [pend, go] = useTransition();
  const [dias, setDias] = useState(ultimaSync ? 15 : 90); const [erro, setErro] = useState(""); const [resumo, setResumo] = useState<ResumoOab | null>(null); const [det, setDet] = useState("");
  if (!oab) return (<div className="card border-dourado/60"><h2 className="flex items-center gap-2 font-semibold"><DatabaseZap size={18} className="text-dourado" />Reconhecer meus processos pela OAB</h2>
    <p className="mt-1 text-sm text-slate-600">Informe sua OAB com a UF no <Link href="/advogado/dashboard/perfil" className="text-azul underline">Perfil</Link> (ex.: PE 858474) para o sistema encontrar, automaticamente, os processos em que você foi intimado.</p></div>);
  return (
    <div className="card space-y-3 border-dourado/60">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="flex items-center gap-2 font-semibold"><DatabaseZap size={18} className="text-dourado" />Reconhecer meus processos pela OAB</h2>
        <p className="text-sm text-slate-600">{oab} · {total} processo(s) acompanhado(s){ultimaSync ? ` · última sincronização em ${new Date(ultimaSync).toLocaleString("pt-BR", { timeZone: "America/Recife", dateStyle: "short", timeStyle: "short" })}` : " · ainda não sincronizado"}</p></div>
        <div className="flex flex-wrap items-center gap-2"><select aria-label="Período" className="input !w-auto !py-1.5" value={dias} onChange={(e) => setDias(Number(e.target.value))}>{[[15, "Últimos 15 dias"], [30, "Últimos 30 dias"], [90, "Últimos 90 dias"], [180, "Últimos 180 dias"], [365, "Último ano"]].map(([v, r]) => <option key={v} value={v}>{r}</option>)}</select>
          <button className="btn gap-2" disabled={pend} onClick={() => { setErro(""); setResumo(null); go(async () => { const r = await sincronizarPorOab(dias); if (r.erro) setErro(r.erro); else { setResumo(r.resumo ?? null); router.refresh(); } }); }}><RefreshCw size={15} className={pend ? "animate-spin" : ""} />{pend ? "Buscando no CNJ…" : "Sincronizar com o DJEN"}</button></div></div>
      {erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
      {resumo && <div className="rounded-lg bg-green-50 p-3 text-sm text-verde"><b>{resumo.comunicacoes}</b> comunicação(ões) de {dt(resumo.inicio)} a {dt(resumo.fim)} · <b>{resumo.publicacoesNovas}</b> publicação(ões) nova(s) · <b>{resumo.processosNovos}</b> processo(s) novo(s) (total {resumo.processosTotais}).{resumo.truncado && <span className="mt-1 block text-amber-700">Há mais resultados do que o limite desta consulta: sincronize novamente ou reduza o período.</span>}</div>}
      {pendentes > 0 && <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-cinza p-3 text-sm"><span><b>{pendentes}</b> processo(s) sem detalhes (classe, órgão, movimentações). {det}</span>
        <button className="rounded border border-azul px-3 py-1.5 text-azul hover:bg-azul/10" disabled={pend} onClick={() => { setDet(""); go(async () => { const r = await atualizarDetalhes(4); setDet(r.erro ?? `${r.atualizados} atualizado(s); faltam ${r.pendentes}.`); router.refresh(); }); }}>Completar no DataJud (4 por vez)</button></div>}
      <p className="text-xs text-slate-500">Fonte: DJEN, o diário oficial nacional do CNJ (dados públicos). Aparecem os processos com publicação ou intimação dirigida à sua OAB no período escolhido; processos sem comunicação recente, em segredo de justiça ou intimados só por outros meios podem não aparecer. A OAB não é verificada pelo sistema.</p>
    </div>
  );
}
