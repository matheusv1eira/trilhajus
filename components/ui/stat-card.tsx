import Link from "next/link";
import type { LucideIcon } from "lucide-react";
const TOM = { normal: "border-t-dourado/70", ok: "border-t-verde", alerta: "border-t-amber-500", erro: "border-t-red-500" } as const;
export function StatCard({ titulo, valor, icon: Icon, nota, href, tom = "normal" }: { titulo: string; valor: number | string; icon: LucideIcon; nota?: string; href?: string; tom?: keyof typeof TOM }) {
  const corpo = (<div className={`card h-full border-t-2 ${TOM[tom]}`}><Icon size={18} className="text-azul" /><div className="mt-2 text-3xl font-bold">{valor}</div><div className="text-xs text-slate-500">{titulo}</div>{nota && <div className="mt-1 text-xs text-slate-400">{nota}</div>}</div>);
  return href ? <Link href={href} className="block">{corpo}</Link> : corpo;
}
