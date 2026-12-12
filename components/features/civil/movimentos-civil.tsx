"use client";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { formatarMovimento } from "@/lib/cnj";
import { traduzirMovimentacao } from "@/lib/actions/civil";
type Ins = { grau: string; tribunal: string; classe: string; orgao: string; assuntos: string[]; movimentos: { nome: string; data: string }[] };
export function MovimentosCivil({ processoId, instancias, modoHora = "escrito" }: { processoId: string; instancias: Ins[]; modoHora?: "escrito" | "utc" }) {
  const [res, setRes] = useState<Record<string, string>>({}); const [carregando, setCarregando] = useState("");
  async function traduzir(i: number, k: number) { const chave = `${i}-${k}`; setCarregando(chave); const r = await traduzirMovimentacao(processoId, i, k).catch(() => ({ erro: "Não foi possível explicar agora." })); setRes((p) => ({ ...p, [chave]: ("texto" in r && r.texto) || r.erro || "Erro." })); setCarregando(""); }
  return (
    <div className="space-y-4">{instancias.map((ins, i) => (
      <section key={i} className="card space-y-2"><h2 className="font-semibold">{ins.grau} · {ins.tribunal}</h2><p className="text-sm text-slate-600">{ins.classe} · {ins.orgao}{ins.assuntos.length ? ` · ${ins.assuntos.join("; ")}` : ""}</p>
        <ul className="space-y-3">{ins.movimentos.map((m, k) => { const chave = `${i}-${k}`; return (
          <li key={k} className="border-t pt-3 text-sm"><div className="flex flex-wrap items-center justify-between gap-2"><span><span className="mr-2 font-semibold text-slate-600">{(() => { const f = formatarMovimento(m.data, modoHora); return `${f.dia}${f.hora ? " " + f.hora : ""}`; })()}</span>{m.nome}</span>
            <button disabled={carregando === chave} onClick={() => traduzir(i, k)} className="flex items-center gap-1 rounded border border-azul px-2 py-1 text-xs text-azul hover:bg-azul/10"><Sparkles size={13} />{carregando === chave ? "Explicando…" : "Explicar com IA"}</button></div>
            {res[chave] && <p className="mt-2 whitespace-pre-wrap rounded-lg bg-cinza p-3">{res[chave]}<span className="mt-2 block text-xs text-slate-500">Explicação gerada por IA, apenas informativa. Fale com seu advogado ou a Defensoria Pública.</span></p>}</li>); })}</ul></section>))}</div>
  );
}
