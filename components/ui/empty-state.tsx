import Link from "next/link";
import type { LucideIcon } from "lucide-react";
export function EmptyState({ icon: Icon, titulo, descricao, acao }: { icon: LucideIcon; titulo: string; descricao: string; acao?: { label: string; href: string } }) {
  return (<div className="card mx-auto max-w-xl py-10 text-center"><Icon className="mx-auto mb-3 text-dourado" size={36} /><h2 className="text-lg font-semibold">{titulo}</h2><p className="mx-auto mt-1 max-w-md text-sm text-slate-600">{descricao}</p>{acao && <Link href={acao.href} className="btn mt-5">{acao.label}</Link>}</div>);
}
