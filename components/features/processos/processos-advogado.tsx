"use client";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Trash2 } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { atualizarAcompanhamento } from "@/lib/actions/processos";
import { removerAcompanhamento } from "@/lib/actions/consulta";
import { formatarCnj } from "@/lib/cnj";
type Mov = { nome: string; data: string };
type P = { id: string; cnj: string; tribunal: string; origem?: string; clientId: string | null; labels: string[]; notes: string | null; snapshot: { consultadoEm?: string; ultimaComunicacao?: { data: string; tipo: string; orgao: string }; instancias?: { classe: string; orgao: string; movimentos: Mov[] }[] } };
const dt = (s?: string | null) => (s ? new Date(s).toLocaleDateString("pt-BR", { timeZone: "UTC" }) : "—");
export function ProcessosAdvogado({ itens, clientes, podeEscrever }: { itens: P[]; clientes: { id: string; name: string }[]; podeEscrever: boolean }) {
  const router = useRouter(); const [pend, go] = useTransition(); const [erro, setErro] = useState(""); const [q, setQ] = useState(""); const [origem, setOrigem] = useState("");
  const nome = useMemo(() => new Map(clientes.map((c) => [c.id, c.name])), [clientes]);
  const lista = useMemo(() => { const t = q.trim().toLowerCase().replace(/[.\-]/g, ""); return itens.filter((p) => (!origem || (p.origem ?? "MANUAL") === origem) && (!t || [p.cnj, p.tribunal, p.snapshot.instancias?.[0]?.classe, p.clientId && nome.get(p.clientId), ...p.labels].some((x) => String(x ?? "").toLowerCase().replace(/[.\-]/g, "").includes(t)))); }, [itens, q, origem, nome]);
  if (!itens.length) return <p className="card text-sm text-slate-500">Nenhum processo acompanhado. Sincronize pela OAB ou consulte um número acima e clique em Acompanhar.</p>;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2"><div className="relative w-full max-w-sm"><Search size={16} className="absolute left-3 top-3 text-slate-400" /><input className="input !pl-9" placeholder="Buscar por número, tribunal, classe, cliente…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" /></div>
        <select aria-label="Origem" className="input !w-auto" value={origem} onChange={(e) => setOrigem(e.target.value)}><option value="">Todos</option><option value="OAB">Descobertos pela OAB</option><option value="MANUAL">Acompanhados manualmente</option></select></div>
      {erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
      {!lista.length && <p className="card text-sm text-slate-500">Nada encontrado com esses filtros.</p>}
      {lista.map((p) => { const i = p.snapshot.instancias?.[0]; const m = i?.movimentos?.[0]; const uc = p.snapshot.ultimaComunicacao; return (
        <div key={p.id} className="card space-y-2">
          <div className="flex items-start justify-between gap-3"><div className="space-y-0.5 text-sm"><div className="font-semibold">{formatarCnj(p.cnj)} <span className="font-normal text-slate-500">· {p.tribunal}</span></div>
            <div>{i ? `${i.classe} · ${i.orgao}` : <span className="text-slate-500">Detalhes ainda não carregados do DataJud</span>}</div>
            <div className="text-slate-600">{m ? `Última movimentação: ${m.nome} (${dt(m.data)})` : uc ? `Última comunicação: ${uc.tipo} (${dt(uc.data)})${uc.orgao ? ` · ${uc.orgao}` : ""}` : "Sem movimentações"}</div>
            <div className="flex flex-wrap items-center gap-1 pt-1">{p.origem === "OAB" && <StatusBadge tom="ok">Pela OAB</StatusBadge>}{p.clientId && <StatusBadge tom="info">Cliente: {nome.get(p.clientId) ?? "—"}</StatusBadge>}{p.labels.map((l) => <StatusBadge key={l}>{l}</StatusBadge>)}</div>{p.notes && <p className="pt-1 text-slate-600">{p.notes}</p>}<Link href={`/advogado/dashboard/processos/${p.id}`} className="inline-block pt-1 text-azul hover:underline">Ver no formato do tribunal →</Link></div>
            <form action={removerAcompanhamento}><input type="hidden" name="id" value={p.id} /><button className="rounded-lg p-2 text-slate-400 hover:bg-cinza hover:text-red-600" aria-label="Remover"><Trash2 size={16} /></button></form></div>
          {podeEscrever && <details className="text-sm"><summary className="cursor-pointer text-azul">Vincular cliente, etiquetas e notas</summary>
            <form className="mt-2 grid gap-2 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); go(async () => { const r = await atualizarAcompanhamento(fd); if (r.erro) setErro(r.erro); else { setErro(""); router.refresh(); } }); }}>
              <input type="hidden" name="id" value={p.id} />
              <label>Cliente<select className="input mt-1" name="clientId" defaultValue={p.clientId ?? ""}><option value="">— nenhum —</option>{clientes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
              <label>Etiquetas (separadas por vírgula)<input className="input mt-1" name="labels" defaultValue={p.labels.join(", ")} placeholder="urgente, recurso" /></label>
              <label className="sm:col-span-2">Observações<textarea className="input mt-1" name="notes" rows={2} defaultValue={p.notes ?? ""} /></label>
              <button className="btn sm:col-span-2" disabled={pend}>Salvar</button></form></details>}
        </div>); })}
    </div>
  );
}
