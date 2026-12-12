import { Brain, CalendarDays, BarChart3, CheckCircle2, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
const ITENS = [[CheckCircle2, "Gestão de processos e clientes"], [Brain, "TrilhaJus IA para análises e petições"], [CalendarDays, "Controle de prazos e agenda"], [BarChart3, "Relatórios e insights estratégicos"]] as const;
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top_left,#1b3f73,#10243A_55%,#0a1727)]">
      <div className="grid-bg absolute inset-0" /><div className="absolute left-10 top-1/3 h-72 w-72 animate-drift rounded-full bg-azul/30 blur-3xl" />
      <img src="/images/hero/estatua-justica.png" alt="" className="pointer-events-none absolute bottom-0 left-[-40px] hidden h-[62%] w-auto animate-float-slow drop-shadow-[0_20px_40px_rgba(0,0,0,.5)] xl:block" />
      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-10 p-5 lg:grid-cols-2">
        <div className="hidden space-y-6 text-white lg:block">
          <Logo light />
          <h2 className="pt-10 text-5xl font-bold leading-tight">Inteligência que transforma a <span className="text-dourado">prática jurídica.</span></h2>
          <p className="max-w-md text-slate-300">Uma plataforma completa para gerenciar seu escritório, potencializar sua produtividade e contar com IA jurídica.</p>
          <ul className="space-y-3">{ITENS.map(([I, t]) => <li key={t} className="flex items-center gap-3"><I className="text-dourado" size={22} />{t}</li>)}</ul>
          <div className="inline-flex items-center gap-3 rounded-xl border border-dourado px-4 py-3"><ShieldCheck className="text-dourado" /><div><b className="text-dourado">Seus dados protegidos</b><div className="text-xs text-slate-300">Acesso restrito por escritório e por perfil.</div></div></div>
        </div>
        <div className="mx-auto w-full max-w-md animate-fadeUp rounded-2xl bg-white/95 p-7 shadow-2xl backdrop-blur">
          <div className="mb-5 lg:hidden"><Logo /></div>
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && <p className="mb-4 text-sm text-slate-600">{subtitle}</p>}
          <div className="space-y-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
