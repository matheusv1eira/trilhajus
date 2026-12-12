"use server";
import "@/lib/net";
import { planoDoEscritorio } from "@/lib/plano";
import { temRecurso } from "@/lib/plano-regras";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { supabaseServer } from "@/lib/supabase/server";
import { portalOficial } from "@/lib/portais";
import { avisoArea, formatarCnj, limpar, tribunalDe, validarCnj } from "@/lib/cnj";

export type Movimento = { nome: string; data: string; complementos?: string[] };
export type Instancia = { sistema?: string; formato?: string; grau: string; tribunal: string; classe: string; assuntos: string[]; orgao: string; ajuizamento: string | null; atualizado: string | null; sigilo: number; movimentos: Movimento[] };
export type Consulta = { portal?: { nome: string; url: string } | null; horaModo?: "escrito" | "utc"; erro?: string; aviso?: string; numero?: string; tribunalNome?: string; ramo?: string; instancias?: Instancia[] };

const hits = new Map<string, number[]>(); // limite simples por instância do servidor
const permitido = (uid: string, max: number) => { const n = Date.now(); const a = (hits.get(uid) ?? []).filter((t) => n - t < 60000); if (a.length >= max) return false; a.push(n); hits.set(uid, a); return true; };

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Até 3 tentativas (1 + 2 retries) com backoff; respeita Retry-After (máx. 5 s). */
async function fetchDataJud(alias: string, key: string, d: string): Promise<{ j?: any; erro?: string; status?: number }> {
  let ultimo = "rede";
  for (const wait of [0, 1200, 3000]) {
    if (wait) await espera(wait);
    try {
      const r = await fetch(`https://api-publica.datajud.cnj.jus.br/${alias}/_search`, { method: "POST", headers: { Authorization: `APIKey ${key}`, "Content-Type": "application/json", Accept: "application/json", "User-Agent": "TrilhaJus/1.0" }, body: JSON.stringify({ query: { match: { numeroProcesso: d } }, size: 5 }), signal: AbortSignal.timeout(12000), cache: "no-store" });
      if (r.status === 401 || r.status === 403) return { erro: "chave", status: r.status };
      if (r.status === 429 || r.status >= 500) { ultimo = "congestionado"; const ra = Number(r.headers.get("retry-after")); if (ra > 0 && ra <= 5) await espera(ra * 1000); continue; }
      if (!r.ok) return { erro: `http${r.status}` };
      return { j: await r.json() };
    } catch (e: any) { ultimo = e?.name === "TimeoutError" ? "timeout" : `rede:${e?.cause?.code ?? e?.name ?? "?"}`; }
  }
  return { erro: ultimo };
}
const dev = process.env.NODE_ENV !== "production"; // detalhes técnicos só fora de produção
const MSG: Record<string, string> = { chave: dev ? "Chave do DataJud recusada. O CNJ pode ter trocado a chave pública; atualize DATAJUD_API_KEY." : "Consulta indisponível no momento. Tente novamente mais tarde.", congestionado: "O servidor do tribunal está congestionado no momento. Tente novamente em alguns minutos.", timeout: "O DataJud demorou demais para responder. Tente novamente em instantes." };

