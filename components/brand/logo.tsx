export function LogoIcon({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-label="TrilhaJus">
      <rect width="48" height="48" rx="11" fill="#10243A" />
      <path d="M14 34V14h20M24 14v20" stroke="#C9A45C" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="34" cy="34" r="3.5" fill="#2563EB" />
    </svg>
  );
}
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoIcon />
      <div className="leading-tight">
        <div className={`text-lg font-bold ${light ? "text-white" : "text-marinho"}`}>Trilha<span className="text-dourado">Jus</span></div>
        <div className={`text-[10px] uppercase tracking-wider ${light ? "text-slate-300" : "text-slate-500"}`}>Gestão Jurídica Inteligente</div>
      </div>
    </div>
  );
}
