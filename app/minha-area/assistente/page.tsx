import { ChatIA } from "@/components/features/ia/chat-ia";
import { PageHeader } from "@/components/ui/page-header";
import { requireCivil } from "@/lib/auth";
export default async function Assistente() {
  await requireCivil();
  return (<><PageHeader titulo="Assistente TrilhaJus" subtitulo="Tire dúvidas em linguagem simples. Não substitui um advogado." /><ChatIA civil persistir /></>);
}
