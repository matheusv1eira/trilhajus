"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Sparkles, Lock } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { ChatIA } from "./chat-ia";
/** Botão de chat da IA disponível em todas as telas do advogado. Sem plano, leva à página de planos. */
export function ChatFlutuante({ liberado }: { liberado: boolean }) {
  const [aberto, setAberto] = useState(false);
  const path = usePathname();
  if (path.endsWith("/ia/assistente")) return null; // a própria página já é o chat
  const cls = "fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-dourado to-[#e3c27c] text-marinho shadow-xl shadow-dourado/40 transition hover:scale-105";
  if (!liberado) return <Link href="/advogado/dashboard/planos?bloqueado=ia.assistente" className={cls} aria-label="Chat de IA (requer plano)"><Lock size={22} /></Link>;
  return (<>
    <button onClick={() => setAberto(true)} className={cls} aria-label="Abrir chat de IA"><Sparkles size={24} /></button>
    <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo="TrilhaJus IA" lado="direita">{aberto && <ChatIA persistir />}</Modal>
  </>);
}
