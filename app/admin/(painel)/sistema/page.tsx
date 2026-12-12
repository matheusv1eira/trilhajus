import { CheckCircle2, XCircle } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { requirePlatformAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { modelos } from "@/lib/ia/gemini";
import { provedoresConfigurados } from "@/lib/ia/provedores";
// Mostra SE cada integração está configurada, nunca os valores (segredos não saem do servidor).
export default async function Sistema() {
  await requirePlatformAdmin();
  const t0 = Date.now(); let banco = true; try { await prisma.office.count(); } catch { banco = false; } const ms = Date.now() - t0;
  const env = (k: string) => !!process.env[k];
  const itens: [string, boolean, string][] = [["Banco de dados (Prisma/Supabase)", banco, banco ? `respondeu em ${ms} ms` : "sem resposta"], ["Supabase Auth (URL e chave pública)", env("NEXT_PUBLIC_SUPABASE_URL") && env("NEXT_PUBLIC_SUPABASE_ANON_KEY"), "login e e-mails de confirmação"], ["DataJud (DATAJUD_API_KEY)", env("DATAJUD_API_KEY"), "consulta de processos"], ["IA (Gemini e/ou alternativos)", provedoresConfigurados().length > 0, `ordem: ${provedoresConfigurados().join(" → ")} · modelos Gemini: ${modelos().join(", ")}`], ["Armazenamento (SUPABASE_SERVICE_ROLE_KEY)", env("SUPABASE_SERVICE_ROLE_KEY"), "documentos dos escritórios"], ["URL do site (NEXT_PUBLIC_SITE_URL)", env("NEXT_PUBLIC_SITE_URL"), process.env.NEXT_PUBLIC_SITE_URL ?? "não definida"]];
  return (
    <div className="space-y-4"><PageHeader titulo="Sistema" subtitulo="Estado das integrações. Valores secretos nunca são exibidos." />
      <ul className="card divide-y divide-slate-100">{itens.map(([n, ok, d]) => <li key={n} className="flex items-center justify-between gap-3 py-3 text-sm"><span className="flex items-center gap-2">{ok ? <CheckCircle2 size={18} className="text-verde" /> : <XCircle size={18} className="text-red-500" />}{n}</span><span className="text-slate-500">{ok ? d : "não configurado"}</span></li>)}</ul>
      <p className="text-sm text-slate-500">Ambiente: <b>{process.env.NODE_ENV}</b> · Node {process.version}. Faltando algo? Edite o <code>.env</code> (ou as variáveis da hospedagem) e reinicie.</p></div>
  );
}
