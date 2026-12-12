import { FerramentaIA } from "@/components/features/ia/ferramenta-ia";
import { PageHeader } from "@/components/ui/page-header";
import { pesquisarJuridico } from "@/lib/actions/ia-ferramentas";
import { requireRecurso } from "@/lib/auth";
export const maxDuration = 60;
const AREAS = ["Civil", "Consumidor", "Trabalhista", "Previdenciário", "Penal", "Empresarial", "Tributário", "Família", "Imobiliário", "Administrativo", "Constitucional", "Processo Civil"].map((a) => ({ valor: a, rotulo: a }));
export default async function Pesquisa() {
  await requireRecurso("ia.pesquisa", "ai:use");
  return (<><PageHeader titulo="Pesquisa Jurídica" subtitulo="Apoio à pesquisa: pontos-chave, fundamentos a conferir e termos de busca. Não consulta bases de jurisprudência." />
    <FerramentaIA acao={pesquisarJuridico} botao="Pesquisar" campos={[{ nome: "area", rotulo: "Área", tipo: "select", opcoes: AREAS }, { nome: "tema", rotulo: "Tema ou pergunta", tipo: "textarea", obrigatorio: true, linhas: 5, placeholder: "Ex.: requisitos para tutela de urgência antecipada antecedente" }]}
      links={[{ rotulo: "STF — Jurisprudência", href: "https://jurisprudencia.stf.jus.br/" }, { rotulo: "STJ — SCON", href: "https://scon.stj.jus.br/SCON/" }, { rotulo: "TST — Jurisprudência", href: "https://jurisprudencia.tst.jus.br/" }, { rotulo: "Planalto — Legislação", href: "https://www.planalto.gov.br/legislacao" }]} /></>);
}
