export function PageHeader({ titulo, subtitulo, acoes }: { titulo: string; subtitulo?: string; acoes?: React.ReactNode }) {
  return (<div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold text-marinho">{titulo}</h1>{subtitulo && <p className="text-sm text-slate-500">{subtitulo}</p>}</div>{acoes && <div className="flex gap-2">{acoes}</div>}</div>);
}
