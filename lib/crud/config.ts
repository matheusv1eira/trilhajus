import type { Recurso } from "@/lib/features";
export type Opcao = { valor: string; rotulo: string };
export type TipoCampo = "texto" | "textarea" | "numero" | "dinheiro" | "data" | "datahora" | "select" | "relacao";
export type Campo = { nome: string; rotulo: string; tipo: TipoCampo; opcoes?: Opcao[]; relacao?: "client"; obrigatorio?: boolean; max?: number; mascara?: "cpfcnpj" };
export type Coluna = { nome: string; rotulo: string; tipo?: TipoCampo | "cpfcnpj"; opcoes?: Opcao[] };
/** set: "AGORA" grava a data/hora atual; null limpa o campo. */
export type Acao = { rotulo: string; set?: Record<string, string | null>; criar?: { model: "task"; dados: Record<string, string> }; quando: { campo: string; vazio?: boolean; igual?: string } };
export type Modulo = { chave: string; titulo: string; singular: string; dica: string; model: string; recurso: Recurso; permLer: string; permEscrever: string; permExcluir?: string; campos: Campo[]; colunas: Coluna[]; busca: string[]; ordem: unknown; acoes?: Acao[]; vazio: string };
