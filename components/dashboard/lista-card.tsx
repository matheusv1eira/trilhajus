import Link from "next/link";
export function ListaCard({ titulo, vazio, href, link = "Ver tudo →", children }: { titulo: string; vazio: string; href?: string; link?: string; children?: React.ReactNode }) {
  const tem = Array.isArray(children) ? children.length > 0 : !!children;
  return (<section className="card"><div className="mb-2 flex items-center justify-between gap-2"><h2 className="font-semibold">{titulo}</h2>{href && <Link href={href} className="shrink-0 text-xs text-azul">{link}</Link>}</div>{tem ? <ul className="space-y-1.5 text-sm">{children}</ul> : <p className="text-sm text-slate-500">{vazio}</p>}</section>);
}
