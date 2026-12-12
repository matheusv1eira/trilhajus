export type Coluna<T> = { chave: string; titulo: string; render?: (l: T) => React.ReactNode };
export function DataTable<T extends { id: string }>({ colunas, linhas, vazio }: { colunas: Coluna<T>[]; linhas: T[]; vazio: React.ReactNode }) {
  if (!linhas.length) return <>{vazio}</>;
  return (<div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full text-left text-sm"><thead className="bg-cinza text-xs uppercase text-slate-500"><tr>{colunas.map((c) => <th key={c.chave} className="px-4 py-3 font-medium">{c.titulo}</th>)}</tr></thead>
    <tbody>{linhas.map((l) => <tr key={l.id} className="border-t border-slate-100 hover:bg-cinza/60">{colunas.map((c) => <td key={c.chave} className="px-4 py-3">{c.render ? c.render(l) : String((l as Record<string, unknown>)[c.chave] ?? "—")}</td>)}</tr>)}</tbody></table></div>);
}
