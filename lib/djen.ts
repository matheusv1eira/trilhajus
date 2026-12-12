import "@/lib/net";
import { limpar, validarCnj } from "@/lib/cnj";
// DJEN (CNJ): API pública de consulta de comunicações processuais, sem chave. https://comunicaapi.pje.jus.br/api/v1/comunicacao
// Limites conhecidos: ~20 requisições por janela; pode recusar acessos de fora do Brasil.
const BASE = "https://comunicaapi.pje.jus.br/api/v1/comunicacao";
export type Comunicacao = { externalId: string; cnj: string | null; tribunal: string; orgao: string; tipo: string; classe: string; data: string; texto: string; link: string | null; advogados: { nome: string; oab: string; uf: string }[] };
export class DjenErro extends Error { constructor(public codigo: "limite" | "bloqueado" | "indisponivel", mensagem: string) { super(mensagem); } }
const pick = (o: any, ...ks: string[]) => { for (const k of ks) if (o?.[k] !== undefined && o[k] !== null && o[k] !== "") return o[k]; return undefined; };
export function dataIso(v: unknown): string | null {
  const s = String(v ?? ""); const a = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (a) return `${a[1]}-${a[2]}-${a[3]}`;
  const b = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/); return b ? `${b[3]}-${b[2]}-${b[1]}` : null;
}
/** Remove HTML (o texto é exibido como texto puro) preservando quebras de linha. */
export const semHtml = (s: string) => s.replace(/<(br|\/p|\/div|\/li)[^>]*>/gi, "\n").replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
/** Tolerante a variações de nomes de campo (snake_case e camelCase). Devolve null se não houver data. */
export function normalizarComunicacao(raw: any): Comunicacao | null {
  const data = dataIso(pick(raw, "data_disponibilizacao", "dataDisponibilizacao", "datadisponibilizacao"));
  if (!data) return null;
  const dig = limpar(String(pick(raw, "numero_processo", "numeroProcesso", "numeroprocessocommascara", "numero_processo_com_mascara") ?? ""));
  const tipo = String(pick(raw, "tipoComunicacao", "tipo_comunicacao", "tipoDocumento", "tipo_documento") ?? "Comunicação");
  const texto = semHtml(String(pick(raw, "texto", "inteiroTeor", "inteiro_teor") ?? ""));
  const idBruto = pick(raw, "id", "hash", "idComunicacao");
  const lista = (pick(raw, "destinatarioadvogados", "destinatarioAdvogados", "advogados") ?? []) as any[];
  const advogados = (Array.isArray(lista) ? lista : []).map((x) => { const a = x?.advogado ?? x; return { nome: String(pick(a, "nome") ?? ""), oab: String(pick(a, "numero_oab", "numeroOab", "oab") ?? ""), uf: String(pick(a, "uf_oab", "ufOab", "uf") ?? "") }; }).filter((a) => a.nome || a.oab);
  return {
    externalId: String(idBruto ?? `${dig || "sem-processo"}|${data}|${tipo}|${texto.slice(0, 40)}`).slice(0, 190),
    cnj: dig.length === 20 && validarCnj(dig) ? dig : null,
    tribunal: String(pick(raw, "siglaTribunal", "sigla_tribunal", "tribunal") ?? "").toUpperCase(),
    orgao: String(pick(raw, "nomeOrgao", "nome_orgao", "orgao") ?? ""), tipo, classe: String(pick(raw, "nomeClasse", "nome_classe") ?? ""),
    data, texto, link: ((l: unknown) => (typeof l === "string" && /^https:\/\//.test(l) ? l : null))(pick(raw, "link")), advogados,
  };
}
export const prioridadeSugerida = (c: Comunicacao) => (/intima|cita|prazo/i.test(`${c.tipo} ${c.texto.slice(0, 400)}`) ? "ALTA" : "MEDIA");
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));
export async function buscarPagina(p: { numeroOab: string; ufOab: string; inicio: string; fim: string; pagina: number }): Promise<{ count: number; items: unknown[] }> {
  const u = new URL(BASE);
  u.searchParams.set("numeroOab", p.numeroOab); u.searchParams.set("ufOab", p.ufOab); u.searchParams.set("dataDisponibilizacaoInicio", p.inicio); u.searchParams.set("dataDisponibilizacaoFim", p.fim); u.searchParams.set("pagina", String(p.pagina)); u.searchParams.set("itensPorPagina", "100");
  let r: Response;
  try { r = await fetch(u, { headers: { Accept: "application/json", "User-Agent": "TrilhaJus/1.0" }, signal: AbortSignal.timeout(20000), cache: "no-store" }); }
  catch { throw new DjenErro("indisponivel", "O serviço do CNJ não respondeu."); }
  if (r.status === 429) throw new DjenErro("limite", "O CNJ limitou as consultas.");
  if (r.status === 403 || r.status === 451) throw new DjenErro("bloqueado", "O CNJ recusou o acesso.");
  if (!r.ok) throw new DjenErro("indisponivel", `HTTP ${r.status}`);
  const j: any = await r.json().catch(() => null);
  const items = Array.isArray(j?.items) ? j.items : [];
  return { count: Number(j?.count ?? items.length), items };
}
/** Busca todas as páginas (até `maxPaginas`) com pausa entre elas, respeitando o limite do CNJ. */
export async function buscarPorOab(o: { numeroOab: string; ufOab: string; inicio: string; fim: string }, maxPaginas = 5): Promise<{ itens: Comunicacao[]; total: number; truncado: boolean }> {
  const itens: Comunicacao[] = []; let total = 0, vistos = 0;
  for (let pagina = 1; pagina <= maxPaginas; pagina++) {
    const r = await buscarPagina({ ...o, pagina }); total = r.count; vistos += r.items.length;
    for (const raw of r.items) { const c = normalizarComunicacao(raw); if (c) itens.push(c); }
    if (!r.items.length || r.items.length < 100 || vistos >= total) return { itens, total, truncado: false };
    await espera(700);
  }
  return { itens, total, truncado: vistos < total };
}
