import Link from "next/link";
import { Scale, Brain, ShieldCheck, Zap, Handshake, Check, Rocket, ArrowRight, Users, AlarmClock, CalendarDays, FolderOpen, Wallet, FilePenLine, Search, BarChart3, Lock, KeyRound, ScrollText, Layers } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Reveal } from "@/components/marketing/reveal";
import { PLANS } from "@/lib/plans";

const DESTAQUES = [[Scale, "Gestão Jurídica Completa", "Processos, clientes, prazos e muito mais."], [Brain, "TrilhaJus IA", "Analise, pesquise e produza com IA."], [ShieldCheck, "Dados Separados", "Cada escritório enxerga só o que é seu."], [Zap, "Mais Produtividade", "Automatize e foque no que importa."], [Handshake, "Portal do Cliente", "Área própria para a pessoa civil."]] as const;
const FUNC = [[Scale, "Processos", "Cadastro, partes, movimentações e linha do tempo."], [Users, "Clientes", "CRM jurídico para pessoas físicas e jurídicas."], [AlarmClock, "Prazos", "Calendário com conferência obrigatória do advogado."], [CalendarDays, "Agenda e tarefas", "Audiências, compromissos e responsáveis."], [FolderOpen, "Documentos", "Pastas, versões e compartilhamento com permissão."], [FilePenLine, "Petições", "Minutas assistidas por IA, sempre revisadas por você."], [Search, "Pesquisa jurídica", "Fontes oficiais, com origem sempre indicada."], [Wallet, "Financeiro", "Honorários, contas, fluxo de caixa e recibos."], [BarChart3, "Relatórios", "Indicadores do escritório por período e cliente."]] as const;
const PASSOS = [["Crie sua conta", "Como advogado, abra seu escritório; como pessoa civil, acompanhe o que for compartilhado com você."], ["Organize o escritório", "Cadastre clientes, processos e prazos, e convide sua equipe com perfis de acesso."], ["Ganhe tempo com IA", "Use o copiloto para resumir, pesquisar e redigir minutas, com revisão humana sempre."]];
const SEG = [[Layers, "Isolamento por escritório", "Cada escritório só acessa os próprios dados, com regras no banco e no servidor."], [KeyRound, "Perfis de acesso", "Administrador, sócio, advogado, assistente, secretária, financeiro e estagiário."], [Lock, "Sessão segura", "Autenticação com confirmação de e-mail e recuperação de senha."], [ScrollText, "Registro de atividades", "Trilha de auditoria das ações sensíveis (em expansão)."]] as const;
const FAQ = [["A IA protocola peças ou decide prazos sozinha?", "Não. Toda peça é uma minuta sujeita à revisão do advogado, e prazos sugeridos por IA só valem após validação humana."], ["A IA já está disponível?", "Está em desenvolvimento. Quando lançada, dependerá de uma chave de API de um provedor, e nenhuma resposta será simulada."], ["Meus dados ficam separados dos de outros escritórios?", "Esse é o princípio do projeto: o acesso é filtrado por escritório no servidor e no banco de dados."], ["Posso usar como pessoa civil?", "Sim. A conta de pessoa civil tem área própria e vê apenas o que um escritório compartilhar com ela."], ["Quais são os preços?", "Ainda em definição. Os planos abaixo mostram a estrutura prevista."]];

