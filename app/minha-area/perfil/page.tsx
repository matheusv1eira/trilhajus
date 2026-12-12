import { PerfilCivilForms } from "@/components/features/civil/perfil-civil-forms";
import { PageHeader } from "@/components/ui/page-header";
import { requireCivil } from "@/lib/auth";
export default async function Perfil() {
  const c = await requireCivil();
  return (<><PageHeader titulo="Meu perfil" subtitulo="Seus dados, senha e privacidade." /><PerfilCivilForms nome={c.name} email={c.email} telefone={c.phone ?? ""} /></>);
}
