import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
const PUBLIC = ["/login", "/cadastro", "/esqueci-senha", "/auth/callback", "/images", "/admin/login", "/termos", "/privacidade", "/api/health"];
const opcoes = (o: CookieOptions): CookieOptions => ({ ...o, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
export async function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  if (p.startsWith("/_next/image")) return new NextResponse("Not found", { status: 404 }); // otimizador de imagens não é usado
  if (p === "/" || PUBLIC.some((x) => p.startsWith(x))) return NextResponse.next(); // páginas públicas: sem chamada ao Supabase
  let res = NextResponse.next({ request: req });
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, opcoes(options)));
      },
    },
  });
  const { data: { user } } = await sb.auth.getUser(); // valida o token no servidor do Supabase
  if (!user) return NextResponse.redirect(new URL(p.startsWith("/admin") ? "/admin/login" : "/login", req.url));
  return res;
}
export const config = { matcher: ["/((?!_next/static|favicon.ico|icon.svg|robots.txt).*)"] };
