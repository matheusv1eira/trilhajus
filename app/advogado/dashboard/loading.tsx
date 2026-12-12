import { Skeleton } from "@/components/ui/skeleton";
export default function Carregando() { return (<div className="space-y-4" aria-busy="true"><Skeleton className="h-8 w-64" /><div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div><Skeleton className="h-64" /></div>); }
