import { ChatIA } from "@/components/features/ia/chat-ia";
import { PageHeader } from "@/components/ui/page-header";
import { requireRecurso } from "@/lib/auth";
export default async function Assistente() {
  await requireRecurso("ia.assistente", "ai:use");
  return (<><PageHeader titulo="Assistente Jurídico" subtitulo="IA gratuita para apoio à pesquisa e redação. Tudo é minuta sujeita à sua revisão." /><ChatIA persistir /></>);
}
