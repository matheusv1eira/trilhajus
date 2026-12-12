import { CrudPagina } from "@/components/crud/crud-pagina";
import { CalendarioMes } from "@/components/features/agenda/calendario-mes";
import { requireRecurso } from "@/lib/auth";
import { forOffice } from "@/lib/db";
export default async function Agenda({ searchParams }: { searchParams: { mes?: string } }) {
  const ctx = await requireRecurso("agenda", "agenda:read");
  const bruto = /^\d{4}-(0[1-9]|1[0-2])$/.test(searchParams.mes ?? "") ? searchParams.mes! : new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 7);
  const [ano, mes] = bruto.split("-").map(Number);
  const eventos = await forOffice(ctx.officeId).appointment.findMany({ where: { startsAt: { gte: new Date(Date.UTC(ano, mes - 1, 1, 3)), lt: new Date(Date.UTC(ano, mes, 1, 3)) } }, orderBy: { startsAt: "asc" }, take: 500 });
  return <CrudPagina chave="agenda" topo={<CalendarioMes ano={ano} mes={mes} eventos={JSON.parse(JSON.stringify(eventos))} />} />;
}
