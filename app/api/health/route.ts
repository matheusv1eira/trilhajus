import { NextResponse } from "next/server";
/** Verificação de disponibilidade para monitoramento. Não expõe nenhum detalhe interno. */
export function GET() { return NextResponse.json({ ok: true }); }
