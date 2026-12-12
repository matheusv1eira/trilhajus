"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { concluirLembrete, criarLembrete, excluirLembrete } from "@/lib/actions/civil";
import { formatar } from "@/lib/crud/formato";
type L = { id: string; title: string; dueAt: string; notes: string | null; doneAt: string | null };
export function LembretesUI({ itens }: { itens: L[] }) {
  const router = useRouter(); const [pend, go] = useTransition(); const [erro, setErro] = useState("");
  const rodar = (fn: () => Promise<{ erro?: string }>) => go(async () => { const r = await fn(); if (r.erro) setErro(r.erro); else { setErro(""); router.refresh(); } });
  return (
    <div className="space-y-5">
      {erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
      <form className="card grid gap-3 sm:grid-cols-4" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget, fd = new FormData(f); rodar(async () => { const r = await criarLembrete(fd); if (!r.erro) f.reset(); return r; }); }}>
        <label className="text-sm sm:col-span-2">O que lembrar<input className="input mt-1" name="title" required placeholder="Ex.: Audiência de conciliação" /></label>
        <label className="text-sm">Data e hora<input className="input mt-1" type="datetime-local" name="dueAt" required /></label>
        <button className="btn self-end" disabled={pend}>Adicionar</button>
        <label className="text-sm sm:col-span-4">Observações (opcional)<input className="input mt-1" name="notes" /></label></form>
      {!itens.length ? <p className="card text-sm text-slate-500">Nenhum lembrete. Anote aqui audiências, perícias e prazos informados pelo seu advogado.</p> : <ul className="space-y-2">{itens.map((l) => (
        <li key={l.id} className={`card flex flex-wrap items-center justify-between gap-2 ${l.doneAt ? "opacity-60" : ""}`}><div><div className={`font-medium ${l.doneAt ? "line-through" : ""}`}>{l.title}</div><div className="text-sm text-slate-500">{formatar(l.dueAt, "datahora")}{l.notes && ` · ${l.notes}`}</div></div>
          <div className="flex gap-2">{!l.doneAt && <button disabled={pend} onClick={() => rodar(() => concluirLembrete(l.id))} className="rounded border border-azul px-2 py-1 text-xs text-azul">Feito</button>}<button disabled={pend} onClick={() => window.confirm("Excluir este lembrete?") && rodar(() => excluirLembrete(l.id))} className="text-xs text-red-600 hover:underline">Excluir</button></div></li>))}</ul>}
    </div>
  );
}
