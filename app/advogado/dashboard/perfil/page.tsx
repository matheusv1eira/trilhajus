import { PerfilForms } from "@/components/features/perfil/perfil-forms";
import { PageHeader } from "@/components/ui/page-header";
import { requireLawyer } from "@/lib/auth";
import { prisma } from "@/lib/db";
export default async function Perfil() {
  const ctx = await requireLawyer();
  const [u, o] = await Promise.all([prisma.user.findUnique({ where: { id: ctx.id } }), prisma.office.findUnique({ where: { id: ctx.officeId } })]);
  return (<><PageHeader titulo="Perfil e escritório" subtitulo={u?.email} /><PerfilForms nome={u?.name ?? ""} telefone={u?.phone ?? ""} oab={u?.oab ?? ""} escritorio={o?.name ?? ""} admin={ctx.role === "ADMIN"} /></>);
}
