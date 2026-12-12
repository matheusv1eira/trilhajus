"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { baixarDocumentoCivil, enviarDocumentoCivil, excluirDocumentoCivil } from "@/lib/actions/civil-documentos";
type D = { id: string; name: string; category: string; createdAt: string };
const CATS = ["Identidade/Comprovantes", "Provas/Prints", "Contratos", "Protocolos", "Outros"];
export function DocumentosCivilUI({ docs }: { docs: D[] }) {
  const router = useRouter(); const [pend, go] = useTransition(); const [erro, setErro] = useState("");
  const rodar = (fn: () => Promise<{ erro?: string; url?: string }>) => go(async () => { const r = await fn(); if (r.erro) setErro(r.erro); else { setErro(""); if (r.url) window.open(r.url, "_blank", "noopener"); router.refresh(); } });
  return (
    <div className="space-y-5">
      {erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
      <form className="card grid gap-3 sm:grid-cols-3" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget, fd = new FormData(f); rodar(async () => { const r = await enviarDocumentoCivil(fd); if (!r.erro) f.reset(); return r; }); }}>
        <label className="text-sm sm:col-span-2">Arquivo (PDF, DOC, DOCX, PNG, JPG, TXT · até 4 MB)<input className="input mt-1" type="file" name="arquivo" required accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt" /></label>
        <label className="text-sm">Pasta<select className="input mt-1" name="category">{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
        <button className="btn sm:col-span-3" disabled={pend}>{pend ? "Enviando…" : "Guardar documento"}</button></form>
      {CATS.map((c) => { const lista = docs.filter((d) => d.category === c); return lista.length ? (
        <section key={c}><h2 className="mb-2 font-semibold">{c}</h2><ul className="space-y-2">{lista.map((d) => <li key={d.id} className="card flex items-center justify-between gap-2"><span className="text-sm"><b>{d.name}</b> <span className="text-slate-500">· {new Date(d.createdAt).toLocaleDateString("pt-BR")}</span></span>
          <span className="flex gap-2"><button disabled={pend} onClick={() => rodar(() => baixarDocumentoCivil(d.id))} className="rounded border border-azul px-2 py-1 text-xs text-azul">Baixar</button><button disabled={pend} onClick={() => window.confirm("Excluir este documento?") && rodar(() => excluirDocumentoCivil(d.id))} className="text-xs text-red-600 hover:underline">Excluir</button></span></li>)}</ul></section>) : null; })}
      {!docs.length && <p className="card text-sm text-slate-500">Nenhum documento guardado ainda.</p>}
    </div>
  );
}
