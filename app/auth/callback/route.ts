import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  let next = req.nextUrl.searchParams.get("next") ?? "/advogado/dashboard";
  if (!next.startsWith("/") || next.startsWith("//")) next = "/advogado/dashboard"; // evita open redirect
  if (code) { const { error } = await supabaseServer().auth.exchangeCodeForSession(code); if (!error) return NextResponse.redirect(new URL(next, req.url)); }
  return NextResponse.redirect(new URL("/login", req.url));
}
