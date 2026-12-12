/** Recursos que um plano pode liberar. A lista de recursos de CADA plano fica no banco (Plan.limits.features), configurável sem deploy. */
export const RECURSOS = {
  processos: "Consulta e acompanhamento de processos", clientes: "Clientes (CRM)", publicacoes: "Publicações", prazos: "Prazos", agenda: "Agenda", tarefas: "Tarefas",
  "ia.assistente": "Assistente Jurídico (IA)", "ia.pesquisa": "Pesquisa Jurídica", "ia.peticoes": "Gerador de Petições", "ia.analise": "Análise de Processos",
  documentos: "Documentos", contratos: "Contratos", financeiro: "Financeiro", relatorios: "Relatórios", equipe: "Equipe e convites",
} as const;
export type Recurso = keyof typeof RECURSOS;
