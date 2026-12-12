"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Send, ShieldAlert, Plus, Lock } from "lucide-react";
type Msg = { role: "user" | "assistant"; content: string };
type Resumo = { id: string; title: string; createdAt: string };
/** persistir=true: retoma e salva a conversa na conta (advogado: no escritório; pessoa civil: na própria conta). */
export function ChatIA({ civil = false, persistir = false }: { civil?: boolean; persistir?: boolean }) {
  const [msgs, setMsgs] = useState<Msg[]>([]); const [txt, setTxt] = useState(""); const [load, setLoad] = useState(false);
  const [erro, setErro] = useState(""); const [semPlano, setSemPlano] = useState(false); const [cid, setCid] = useState<string | null>(null); const [lista, setLista] = useState<Resumo[]>([]); const fim = useRef<HTMLDivElement>(null);
  const carregarLista = useCallback(() => { fetch("/api/ia?lista=1").then((r) => (r.ok ? r.json() : null)).then((j) => j && setLista(j.conversas ?? [])).catch(() => {}); }, []);
  const abrir = useCallback(async (id?: string) => {
    const r = await fetch(id ? `/api/ia?id=${id}` : "/api/ia").catch(() => null); const j = r ? await r.json().catch(() => null) : null;
    if (r?.status === 403 && j?.plano) setSemPlano(true); else if (r?.ok && j) { setMsgs(j.mensagens ?? []); setCid(j.conversaId ?? null); }
  }, []);
  useEffect(() => { if (persistir) { abrir(); carregarLista(); } }, [persistir, abrir, carregarLista]);
  useEffect(() => { fim.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, load]);
  async function enviar(e: React.FormEvent) {
    e.preventDefault(); const t = txt.trim(); if (!t || load) return;
    const novas: Msg[] = [...msgs, { role: "user", content: t }]; setMsgs(novas); setTxt(""); setErro(""); setLoad(true);
    try {
      const r = await fetch("/api/ia", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: novas.slice(-30), conversationId: cid ?? undefined }) }); const j = await r.json().catch(() => ({}));
      if (!r.ok) { if (j.plano) setSemPlano(true); else setErro(j.erro ?? "Erro ao consultar a IA."); }
      else { setMsgs([...novas, { role: "assistant", content: j.texto }]); if (j.conversaId) { if (!cid) carregarLista(); setCid(j.conversaId); } }
    } catch { setErro("Sem conexão com o servidor."); } finally { setLoad(false); }
  }
  if (semPlano) return (<div className="card mx-auto max-w-xl py-8 text-center"><Lock className="mx-auto mb-2 text-dourado" /><h2 className="font-semibold">Assistente Jurídico não incluído no plano</h2><p className="mt-1 text-sm text-slate-600">O plano do seu escritório não libera este recurso.</p><Link href="/advogado/dashboard/planos" className="btn mt-4">Ver planos</Link></div>);
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-3">
      <p className="flex gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800"><ShieldAlert className="shrink-0" size={18} />IA gratuita (Google Gemini): no plano gratuito, o Google pode usar o conteúdo para melhorar seus produtos. Não envie dados sigilosos, nomes de clientes ou documentos confidenciais. {civil ? "Isto não substitui um advogado." : "Toda resposta é minuta sujeita à sua revisão."}</p>
      {persistir && <div className="flex flex-wrap items-center justify-between gap-2">
        <select aria-label="Conversas anteriores" className="input !w-auto max-w-[60%]" value={cid ?? ""} onChange={(e) => e.target.value && abrir(e.target.value)}><option value="">Conversas anteriores…</option>{lista.map((c) => <option key={c.id} value={c.id}>{new Date(c.createdAt).toLocaleDateString("pt-BR")} · {c.title}</option>)}</select>
        <button type="button" onClick={() => { setMsgs([]); setCid(null); setErro(""); }} className="flex items-center gap-1 text-sm text-azul hover:underline"><Plus size={14} />Nova conversa</button></div>}
      <div className="card min-h-[320px] space-y-3 overflow-y-auto">
        {!msgs.length && <p className="text-sm text-slate-500">{civil ? "Pergunte, por exemplo: “O que significa ‘citação’ num processo?”" : "Pergunte ou peça uma minuta. Ex.: “Explique os requisitos da tutela de urgência no CPC.”"}</p>}
        {msgs.map((m, i) => <div key={i} className={`max-w-[90%] whitespace-pre-wrap rounded-xl px-4 py-2.5 text-sm ${m.role === "user" ? "ml-auto bg-azul text-white" : "bg-cinza"}`}>{m.content}</div>)}
        {load && <div className="text-sm text-slate-500">Pensando…</div>}<div ref={fim} />
      </div>
      {erro && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
      <form onSubmit={enviar} className="flex gap-2"><textarea className="input min-h-[48px] flex-1" value={txt} onChange={(e) => setTxt(e.target.value)} maxLength={4000} placeholder="Digite sua mensagem…" onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} /><button className="btn gap-2" disabled={load}><Send size={16} />Enviar</button></form>
      <p className="text-xs text-slate-500">A IA pode errar. Não confie em citações de leis ou julgados sem conferir na fonte oficial.{persistir ? " As conversas ficam salvas na sua conta." : " As conversas não são salvas."}</p>
    </div>
  );
}
