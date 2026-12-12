import Link from "next/link";
import { Trash2 } from "lucide-react";
import { removerAcompanhamento } from "@/lib/actions/consulta";
import { formatarCnj } from "@/lib/cnj";
const dt = (s?: string | null) => (s ? new Date(s).toLocaleDateString("pt-BR") : "—");
export function Acompanhados({ itens, detalheBase }: { detalheBase?: string; itens: { id: string; cnj: string; tribunal: string; snapshot: any }[] }) {
  if (!itens.length) return <p className="card text-sm text-slate-500">Nenhum processo acompanhado. Consulte um número acima e clique em Acompanhar.</p>;
  return (
    <div className="space-y-3">{itens.map((p) => { const i = p.snapshot?.instancias?.[0]; const m = i?.movimentos?.[0]; return (
      <div key={p.id} className="card flex items-start justify-between gap-3"><div className="space-y-0.5 text-sm"><div className="font-semibold">{formatarCnj(p.cnj)} <span className="font-normal text-slate-500">· {p.tribunal}</span></div>
        <div>{i?.classe ?? "—"} · {i?.orgao ?? "—"}</div><div className="text-slate-600">Última movimentação: {m ? `${m.nome} (${dt(m.data)})` : "—"}</div><div className="text-xs text-slate-400">Dados do DataJud consultados em {dt(p.snapshot?.consultadoEm)}</div>{detalheBase && <Link href={`${detalheBase}/${p.id}`} className="inline-block pt-1 text-azul hover:underline">Ver detalhes e explicar com IA →</Link>}</div>
        <form action={removerAcompanhamento}><input type="hidden" name="id" value={p.id} /><button className="rounded-lg p-2 text-slate-400 hover:bg-cinza hover:text-red-600" aria-label="Remover"><Trash2 size={16} /></button></form></div>); })}</div>
  );
}
