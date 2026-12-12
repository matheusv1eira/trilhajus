/** Barras horizontais simples (sem biblioteca de gráficos). */
export function Barras({ itens, fmt = (n: number) => String(n), cor = "bg-azul" }: { itens: [string, number][]; fmt?: (n: number) => string; cor?: string }) {
  const max = Math.max(1, ...itens.map((i) => i[1]));
  return !itens.length ? <p className="text-sm text-slate-500">Sem dados.</p> : <ul className="space-y-2">{itens.map(([k, v]) => <li key={k} className="text-sm"><div className="flex justify-between"><span>{k}</span><b>{fmt(v)}</b></div><div className="mt-1 h-2 rounded bg-cinza"><div className={`h-2 rounded ${cor}`} style={{ width: `${(v / max) * 100}%` }} /></div></li>)}</ul>;
}
