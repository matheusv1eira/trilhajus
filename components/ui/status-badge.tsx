const T = { neutro: "bg-slate-100 text-slate-700", ok: "bg-green-100 text-verde", alerta: "bg-amber-100 text-amber-800", erro: "bg-red-100 text-red-700", info: "bg-blue-100 text-azul" } as const;
export function StatusBadge({ tom = "neutro", children }: { tom?: keyof typeof T; children: React.ReactNode }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${T[tom]}`}>{children}</span>;
}
