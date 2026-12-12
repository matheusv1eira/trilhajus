export const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];
export type Oab = { numero: string; uf: string };
/** Aceita “PE 858474”, “858474/PE”, “OAB/PE 858.474”, “pe-858474”, “858474PE”, “12345A PE”. Exige UF válida. */
export function parseOab(entrada: string | null | undefined): Oab | null {
  if (!entrada) return null;
  const t = entrada.toUpperCase().replace(/OAB/g, " ").replace(/\./g, "").replace(/[-/\\_,]/g, " ").replace(/\s+/g, " ").trim();
  const candidatos: [string, string][] = [];
  const a = t.match(/^([A-Z]{2})\s*(\d{1,7}[A-Z]?)$/); if (a) candidatos.push([a[1], a[2]]);
  const b = t.match(/^(\d{1,7}[A-Z]?)\s*([A-Z]{2})$/); if (b) candidatos.push([b[2], b[1]]);
  for (const [uf, num] of candidatos) {
    const numero = num.replace(/^0+/, "");
    if (UFS.includes(uf) && /^\d/.test(numero)) return { numero, uf };
  }
  return null;
}
export const formatarOab = (o: Oab | null) => (o ? `${o.uf} ${o.numero}` : null);
