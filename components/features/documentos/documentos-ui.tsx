"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { baixarDocumento, enviarDocumento, excluirDocumento } from "@/lib/actions/documentos";
type D = { id: string; name: string; category: string | null; createdAt: string; client: { name: string } | null };
const CATS = ["Identidade/Comprovantes", "Procuração", "Contrato", "Petição", "Decisão/Sentença", "Provas", "Outros"];
export function DocumentosUI({ docs, clientes, pode, podeExcluir }: { docs: D[]; clientes: { id: string; name: string }[]; pode: boolean; podeExcluir: boolean }) {
  const router = useRouter(); const [pend, go] = useTransition(); const [erro, setErro] = useState("");
  const rodar = (fn: () => Promise<{ erro?: string; url?: string }>) => go(async () => { const r = await fn(); if (r.erro) setErro(r.erro); else { setErro(""); if (r.url) window.open(r.url, "_blank", "noopener"); router.refresh(); } });
  return (
    <div className="space-y-5">
      {erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
      {pode && <form className="card grid gap-3 md:grid-cols-4" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget, fd = new FormData(f); rodar(async () => { const r = await enviarDocumento(fd); if (!r.erro) f.reset(); return r; }); }}>
        <h2 className="font-semibold md:col-span-4">Enviar documento</h2>
        <label className="text-sm md:col-span-2">Arquivo (PDF, DOC, DOCX, PNG, JPG, TXT · até 4 MB)<input className="input mt-1" type="file" name="arquivo" required accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt" /></label>
        <label className="text-sm">Categoria<select className="input mt-1" name="category">{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="text-sm">Cliente<select className="input mt-1" name="clientId"><option value="">—</option>{clientes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <button className="btn md:col-span-4" disabled={pend}>{pend ? "Enviando…" : "Enviar"}</button></form>}
      {!docs.length ? <p className="card text-sm text-slate-500">Nenhum documento enviado.</p> : <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full text-left text-sm"><thead className="bg-cinza text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Nome</th><th className="px-4 py-3">Categoria</th><th className="px-4 py-3">Cliente</th><th className="px-4 py-3">Enviado em</th><th /></tr></thead>
        <tbody>{docs.map((d) => <tr key={d.id} className="border-t border-slate-100"><td className="px-4 py-3 font-medium">{d.name}</td><td className="px-4 py-3">{d.category ?? "—"}</td><td className="px-4 py-3">{d.client?.name ?? "—"}</td><td className="px-4 py-3">{new Date(d.createdAt).toLocaleDateString("pt-BR")}</td>
          <td className="whitespace-nowrap px-4 py-3 text-right"><button disabled={pend} onClick={() => rodar(() => baixarDocumento(d.id))} className="mr-2 rounded border border-azul px-2 py-1 text-xs text-azul">Baixar</button>{podeExcluir && <button disabled={pend} onClick={() => window.confirm("Excluir este documento?") && rodar(() => excluirDocumento(d.id))} className="text-xs text-red-600 hover:underline">Excluir</button>}</td></tr>)}</tbody></table></div>}
    </div>
  );
}
