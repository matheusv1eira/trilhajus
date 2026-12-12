// Vitrine pública. Valores e limites REAIS ficam na tabela Plan (configuráveis); aqui só o texto de apresentação.
// Preços "A definir": nenhum valor comercial foi decidido ainda. Edite priceLabel quando definir.
export type PlanCard = { code: string; name: string; target: string; priceLabel: string; features: string[]; featured?: boolean };
export const PLANS: PlanCard[] = [
  { code: "START", name: "Start", target: "Advogado autônomo", priceLabel: "A definir", features: ["Clientes e processos", "Prazos, agenda e tarefas", "Biblioteca de documentos", "Perfis de acesso"] },
  { code: "PRO", name: "Pro", target: "Escritórios em crescimento", priceLabel: "A definir", featured: true, features: ["Tudo do Start", "TrilhaJus IA (chat e análise)", "Gerador de petições", "Equipe com múltiplos usuários"] },
  { code: "PREMIUM", name: "Premium", target: "Escritórios estruturados", priceLabel: "A definir", features: ["Tudo do Pro", "Pesquisa jurídica e agentes", "Financeiro e contratos", "Portal do cliente"] },
  { code: "ENTERPRISE", name: "Enterprise", target: "Grandes operações", priceLabel: "Sob consulta", features: ["Tudo do Premium", "Limites sob medida", "Suporte dedicado", "Implantação assistida"] },
];
