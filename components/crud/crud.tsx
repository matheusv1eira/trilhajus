"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Inbox, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { acaoRegistro, excluirRegistro, salvarRegistro } from "@/lib/crud/actions";
import type { Campo, Modulo } from "@/lib/crud/config";
import { formatar, paraInput } from "@/lib/crud/formato";
type Linha = { id: string } & Record<string, unknown>;
type Acao = NonNullable<Modulo["acoes"]>[number];
type Rel = Record<string, { id: string; name: string }[]>;
const mostra = (a: Acao, l: Linha) => { const v = l[a.quando.campo]; if (a.quando.vazio !== undefined) return a.quando.vazio ? !v : !!v; return a.quando.igual === undefined ? true : v === a.quando.igual; };
function Entrada({ c, valor, rel }: { c: Campo; valor: unknown; rel: Rel }) {
  const base = { name: c.nome, defaultValue: paraInput(valor, c.tipo), required: !!c.obrigatorio, className: "input" };
  if (c.tipo === "textarea") return <textarea {...base} rows={4} maxLength={c.max ?? 8000} />;
  if (c.tipo === "select") return <select {...base}>{!c.obrigatorio && <option value="">—</option>}{(c.opcoes ?? []).map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}</select>;
  if (c.tipo === "relacao") return <select {...base}><option value="">—</option>{(rel[c.relacao!] ?? []).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>;
  const tipo = c.tipo === "data" ? "date" : c.tipo === "datahora" ? "datetime-local" : c.tipo === "numero" ? "number" : "text";
  return <input {...base} type={tipo} inputMode={c.tipo === "dinheiro" ? "decimal" : undefined} maxLength={c.max ?? 300} />;
}
export function Crud({ modulo, linhas, relacoes, podeEscrever, podeExcluir }: { modulo: Modulo; linhas: Linha[]; relacoes: Rel; podeEscrever: boolean; podeExcluir: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState(""); const [edit, setEdit] = useState<Linha | "novo" | null>(null);
  const [erro, setErro] = useState(""); const [pend, go] = useTransition();
  const lista = useMemo(() => { const t = q.trim().toLowerCase(); return t ? linhas.filter((l) => modulo.busca.some((c) => String(l[c] ?? "").toLowerCase().includes(t))) : linhas; }, [q, linhas, modulo.busca]);
  const rodar = (fn: () => Promise<{ erro?: string }>, fechar = false) => go(async () => { const r = await fn(); if (r.erro) setErro(r.erro); else { setErro(""); if (fechar) setEdit(null); router.refresh(); } });
  const salvar = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const fd = new FormData(e.currentTarget); if (edit && edit !== "novo") fd.set("id", edit.id); rodar(() => salvarRegistro(modulo.chave, fd), true); };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm"><Search size={16} className="absolute left-3 top-3 text-slate-400" /><input className="input !pl-9" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" /></div>
        {podeEscrever && <button className="btn gap-2" onClick={() => { setErro(""); setEdit("novo"); }}><Plus size={16} />Novo {modulo.singular}</button>}
      </div>
      {erro && !edit && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
      {!linhas.length ? <div className="card py-10 text-center"><Inbox className="mx-auto mb-2 text-dourado" size={32} /><p className="font-medium">{modulo.vazio}</p>{podeEscrever && <p className="mt-1 text-sm text-slate-500">Clique em “Novo {modulo.singular}” para começar.</p>}</div> : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm"><thead className="bg-cinza text-xs uppercase text-slate-500"><tr>{modulo.colunas.map((c) => <th key={c.nome} className="px-4 py-3 font-medium">{c.rotulo}</th>)}<th className="px-4 py-3" /></tr></thead>
            <tbody>{lista.map((l) => (
              <tr key={l.id} className="border-t border-slate-100 hover:bg-cinza/60">
                {modulo.colunas.map((c) => <td key={c.nome} className="px-4 py-3">{formatar(l[c.nome], c.tipo, c.opcoes)}</td>)}
                <td className="whitespace-nowrap px-4 py-3 text-right">{podeEscrever && <>
                  {(modulo.acoes ?? []).map((a, i) => mostra(a, l) && <button key={i} disabled={pend} onClick={() => rodar(() => acaoRegistro(modulo.chave, i, l.id))} className="mr-2 rounded border border-azul px-2 py-1 text-xs text-azul hover:bg-azul/10">{a.rotulo}</button>)}
                  <button aria-label="Editar" onClick={() => { setErro(""); setEdit(l); }} className="rounded p-1.5 text-slate-500 hover:bg-cinza"><Pencil size={15} /></button>
                  {podeExcluir && <button aria-label="Excluir" disabled={pend} onClick={() => window.confirm("Excluir este registro? Esta ação não pode ser desfeita.") && rodar(() => excluirRegistro(modulo.chave, l.id))} className="rounded p-1.5 text-slate-400 hover:bg-cinza hover:text-red-600"><Trash2 size={15} /></button>}</>}</td></tr>))}
              {!lista.length && <tr><td colSpan={modulo.colunas.length + 1} className="px-4 py-6 text-center text-slate-500">Nada encontrado para “{q}”.</td></tr>}</tbody></table>
        </div>)}
      <Modal aberto={edit !== null} aoFechar={() => setEdit(null)} titulo={edit === "novo" ? `Novo ${modulo.singular}` : `Editar ${modulo.singular}`} lado="direita">
        {edit && <form key={edit === "novo" ? "novo" : edit.id} onSubmit={salvar} className="space-y-3">
          {modulo.campos.map((c) => <label key={c.nome} className="block text-sm"><span className="mb-1 block font-medium">{c.rotulo}{c.obrigatorio && <span className="text-red-600"> *</span>}</span><Entrada c={c} valor={edit === "novo" ? null : edit[c.nome]} rel={relacoes} /></label>)}
          {erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
          <button className="btn w-full" disabled={pend}>{pend ? "Salvando…" : "Salvar"}</button></form>}
      </Modal>
    </div>
  );
}