export default function Home() {
  return (
    <div className="overflow-x-hidden bg-white">
      <section className="relative isolate overflow-hidden bg-[#0a1727] pb-28 text-white">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#1d4a8a,transparent_55%),radial-gradient(ellipse_at_bottom_left,#10243A,transparent_60%)]" />
        <div className="grid-bg absolute inset-0 -z-10" />
        <img src="/images/hero/estatua-justica.png" alt="" aria-hidden className="pointer-events-none absolute left-[22%] top-24 -z-10 hidden h-[110%] max-w-none opacity-35 [mask-image:linear-gradient(to_right,transparent,#000_30%,#000_65%,transparent)] lg:block" />
        <div className="absolute -left-20 top-40 -z-10 h-72 w-72 animate-drift rounded-full bg-azul/30 blur-3xl" />
        <div className="absolute right-10 top-10 -z-10 h-64 w-64 animate-drift rounded-full bg-dourado/20 blur-3xl [animation-delay:3s]" />
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0a1727]/70 backdrop-blur-lg">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
            <Logo light />
            <nav className="hidden gap-7 text-sm text-slate-200 lg:flex">{[["#funcionalidades", "Funcionalidades"], ["#ia", "TrilhaJus IA"], ["#planos", "Planos"], ["#seguranca", "Segurança"], ["#faq", "Dúvidas"]].map(([h, l]) => <a key={h} href={h} className="transition hover:text-dourado">{l}</a>)}</nav>
            <div className="flex items-center gap-3 text-sm"><Link href="/login" className="rounded-full border border-white/40 px-5 py-2 transition hover:bg-white/10">Entrar</Link><Link href="/cadastro" className="hidden rounded-full bg-dourado px-5 py-2 font-semibold text-marinho transition hover:brightness-110 sm:block">Comece agora</Link></div>
          </div>
        </header>
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-16 lg:grid-cols-2">
          <div className="animate-fadeUp">
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-dourado"><Rocket size={16} />A plataforma completa para a advocacia</span>
            <h1 className="mt-6 text-6xl font-extrabold tracking-tight sm:text-7xl">Trilha<span className="gold-text">Jus</span></h1>
            <p className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">Inteligência que transforma a prática jurídica.</p>
            <p className="mt-5 max-w-lg text-lg text-slate-300">Gestão completa, inteligência artificial e automação para advogados e escritórios de advocacia.</p>
            <div className="mt-8 flex flex-wrap gap-4"><Link href="/cadastro" className="btn-gold"><Rocket size={18} />Comece agora<ArrowRight size={18} /></Link><a href="#funcionalidades" className="inline-flex items-center gap-3 font-medium"><span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-dourado transition hover:bg-dourado/20">▶</span>Conheça a plataforma</a></div>
          </div>
          <div className="relative mx-auto h-[420px] w-full max-w-xl sm:h-[480px]">
            <div className="absolute left-1/4 top-1/3 h-56 w-56 -translate-x-1/2 rounded-full bg-azul/40 blur-3xl" />
            <img src="/images/hero/notebook-dashboard.png" alt="Painel do TrilhaJus" className="absolute -right-10 top-1/2 w-[115%] max-w-none -translate-y-1/2 animate-float drop-shadow-[0_30px_50px_rgba(0,0,0,.6)]" />
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-14 max-w-6xl px-5">
        <div className="grid gap-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl sm:grid-cols-2 lg:grid-cols-5">
          {DESTAQUES.map(([I, t, d], i) => <Reveal key={t} delay={i * 80}><div className="flex gap-3"><I className="shrink-0 text-dourado" size={32} /><div><b className="text-sm text-marinho">{t}</b><p className="text-xs text-slate-500">{d}</p></div></div></Reveal>)}
        </div>
      </section>

      <section id="funcionalidades" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
        <Reveal><h2 className="text-center text-4xl font-bold text-marinho">Tudo o que você precisa <span className="text-dourado">em um só lugar</span></h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">Os módulos estão sendo entregues por fases, e este é o conjunto planejado para a plataforma.</p></Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FUNC.map(([I, t, d], i) => <Reveal key={t} delay={(i % 3) * 100}><div className="group h-full rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-dourado hover:shadow-xl hover:shadow-dourado/10">
            <div className="mb-4 inline-flex rounded-xl bg-marinho p-3 text-dourado transition group-hover:scale-110"><I size={22} /></div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-slate-600">{d}</p></div></Reveal>)}
        </div>
      </section>

      <section id="ia" className="relative mx-auto mb-24 max-w-6xl scroll-mt-20 overflow-hidden rounded-3xl bg-[linear-gradient(120deg,#0a1727,#13376a)] p-8 text-white sm:p-12">
        <div className="grid-bg absolute inset-0 opacity-60" />
        <div className="relative grid items-center gap-8 md:grid-cols-2">
          <Reveal><img src="/images/ia/chip-ia.png" alt="" className="mb-4 h-20 w-20 animate-float" />
            <h2 className="text-4xl font-bold">Trilha<span className="gold-text">Jus</span> IA</h2>
            <p className="mt-3 text-slate-200">Seu copiloto jurídico para resumir autos, pesquisar fundamentos e redigir minutas.</p>
            <ul className="mt-5 space-y-2 text-sm">{["Toda peça é minuta sujeita à revisão do advogado", "Nunca protocola nada automaticamente", "Prazos sugeridos exigem validação humana", "Fontes indicadas, e sem inventar jurisprudência"].map((i) => <li key={i} className="flex gap-2"><Check className="shrink-0 text-dourado" size={18} />{i}</li>)}</ul>
            <p className="mt-5 text-xs text-slate-400">Em desenvolvimento. Depende de chave de API de provedor de IA.</p></Reveal>
          <img src="/images/ia/cerebro-neural.png" alt="Rede neural" className="mx-auto w-full max-w-md animate-float-slow drop-shadow-[0_0_40px_rgba(37,99,235,.6)]" />
        </div>
      </section>

      <section className="bg-cinza py-24"><div className="mx-auto max-w-6xl px-5">
        <Reveal><h2 className="text-center text-4xl font-bold">Como <span className="text-dourado">funciona</span></h2></Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">{PASSOS.map(([t, d], i) => <Reveal key={t} delay={i * 120}><div className="relative h-full rounded-2xl bg-white p-7 shadow-sm"><span className="absolute -top-5 left-6 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-dourado to-[#e3c27c] font-bold text-marinho shadow-lg">{i + 1}</span><h3 className="mt-3 font-semibold">{t}</h3><p className="mt-2 text-sm text-slate-600">{d}</p></div></Reveal>)}</div>
      </div></section>

      <section id="planos" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
        <Reveal><h2 className="text-center text-4xl font-bold">Planos para cada <span className="text-dourado">tamanho de escritório</span></h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">Valores e limites ainda em definição, e serão configuráveis no painel administrativo.</p></Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((p, i) => <Reveal key={p.code} delay={i * 100}><div className={`relative flex h-full flex-col rounded-2xl p-7 transition duration-300 hover:-translate-y-1 ${p.featured ? "bg-gradient-to-b from-marinho to-[#13376a] text-white shadow-2xl ring-2 ring-dourado" : "border border-slate-200 bg-white hover:shadow-xl"}`}>
            {p.featured && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-dourado px-3 py-1 text-xs font-bold text-marinho">Para escritórios em crescimento</span>}
            <h3 className="text-xl font-bold">{p.name}</h3><p className={`text-sm ${p.featured ? "text-slate-300" : "text-slate-500"}`}>{p.target}</p>
            <div className="my-5 text-2xl font-extrabold">{p.priceLabel}</div>
            <ul className="mb-6 flex-1 space-y-2 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2"><Check className="shrink-0 text-dourado" size={18} />{f}</li>)}</ul>
            <Link href="/cadastro" className={`rounded-full py-2.5 text-center text-sm font-semibold transition ${p.featured ? "bg-dourado text-marinho hover:brightness-110" : "bg-marinho text-white hover:bg-azul"}`}>Começar</Link></div></Reveal>)}
        </div>
      </section>

      <section id="seguranca" className="scroll-mt-20 bg-marinho py-24 text-white"><div className="mx-auto max-w-6xl px-5">
        <Reveal><h2 className="text-center text-4xl font-bold">Sigilo e <span className="text-dourado">segurança</span> em primeiro lugar</h2></Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{SEG.map(([I, t, d], i) => <Reveal key={t} delay={i * 100}><div className="glass h-full rounded-2xl p-6 transition hover:bg-white/15"><I className="text-dourado" size={28} /><h3 className="mt-3 font-semibold">{t}</h3><p className="mt-1 text-sm text-slate-300">{d}</p></div></Reveal>)}</div>
      </div></section>

      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-24">
        <Reveal><h2 className="text-center text-4xl font-bold">Dúvidas <span className="text-dourado">frequentes</span></h2></Reveal>
        <div className="mt-10 space-y-3">{FAQ.map(([q, a]) => <details key={q} className="group rounded-xl border border-slate-200 bg-white p-5 open:shadow-md"><summary className="cursor-pointer list-none font-semibold marker:hidden">{q}</summary><p className="mt-2 text-sm text-slate-600">{a}</p></details>)}</div>
      </section>

      <section className="mx-auto mb-16 max-w-6xl px-5"><div className="rounded-3xl bg-gradient-to-r from-marinho to-[#13376a] p-10 text-center text-white">
        <h2 className="text-3xl font-bold">Pronto para transformar a sua prática jurídica?</h2>
        <Link href="/cadastro" className="btn-gold mt-6">Criar minha conta<ArrowRight size={18} /></Link></div></section>
      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">© TrilhaJus · Gestão Jurídica Inteligente · <Link href="/termos" className="hover:underline">Termos de Uso</Link> · <Link href="/privacidade" className="hover:underline">Privacidade</Link></footer>
    </div>
  );
}
