import { PageHeader } from "@/components/ui/page-header";
import { requirePlatformAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
export default async function Administradores() {
  const eu = await requirePlatformAdmin();
  const admins = await prisma.platformAdmin.findMany({ orderBy: { createdAt: "asc" } });
  return (
    <div className="space-y-4"><PageHeader titulo="Administradores" subtitulo="Quem pode entrar neste painel." />
      <ul className="card divide-y divide-slate-100">{admins.map((a) => <li key={a.id} className="flex justify-between py-2.5 text-sm"><span>{a.email}{a.id === eu.id && <b className="ml-2 text-dourado">(você)</b>}</span><span className="text-slate-500">desde {a.createdAt.toLocaleDateString("pt-BR")}</span></li>)}</ul>
      <div className="card text-sm text-slate-600"><b>Como adicionar ou remover um administrador:</b> por segurança, não há tela para isso. Crie o usuário em Supabase → Authentication → Add user (e-mail e senha, confirmado) e rode <code>prisma/sql/criar-admin-plataforma.sql</code> com o e-mail dele. Para remover, use o comando de remoção do mesmo arquivo.</div></div>
  );
}
