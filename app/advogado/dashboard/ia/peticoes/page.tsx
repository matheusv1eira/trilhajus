import { FerramentaIA } from "@/components/features/ia/ferramenta-ia";
import { PageHeader } from "@/components/ui/page-header";
import { redigirPeticao } from "@/lib/actions/ia-ferramentas";
import { requireRecurso } from "@/lib/auth";
export const maxDuration = 60;
const TIPOS = ["Petição inicial", "Contestação", "Réplica", "Impugnação", "Recurso de apelação", "Agravo de instrumento", "Embargos de declaração", "Contrarrazões", "Manifestação", "Cumprimento de sentença", "Notificação extrajudicial", "Parecer jurídico", "Contrato", "Procuração"].map((t) => ({ valor: t, rotulo: t }));
export default async function Peticoes() {
  await requireRecurso("ia.peticoes", "ai:use");
  return (<><PageHeader titulo="Gerador de Petições" subtitulo="Informe partes, fatos e pedidos; a IA redige uma MINUTA para sua revisão. Nada é protocolado." />
    <FerramentaIA acao={redigirPeticao} botao="Gerar minuta" arquivo="minuta-trilhajus" campos={[{ nome: "tipo", rotulo: "Tipo de peça", tipo: "select", opcoes: TIPOS }, { nome: "partes", rotulo: "Partes (use iniciais ou dados que possa compartilhar)", tipo: "textarea", linhas: 3, obrigatorio: true }, { nome: "fatos", rotulo: "Fatos", tipo: "textarea", linhas: 8, obrigatorio: true }, { nome: "pedidos", rotulo: "Pedidos", tipo: "textarea", linhas: 4, obrigatorio: true }, { nome: "fundamentos", rotulo: "Fundamentos que pretende usar (opcional)", tipo: "textarea", linhas: 3 }]} /></>);
}
