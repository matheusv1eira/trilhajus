import { requireRecurso } from "@/lib/auth";
import { forOffice } from "@/lib/db";
// Exportação CSV protegida (plano + permissão). Células que começam com = + - @ são neutralizadas (CSV injection).
const esc = (v: unknown) => { let s = v == null ? "" : v instanceof Date ? v.toISOString().slice(0, 10) : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
export async function GET(req: Request) {
  const ctx = await requireRecurso("relatorios", "fin:read");
  const db = forOffice(ctx.officeId) as any; const tipo = new URL(req.url).searchParams.get("tipo");
  let cab: string[], linhas: unknown[][];
  if (tipo === "financeiro") { cab = ["Vencimento", "Descrição", "Tipo", "Valor", "Situação", "Pago em"]; linhas = (await db.financialEntry.findMany({ orderBy: { dueDate: "desc" }, take: 5000 })).map((l: any) => [l.dueDate, l.description, l.type, l.amount, l.status, l.paidAt]); }
  else if (tipo === "clientes") { cab = ["Nome", "Tipo", "CPF/CNPJ", "E-mail", "Telefone"]; linhas = (await db.client.findMany({ orderBy: { name: "asc" }, take: 5000 })).map((c: any) => [c.name, c.type, c.document, c.email, c.phone]); }
  else return new Response("Tipo inválido", { status: 400 });
  return new Response("\ufeff" + [cab, ...linhas].map((l) => l.map(esc).join(";")).join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="trilhajus-${tipo}.csv"`, "Cache-Control": "no-store" } });
}
