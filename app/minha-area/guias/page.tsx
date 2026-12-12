import { PageHeader } from "@/components/ui/page-header";
import { requireCivil } from "@/lib/auth";
const ETAPAS = ["Petição inicial: quem pede algo à Justiça abre o processo.", "Citação: a outra parte é avisada e pode se defender.", "Contestação: a defesa da outra parte.", "Provas: audiência, perícia, documentos e testemunhas.", "Sentença: o juiz decide.", "Recurso: pedido para que uma instância superior reveja a decisão.", "Trânsito em julgado: não cabe mais recurso.", "Cumprimento: busca-se fazer valer o que foi decidido."];
const TERMOS: [string, string][] = [["Citação", "Comunicação oficial ao réu de que existe um processo contra ele, para que possa se defender."], ["Intimação", "Aviso a alguém sobre uma decisão ou ato do processo, ou para que faça algo."], ["Audiência", "Sessão em que o juiz, as partes e, às vezes, testemunhas se reúnem para tentar acordo ou produzir provas."], ["Perícia", "Exame técnico feito por um especialista nomeado pelo juiz (por exemplo, médico ou engenheiro)."], ["Liminar / tutela de urgência", "Decisão provisória, dada no início, quando há urgência, antes da decisão final."], ["Sentença", "Decisão do juiz que resolve o processo na primeira instância."], ["Recurso", "Pedido para que outro órgão, de instância superior, reveja uma decisão."], ["Trânsito em julgado", "Momento em que a decisão não pode mais ser contestada por recurso."], ["Cumprimento de sentença", "Fase em que se busca fazer valer o que a decisão determinou, como receber um valor."]];
export default async function Guias() {
  await requireCivil();
  return (
    <div className="space-y-6">
      <PageHeader titulo="Glossário e guias" subtitulo="Informação geral e simples. Cada caso é diferente: converse com o seu advogado ou a Defensoria Pública." />
      <section className="card"><h2 className="mb-3 font-semibold">Etapas comuns de um processo</h2><p className="mb-3 text-sm text-slate-500">A ordem e os nomes variam conforme o tipo de processo (cível, trabalhista, criminal, consumidor).</p><ol className="list-decimal space-y-1.5 pl-5 text-sm">{ETAPAS.map((e) => <li key={e}>{e}</li>)}</ol></section>
      <section className="grid gap-3 sm:grid-cols-2">{TERMOS.map(([t, d]) => <div key={t} className="card"><h3 className="font-semibold text-marinho">{t}</h3><p className="mt-1 text-sm text-slate-600">{d}</p></div>)}</section>
    </div>
  );
}
