"use client";
import { useState, useTransition } from "react";
import { BookmarkPlus, Search } from "lucide-react";
import { ResultadoProcesso } from "@/components/features/processos/resultado-processo";
import { acompanharProcesso, consultarProcesso, type Consulta } from "@/lib/actions/consulta";
const AREAS = ["Cível", "Criminal", "Trabalhista", "Previdenciário", "Tributário", "Família", "Consumidor", "Eleitoral", "Militar", "Outra"];
const mask = (v: string) => { const d = v.replace(/\D/g, "").slice(0, 20); let o = d.slice(0, 7); if (d.length > 7) o += "-" + d.slice(7, 9); if (d.length > 9) o += "." + d.slice(9, 13); if (d.length > 13) o += "." + d[13]; if (d.length > 14) o += "." + d.slice(14, 16); if (d.length > 16) o += "." + d.slice(16, 20); return o; };
export function ConsultaProcesso() {
  const [area, setArea] = useState("Cível"); const [num, setNum] = useState(""); const [r, setR] = useState<Consulta | null>(null);
  const [msg, setMsg] = useState<{ erro?: string; ok?: string }>({}); const [p, go] = useTransition();
  return (
    <div className="space-y-4">
      <form className="card grid gap-3 md:grid-cols-[180px_1fr_auto]" onSubmit={(e) => { e.preventDefault(); setMsg({}); go(async () => setR(await consultarProcesso({ area, numero: num }))); }}>
        <select className="input" value={area} onChange={(e) => setArea(e.target.value)} aria-label="Área">{AREAS.map((a) => <option key={a}>{a}</option>)}</select>
        <input className="input" value={num} onChange={(e) => setNum(mask(e.target.value))} placeholder="0000000-00.0000.0.00.0000" inputMode="numeric" required aria-label="Número do processo" />
        <button className="btn gap-2" disabled={p}><Search size={16} />{p ? "Consultando…" : "Consultar"}</button>
      </form>
      {r?.erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{r.erro}</p>}
      {r?.aviso && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{r.aviso}</p>}
      {r?.instancias && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><b>{r.numero}</b> <span className="text-sm text-slate-500">· {r.tribunalNome} · {r.ramo}</span></div>
            <button className="btn gap-2" disabled={p} onClick={() => go(async () => setMsg(await acompanharProcesso(r.numero!)))}><BookmarkPlus size={16} />Acompanhar</button></div>
          {msg.ok && <p className="rounded-lg bg-green-50 p-3 text-sm text-verde">{msg.ok}</p>}{msg.erro && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{msg.erro}</p>}
          {r.instancias.map((i, k) => <ResultadoProcesso key={k} numero={r.numero!} instancia={i} modoHora={r.horaModo} portal={r.portal} />)}
        </div>)}
      <p className="text-xs text-slate-500">Fonte: API Pública do DataJud (CNJ). Metadados de processos públicos: não inclui partes, advogados nem o texto das decisões, não mostra processos sigilosos e pode ter defasagem. Confirme no sistema do tribunal.</p>
    </div>
  );
}
