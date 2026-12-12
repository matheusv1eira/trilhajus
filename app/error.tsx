"use client";
// Mensagem genérica: nunca exibe detalhes técnicos ao usuário (item 12 do checklist de segurança).
export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (<div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center"><h1 className="text-xl font-semibold">Algo deu errado</h1><p className="max-w-md text-sm text-slate-500">Não foi possível concluir esta ação. Tente novamente; se continuar, avise o suporte.</p><button onClick={reset} className="btn">Tentar novamente</button></div>);
}
