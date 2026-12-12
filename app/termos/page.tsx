import type { Metadata } from "next";
import { PaginaLegal } from "@/components/legal/pagina-legal";
import { TERMOS } from "@/lib/legal";
export const metadata: Metadata = { title: "Termos de Uso — TrilhaJus" };
export default function Termos() { return <PaginaLegal titulo="Termos de Uso" secoes={TERMOS} />; }
