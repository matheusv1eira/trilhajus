import type { Metadata } from "next";
import { PaginaLegal } from "@/components/legal/pagina-legal";
import { PRIVACIDADE } from "@/lib/legal";
export const metadata: Metadata = { title: "Política de Privacidade — TrilhaJus" };
export default function Privacidade() { return <PaginaLegal titulo="Política de Privacidade" secoes={PRIVACIDADE} />; }
