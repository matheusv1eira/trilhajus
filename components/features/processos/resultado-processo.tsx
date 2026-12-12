"use client";
import { useState } from "react";
import { Copy, ExternalLink, Info } from "lucide-react";
import { formatarMovimento } from "@/lib/cnj";
import type { Instancia } from "@/lib/actions/consulta";
const GRAU: Record<string, string> = { G1: "1º GRAU", G2: "2º GRAU", JE: "JUIZADO ESPECIAL", TR: "TURMA RECURSAL", SUP: "TRIBUNAL SUPERIOR" };
const dia = (s: string | null) => (s ? new Date(s).toLocaleDateString("pt-BR", { timeZone: "UTC" }) : "—");
/** Mesma estrutura da consulta pública do tribunal (faixa do grau, número, dados, partes, movimentações), com os dados do CNJ (DataJud). */
export function ResultadoProcesso({ numero, instancia: i, modoHora = "escrito", portal }: { numero: string; instancia: Instancia; modoHora?: "escrito" | "utc"; portal?: { nome: string; url: string } | null }) {
  const [todas, setTodas] = useState(false);
  const movs = todas ? i.movimentos : i.movimentos.slice(0, 5);
  const linhas: [string, string][] = [["Órgão Julgador", i.orgao], ["Classe CNJ", i.classe], ["Assunto(s) CNJ", i.assuntos.join("; ") || "—"], ["Distribuição", dia(i.ajuizamento)], ["Sistema", i.sistema ?? "—"], ["Última atualização (CNJ)", dia(i.atualizado)]];
  return (
    <section className="overflow-hidden rounded-lg border border-slate-300 bg-white text-sm">
      <div className="bg-[#0b3a6b] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white">{GRAU[i.grau] ?? i.grau}{i.formato ? ` - ${i.formato}` : ""} · {i.tribunal}</div>
      <div className="space-y-5 p-4">
        <h3 className="text-xl font-bold">{numero}</h3>
        <dl className="grid gap-x-6 gap-y-1.5 sm:grid-cols-[170px_1fr]">{linhas.map(([k, v]) => <div key={k} className="contents"><dt className="text-xs font-semibold text-slate-500">{k}</dt><dd>{v}</dd></div>)}</dl>
        <div><h4 className="mb-1 border-b pb-1 font-semibold">Partes</h4>
          <p className="flex gap-2 rounded-lg bg-cinza p-3 text-slate-600"><Info size={16} className="mt-0.5 shrink-0" />Partes, advogados, audiências e o texto das decisões não fazem parte da API pública do CNJ (que resguarda os dados das partes). Para vê-los, use o site oficial do tribunal.</p></div>
        <div><div className="mb-1 flex flex-wrap items-center justify-between gap-2 border-b pb-1"><h4 className="font-semibold">Movimentações <span className="font-normal text-slate-500">({i.movimentos.length})</span></h4>
          {i.movimentos.length > 5 && <button type="button" onClick={() => setTodas(!todas)} className="text-xs text-azul hover:underline">{todas ? "Exibir 5 últimas" : "Exibir todas"}</button>}</div>
          {!movs.length ? <p className="py-2 text-slate-500">Sem movimentações na base pública.</p> : <ul className="divide-y divide-slate-100">{movs.map((m, k) => { const f = formatarMovimento(m.data, modoHora); return (
            <li key={k} className="flex gap-4 py-2"><span className="w-36 shrink-0 font-semibold">{f.dia}{f.hora && ` ${f.hora}`}</span><span>{m.nome}{!!m.complementos?.length && <span className="block text-xs text-slate-500">{m.complementos.join(" · ")}</span>}</span></li>); })}</ul>}</div>
        <div className="flex flex-wrap items-center gap-2 border-t pt-3">
          {portal ? <a href={portal.url} target="_blank" rel="noopener noreferrer" className="btn gap-2"><ExternalLink size={15} />Abrir no {portal.nome}</a> : <span className="text-slate-500">Para partes e inteiro teor, consulte o site do tribunal.</span>}
          <button type="button" onClick={() => navigator.clipboard.writeText(numero)} className="flex items-center gap-1 rounded border px-3 py-1.5 text-slate-600 hover:bg-cinza"><Copy size={14} />Copiar número</button>
          {portal && <span className="text-xs text-slate-500">O site do tribunal pode pedir uma verificação (captcha).</span>}</div>
      </div>
    </section>
  );
}
