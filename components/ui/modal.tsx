"use client";
import { useEffect } from "react";
import { X } from "lucide-react";
/** Modal central ou SlideOver lateral (lado="direita"). Fecha com Esc ou clique no fundo. */
export function Modal({ aberto, aoFechar, titulo, lado, children }: { aberto: boolean; aoFechar: () => void; titulo: string; lado?: "direita"; children: React.ReactNode }) {
  useEffect(() => { if (!aberto) return; const f = (e: KeyboardEvent) => e.key === "Escape" && aoFechar(); window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, [aberto, aoFechar]);
  if (!aberto) return null;
  return (<div className="fixed inset-0 z-50 flex bg-black/40" onClick={aoFechar} role="dialog" aria-modal="true" aria-label={titulo}>
    <div onClick={(e) => e.stopPropagation()} className={lado ? "ml-auto h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl" : "m-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"}>
      <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">{titulo}</h2><button onClick={aoFechar} aria-label="Fechar" className="rounded p-1 hover:bg-cinza"><X size={18} /></button></div>{children}</div></div>);
}