async function buscar(numero: string, area = ""): Promise<Consulta> {
  const d = limpar(numero);
  if (!validarCnj(d)) return { erro: "Número inválido. Confira os 20 dígitos (formato NNNNNNN-DD.AAAA.J.TR.OOOO)." };
  const t = tribunalDe(d);
  if (!t) return { erro: "Este tribunal não consta da API pública do DataJud (ex.: STF)." };
  const key = process.env.DATAJUD_API_KEY;
  if (!key) return { erro: dev ? "Consulta não configurada: defina DATAJUD_API_KEY (chave pública do CNJ)." : "Consulta indisponível no momento. Tente novamente mais tarde." };
  const cache = await prisma.processLookupCache.findUnique({ where: { cnj: d } }).catch(() => null);
  const aviso0 = avisoArea(area, d[13]);
  if (cache && Date.now() - +cache.fetchedAt < 10 * 60000) return { ...(cache.payload as Consulta), portal: portalOficial(d), horaModo: (process.env.DATAJUD_HORA === "utc" ? "utc" : "escrito") as "escrito" | "utc", aviso: aviso0 }; // consulta recente: sem ir ao CNJ
  const res = await fetchDataJud(t.alias, key, d);
  if (!res.j) {
    if (cache && res.erro !== "chave") return { ...(cache.payload as Consulta), aviso: `Servidor do CNJ indisponível; exibindo dados consultados em ${cache.fetchedAt.toLocaleString("pt-BR")}.` };
    const e = res.erro ?? "";
    if (e === "chave") return { erro: dev ? `Chave do DataJud recusada (HTTP ${res.status}). Copie a chave vigente em datajud-wiki.cnj.jus.br/api-publica/acesso, salve o .env, reinicie e rode "npm run diag".` : MSG.chave };
    return { erro: MSG[e] ?? (dev ? (e.startsWith("rede:") ? `Não foi possível conectar ao DataJud (${e.slice(5)}). Rode "npm run diag".` : `O DataJud retornou erro (${e}).`) : "Não foi possível consultar o DataJud agora. Tente novamente em instantes.") };
  }
  const j = res.j;
  const hs: any[] = j?.hits?.hits ?? [];
  const base = { numero: formatarCnj(d), tribunalNome: t.nome, ramo: t.ramo, aviso: avisoArea(area, d[13]), portal: portalOficial(d), horaModo: (process.env.DATAJUD_HORA === "utc" ? "utc" : "escrito") as "escrito" | "utc" };
  if (!hs.length) return { ...base, erro: "Nenhum registro encontrado. O processo pode ser sigiloso, muito recente ou ainda não constar na base pública." };
  const instancias: Instancia[] = hs.map(({ _source: s }) => ({
    sistema: s.sistema?.nome, formato: s.formato?.nome, grau: s.grau ?? "—", tribunal: s.tribunal ?? t.nome, classe: s.classe?.nome ?? "—", assuntos: (s.assuntos ?? []).map((a: any) => a?.nome).filter(Boolean),
    orgao: s.orgaoJulgador?.nome ?? "—", ajuizamento: s.dataAjuizamento ?? null, atualizado: s.dataHoraUltimaAtualizacao ?? null, sigilo: s.nivelSigilo ?? 0,
    movimentos: (s.movimentos ?? []).map((m: any) => ({ nome: m.nome, data: m.dataHora, complementos: (m.complementosTabelados ?? []).map((c: any) => c?.descricao || c?.nome).filter(Boolean) })).sort((a: Movimento, b: Movimento) => +new Date(b.data) - +new Date(a.data)).slice(0, 60),
  }));
  const resultado: Consulta = { numero: base.numero, tribunalNome: base.tribunalNome, ramo: base.ramo, instancias };
  if (instancias.every((i) => !i.sigilo)) await prisma.processLookupCache.upsert({ where: { cnj: d }, create: { cnj: d, tribunal: t.nome, payload: JSON.parse(JSON.stringify(resultado)) }, update: { tribunal: t.nome, payload: JSON.parse(JSON.stringify(resultado)), fetchedAt: new Date() } }).catch(() => null);
  return { ...resultado, aviso: base.aviso };
}
async function uid() { const { data: { user } } = await supabaseServer().auth.getUser(); return user?.id ?? null; }

