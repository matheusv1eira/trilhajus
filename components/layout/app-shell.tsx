"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ChevronDown, PanelLeftClose, PanelLeftOpen, LogOut, Lock } from "lucide-react";
import { logout } from "@/app/(auth)/actions";
import { ChatFlutuante } from "@/components/features/ia/chat-flutuante";
import { Logo, LogoIcon } from "@/components/brand/logo";
import { logoutAdmin } from "@/app/admin/login/actions";
import { NAV_ADMIN, NAV_ADVOGADO, NAV_CIVIL, todosItens } from "@/lib/navigation";
import { can, type Role } from "@/lib/permissions";

/** Mesma estrutura nas duas áreas; o tema muda: advogado = denso/escuro, pessoa civil = leve/claro. */
export function AppShell({ area, role, nome, recursos, superAdmin, children }: { area: "advogado" | "civil" | "admin"; role?: Role; nome: string; recursos?: string[]; superAdmin?: boolean; children: React.ReactNode }) {
  const civil = area === "civil";
  const path = usePathname();
  const [aberto, setAberto] = useState(false);
  const [recolhido, setRecolhido] = useState(false);
  const [fechados, setFechados] = useState<Record<string, boolean>>({});
  const grupos = (civil ? NAV_CIVIL : area === "admin" ? NAV_ADMIN : NAV_ADVOGADO).map((g) => ({ ...g, itens: g.itens.filter((i) => civil || !i.perm || (role && can({ role }, i.perm))) })).filter((g) => g.itens.length);
  const raiz = civil ? "/minha-area" : area === "admin" ? "/admin" : "/advogado/dashboard";
  const sair = area === "admin" ? logoutAdmin : logout;
  const ativo = (h: string) => path === h || (h !== raiz && path.startsWith(h + "/"));
  const atual = todosItens.find((i) => ativo(i.href));
  const T = civil
    ? { aside: "bg-white border-r border-slate-200", txt: "text-slate-600 hover:bg-cinza", on: "bg-azul/10 text-azul font-medium", grp: "text-slate-400", icon: "text-slate-400" }
    : { aside: "bg-gradient-to-b from-marinho to-[#0a1727]", txt: "text-slate-300 hover:bg-white/10", on: "bg-azul text-white", grp: "text-slate-500", icon: "text-dourado" };
  return (
    <div className={`min-h-screen ${recolhido ? "lg:pl-[72px]" : "lg:pl-64"} transition-[padding]`}>
      {aberto && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setAberto(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex flex-col transition-all ${T.aside} ${recolhido ? "lg:w-[72px]" : "lg:w-64"} w-64 ${aberto ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>
        <div className="flex h-16 items-center justify-between px-4">{recolhido ? <LogoIcon /> : <Logo light={!civil} />}<button className={`lg:hidden ${civil ? "" : "text-white"}`} onClick={() => setAberto(false)} aria-label="Fechar menu"><X size={20} /></button></div>
        <nav className="flex-1 overflow-y-auto px-3 pb-4">
          {grupos.map((g) => (
            <div key={g.titulo} className="mb-2">
              {!recolhido && <button onClick={() => setFechados({ ...fechados, [g.titulo]: !fechados[g.titulo] })} className={`flex w-full items-center justify-between px-2 py-2 text-[11px] font-semibold uppercase tracking-wider ${T.grp}`}>{g.titulo}<ChevronDown size={14} className={fechados[g.titulo] ? "-rotate-90" : ""} /></button>}
              {(recolhido || !fechados[g.titulo]) && g.itens.map(({ label, href, icon: Icon, pronto, recurso }) => (
                <Link key={href} href={href} onClick={() => setAberto(false)} title={label} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${ativo(href) ? T.on : T.txt}`}>
                  <Icon size={18} className={ativo(href) && !civil ? "" : T.icon} />{!recolhido && <><span className="flex-1">{label}</span>{recurso && !(recursos ?? []).includes(recurso) ? <Lock size={13} className="opacity-70" aria-label="Não incluído no plano" /> : !pronto && <span className="rounded bg-slate-500/20 px-1.5 text-[10px]">Em breve</span>}</>}
                </Link>))}
            </div>))}
        </nav>
      </aside>
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur">
        <button className="lg:hidden" onClick={() => setAberto(true)} aria-label="Abrir menu"><Menu size={22} /></button>
        <button className="hidden rounded p-1.5 hover:bg-cinza lg:block" onClick={() => setRecolhido(!recolhido)} aria-label="Recolher menu">{recolhido ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}</button>
        <div className="flex-1 truncate text-sm text-slate-500">{civil ? "Área da pessoa civil" : area === "admin" ? "Administração da plataforma" : "Área do advogado"}{atual && <> · <b className="text-marinho">{atual.label}</b></>}</div>
        {superAdmin && <Link href="/admin" className="rounded-lg border border-dourado px-3 py-1.5 text-xs font-semibold text-dourado hover:bg-dourado/10">Plataforma</Link>}
        <span className="hidden text-sm sm:inline">{nome}</span>
        <form action={sair}><button className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm hover:bg-cinza"><LogOut size={16} />Sair</button></form>
      </header>
      <main className={`p-4 lg:p-6 ${civil ? "mx-auto max-w-5xl" : ""}`}>{children}</main>
      {area === "advogado" && <ChatFlutuante liberado={(recursos ?? []).includes("ia.assistente")} />}
    </div>
  );
}
