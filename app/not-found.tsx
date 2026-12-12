import Link from "next/link";
export default function NotFound() {
  return (<div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center"><div className="text-6xl font-extrabold text-dourado">404</div><h1 className="text-xl font-semibold">Página não encontrada</h1><p className="text-sm text-slate-500">O endereço não existe ou você não tem acesso a ele.</p><Link href="/" className="btn mt-2">Ir para o início</Link></div>);
}