/** Advogado: exige plano com "processos". Pessoa civil: gratuito. */
async function bloqueioPlano(id: string): Promise<string | null> {
  const u = await prisma.user.findFirst({ where: { id, active: true }, select: { officeId: true } });
  if (!u) return null;
  return temRecurso(await planoDoEscritorio(u.officeId), "processos") ? null : "O plano do seu escritório não inclui a consulta de processos.";
}
export async function consultarProcesso(input: { area: string; numero: string }): Promise<Consulta> {
  const id = await uid(); if (!id) return { erro: "Sessão expirada. Entre novamente." };
  { const b = await bloqueioPlano(id); if (b) return { erro: b }; }
  const p = z.object({ area: z.string().max(30), numero: z.string().max(40) }).safeParse(input);
  if (!p.success) return { erro: "Dados inválidos." };
  if (!permitido(id, 10)) return { erro: "Muitas consultas seguidas. Aguarde um minuto." };
  return buscar(p.data.numero, p.data.area);
}
export async function acompanharProcesso(numero: string): Promise<{ erro?: string; ok?: string }> {
  const id = await uid(); if (!id) return { erro: "Sessão expirada." };
  { const b = await bloqueioPlano(id); if (b) return { erro: b }; }
  if (!permitido(id, 10)) return { erro: "Muitas consultas seguidas. Aguarde um minuto." };
  const c = await buscar(String(numero).slice(0, 40));
  if (!c.instancias) return { erro: c.erro ?? "Não foi possível consultar." };
  const cnj = limpar(c.numero!);
  const u = await prisma.user.findUnique({ where: { id }, select: { officeId: true } });
  const snapshot = JSON.parse(JSON.stringify({ ...c, instancias: c.instancias.map((i) => ({ ...i, movimentos: i.movimentos.slice(0, 30) })), consultadoEm: new Date().toISOString() }));
  await prisma.trackedProcess.upsert({ where: { ownerId_cnj: { ownerId: id, cnj } }, create: { ownerId: id, officeId: u?.officeId ?? null, cnj, tribunal: c.tribunalNome!, snapshot }, update: { snapshot, tribunal: c.tribunalNome! } });
  revalidatePath("/", "layout");
  return { ok: "Processo salvo em Acompanhados com os dados reais do DataJud." };
}
export async function removerAcompanhamento(fd: FormData): Promise<void> {
  const id = await uid(); const tid = z.string().uuid().safeParse(fd.get("id"));
  if (!id || !tid.success) return;
  await prisma.trackedProcess.deleteMany({ where: { id: tid.data, ownerId: id } }); // só apaga o que é do próprio usuário
  revalidatePath("/", "layout");
}

/** Completa, no DataJud, os processos descobertos pela OAB (que chegam sem classe/movimentos). Poucos por vez, por causa do limite do CNJ. */
export async function atualizarDetalhes(limite = 4): Promise<{ erro?: string; atualizados?: number; pendentes?: number }> {
  const id = await uid(); if (!id) return { erro: "Sessão expirada." };
  { const b = await bloqueioPlano(id); if (b) return { erro: b }; }
  if (!permitido(id, 3)) return { erro: "Aguarde um minuto e tente de novo." };
  const todos = await prisma.trackedProcess.findMany({ where: { ownerId: id }, take: 500 });
  const pend = todos.filter((p) => !((p.snapshot as { instancias?: unknown[] } | null)?.instancias?.length));
  const t0 = Date.now(); let ok = 0;
  for (const p of pend.slice(0, Math.min(limite, 6))) {
    if (Date.now() - t0 > 40000) break; // respeita o limite de 60 s da rota
    const c = await buscar(formatarCnj(p.cnj));
    if (!c.instancias) continue;
    const ant = p.snapshot as { origem?: string; ultimaComunicacao?: unknown } | null;
    await prisma.trackedProcess.update({ where: { id: p.id }, data: { snapshot: JSON.parse(JSON.stringify({ ...c, instancias: c.instancias.map((i) => ({ ...i, movimentos: i.movimentos.slice(0, 30) })), consultadoEm: new Date().toISOString(), origem: ant?.origem, ultimaComunicacao: ant?.ultimaComunicacao })) } });
    ok++;
  }
  revalidatePath("/", "layout");
  return { atualizados: ok, pendentes: Math.max(0, pend.length - ok) };
}
