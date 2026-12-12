"use client";
import { useEffect, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Copy, Download, ExternalLink, ShieldAlert } from "lucide-react";
import type { SaidaIA } from "@/lib/actions/ia-ferramentas";
type CampoIA = { nome: string; rotulo: string; tipo: "texto" | "textarea" | "select"; opcoes?: { valor: string; rotulo: string }[]; obrigatorio?: boolean; placeholder?: string; linhas?: number };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function baixarDoc(t: string, nome: string) {
  const html = `<html><head><meta charset="utf-8"></head><body style="font-family:'Times New Roman';font-size:12pt;line-height:1.5">${t.split(/\n{2,}/).map((p) => `<p style="text-align:justify">${esc(p).replace(/\n/g, "<br>")}</p>`).join("")}</body></html>`;
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff", html], { type: "application/msword" })); a.download = `${nome}.doc`; a.click(); URL.revokeObjectURL(a.href);
}
function Enviar({ t }: { t: string }) { const { pending } = useFormStatus(); return <button className="btn" disabled={pending}>{pending ? "Gerando… pode levar até 1 minuto" : t}</button>; }
export function FerramentaIA({ acao, campos, botao, links, arquivo }: { acao: (p: SaidaIA, fd: FormData) => Promise<SaidaIA>; campos: CampoIA[]; botao: string; links?: { rotulo: string; href: string }[]; arquivo?: string }) {
  const [s, action] = useFormState(acao, {} as SaidaIA); const [texto, setTexto] = useState("");
  useEffect(() => { setTexto(s.texto ?? ""); }, [s.texto]);
  return (
    <div className="space-y-4">
      <p className="flex gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800"><ShieldAlert className="shrink-0" size={18} />IA gratuita (Google Gemini): o conteúdo enviado pode ser usado pelo Google para melhorar produtos. Não informe dados sigilosos nem nomes de clientes. O resultado é <b>minuta/apoio</b>, sujeito à sua revisão, e pode conter erros.</p>
      <form action={action} className="card space-y-3">
        {campos.map((c) => <label key={c.nome} className="block text-sm"><span className="mb-1 block font-medium">{c.rotulo}</span>
          {c.tipo === "textarea" ? <textarea className="input" name={c.nome} rows={c.linhas ?? 5} required={c.obrigatorio} placeholder={c.placeholder} /> : c.tipo === "select" ? <select className="input" name={c.nome}>{(c.opcoes ?? []).map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}</select> : <input className="input" name={c.nome} required={c.obrigatorio} placeholder={c.placeholder} />}</label>)}
        {s.erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{s.erro}</p>}
        <Enviar t={botao} /></form>
      {texto && <div className="card space-y-2"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Resultado (editável)</h2><div className="flex gap-2"><button className="flex items-center gap-1 rounded border px-2 py-1 text-sm" onClick={() => navigator.clipboard.writeText(texto)}><Copy size={14} />Copiar</button>{arquivo && <button className="flex items-center gap-1 rounded border px-2 py-1 text-sm" onClick={() => baixarDoc(texto, arquivo)}><Download size={14} />Baixar Word (.doc)</button>}</div></div>
        <textarea className="input min-h-[320px] font-serif" value={texto} onChange={(e) => setTexto(e.target.value)} /></div>}
      {!!links?.length && <div className="card"><h2 className="mb-2 font-semibold">Confira nas fontes oficiais</h2><div className="flex flex-wrap gap-2">{links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 rounded-full border border-azul px-3 py-1 text-sm text-azul hover:bg-azul/10"><ExternalLink size={13} />{l.rotulo}</a>)}</div></div>}
    </div>
  );
}
