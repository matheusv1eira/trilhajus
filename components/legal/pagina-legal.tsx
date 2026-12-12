import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ATUALIZADO, type Secao } from "@/lib/legal";
export function PaginaLegal({ titulo, secoes }: { titulo: string; secoes: Secao[] }) {
  return (
    <div className="min-h-screen bg-white">
      <header className="bg-marinho"><div className="mx-auto flex max-w-3xl items-center justify-between p-4"><Link href="/"><Logo light /></Link><Link href="/login" className="text-sm text-white hover:text-dourado">Entrar</Link></div></header>
      <main className="mx-auto max-w-3xl space-y-6 px-5 py-10"><div><h1 className="text-3xl font-bold text-marinho">{titulo}</h1><p className="text-sm text-slate-500">Última atualização: {ATUALIZADO}</p></div>
        {secoes.map((s) => <section key={s.titulo}><h2 className="mb-1 text-lg font-semibold">{s.titulo}</h2>{s.texto.map((t) => <p key={t} className="mb-2 text-slate-700">{t}</p>)}</section>)}
        <p className="border-t pt-4 text-sm text-slate-500"><Link href="/termos" className="text-azul">Termos de Uso</Link> · <Link href="/privacidade" className="text-azul">Política de Privacidade</Link></p></main>
    </div>
  );
}
