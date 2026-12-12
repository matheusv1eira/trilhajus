import { LayoutDashboard, Scale, Users, Newspaper, AlarmClock, CalendarDays, CheckSquare, Sparkles, Search, FilePenLine, ScanText, FolderOpen, FileSignature, Wallet, BarChart3, UsersRound, UserCog, CreditCard, BookOpen, LifeBuoy, Bell, UserRound, Home, Building2, ScrollText, Activity, type LucideIcon } from "lucide-react";
import type { Recurso } from "./features";
/** pronto=false → a página mostra "Em breve" com a etapa prevista (nunca dado falso). perm = permissão exigida (lib/permissions). */
export type NavItem = { label: string; href: string; icon: LucideIcon; desc: string; pronto: boolean; etapa?: number; perm?: string; recurso?: Recurso };
export type NavGroup = { titulo: string; itens: NavItem[] };
export const NAV_ADVOGADO: NavGroup[] = [
  { titulo: "Visão Geral", itens: [{ label: "Dashboard", href: "/advogado/dashboard", icon: LayoutDashboard, desc: "Indicadores reais do escritório.", pronto: true }] },
  { titulo: "Gestão Jurídica", itens: [
    { label: "Processos", href: "/advogado/dashboard/processos", recurso: "processos", icon: Scale, desc: "Consulta no DataJud e processos acompanhados.", pronto: true, perm: "cases:read" },
    { label: "Clientes", href: "/advogado/dashboard/clientes", recurso: "clientes", icon: Users, desc: "CRM jurídico: pessoas físicas e jurídicas, contatos e vínculos.", pronto: true, perm: "clients:read" },
    { label: "Publicações", href: "/advogado/dashboard/publicacoes", recurso: "publicacoes", icon: Newspaper, desc: "Caixa de entrada de publicações, com conversão em prazo ou tarefa.", pronto: true, perm: "cases:read" },
    { label: "Prazos", href: "/advogado/dashboard/prazos", recurso: "prazos", icon: AlarmClock, desc: "Controle de prazos com conferência obrigatória do advogado.", pronto: true, perm: "deadlines:read" },
    { label: "Agenda", href: "/advogado/dashboard/agenda", recurso: "agenda", icon: CalendarDays, desc: "Audiências, reuniões e compromissos.", pronto: true, perm: "agenda:read" },
    { label: "Tarefas", href: "/advogado/dashboard/tarefas", recurso: "tarefas", icon: CheckSquare, desc: "Quadro e lista de tarefas da equipe.", pronto: true, perm: "tasks:read" }] },
  { titulo: "TrilhaJus IA", itens: [
    { label: "Assistente Jurídico", href: "/advogado/dashboard/ia/assistente", recurso: "ia.assistente", icon: Sparkles, desc: "Chat jurídico com IA gratuita.", pronto: true, perm: "ai:use" },
    { label: "Pesquisa Jurídica", href: "/advogado/dashboard/ia/pesquisa", recurso: "ia.pesquisa", icon: Search, desc: "Teses e fundamentos com alerta de conferência oficial.", pronto: true, perm: "ai:use" },
    { label: "Gerador de Petições", href: "/advogado/dashboard/ia/peticoes", recurso: "ia.peticoes", icon: FilePenLine, desc: "Minutas guiadas, com exportação em DOCX e PDF.", pronto: true, perm: "ai:use" },
    { label: "Análise de Processos", href: "/advogado/dashboard/ia/analise", recurso: "ia.analise", icon: ScanText, desc: "Resumo, riscos e próximos passos a partir de texto ou movimentações.", pronto: true, perm: "ai:use" }] },
  { titulo: "Operação e Financeiro", itens: [
    { label: "Documentos", href: "/advogado/dashboard/documentos", recurso: "documentos", icon: FolderOpen, desc: "Repositório por cliente, processo e modelos.", pronto: true, perm: "docs:read" },
    { label: "Contratos", href: "/advogado/dashboard/contratos", recurso: "contratos", icon: FileSignature, desc: "Contratos de honorários, vigência e modelos.", pronto: true, perm: "fin:read" },
    { label: "Financeiro", href: "/advogado/dashboard/financeiro", recurso: "financeiro", icon: Wallet, desc: "Honorários, despesas, parcelas e fluxo de caixa.", pronto: true, perm: "fin:read" },
    { label: "Relatórios", href: "/advogado/dashboard/relatorios", recurso: "relatorios", icon: BarChart3, desc: "Produtividade, carteira e desempenho financeiro.", pronto: true, perm: "fin:read" }] },
  { titulo: "Administração", itens: [
    { label: "Equipe", href: "/advogado/dashboard/equipe", recurso: "equipe", icon: UsersRound, desc: "Membros, cargos, convites e registro de atividades.", pronto: true, perm: "team:read" },
    { label: "Perfil e Escritório", href: "/advogado/dashboard/perfil", icon: UserCog, desc: "Seus dados, OAB e dados do escritório.", pronto: true },
    { label: "Planos e Assinatura", href: "/advogado/dashboard/planos", icon: CreditCard, desc: "Plano atual e recursos liberados.", pronto: true }] },
];
export const NAV_CIVIL: NavGroup[] = [
  { titulo: "Início", itens: [{ label: "Painel", href: "/minha-area", icon: Home, desc: "Resumo dos seus processos.", pronto: true }] },
  { titulo: "Meus Processos", itens: [
    { label: "Consultar e Acompanhar", href: "/minha-area/processos", icon: Scale, desc: "Consulta oficial pelo número do processo.", pronto: true },
    { label: "Glossário e Guias", href: "/minha-area/guias", icon: BookOpen, desc: "Termos e etapas explicados sem juridiquês.", pronto: true }] },
  { titulo: "Atendimento e Documentos", itens: [
    { label: "Assistente TrilhaJus", href: "/minha-area/assistente", icon: LifeBuoy, desc: "Tire dúvidas em linguagem simples.", pronto: true },
    { label: "Meus Documentos", href: "/minha-area/documentos", icon: FolderOpen, desc: "Guarde e organize seus arquivos em um só lugar.", pronto: true },
    { label: "Lembretes e Datas", href: "/minha-area/lembretes", icon: Bell, desc: "Audiências, perícias e prazos informados pelo seu advogado.", pronto: true }] },
  { titulo: "Conta", itens: [{ label: "Meu Perfil", href: "/minha-area/perfil", icon: UserRound, desc: "Nome, telefone, senha e privacidade.", pronto: true }] },
];
export const NAV_ADMIN: NavGroup[] = [{ titulo: "Plataforma", itens: [
  { label: "Visão geral", href: "/admin", icon: LayoutDashboard, desc: "Indicadores da plataforma.", pronto: true },
  { label: "Escritórios", href: "/admin/escritorios", icon: Building2, desc: "Busca, plano e vencimentos.", pronto: true },
  { label: "Planos", href: "/admin/planos", icon: CreditCard, desc: "Preço e recursos de cada plano.", pronto: true },
  { label: "Auditoria", href: "/admin/auditoria", icon: ScrollText, desc: "Ações administrativas registradas.", pronto: true },
  { label: "Sistema", href: "/admin/sistema", icon: Activity, desc: "Integrações e saúde do sistema.", pronto: true },
  { label: "Administradores", href: "/admin/administradores", icon: UserCog, desc: "Quem administra a plataforma.", pronto: true }] }];
export const todosItens = [...NAV_ADVOGADO, ...NAV_CIVIL, ...NAV_ADMIN].flatMap((g) => g.itens);
