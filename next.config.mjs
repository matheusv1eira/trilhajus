const antigas = { processos: "/advogado/dashboard/processos", clientes: "/advogado/dashboard/clientes", publicacoes: "/advogado/dashboard/publicacoes", prazos: "/advogado/dashboard/prazos", agenda: "/advogado/dashboard/agenda", tarefas: "/advogado/dashboard/tarefas", ia: "/advogado/dashboard/ia/assistente", pesquisa: "/advogado/dashboard/ia/pesquisa", peticoes: "/advogado/dashboard/ia/peticoes", analise: "/advogado/dashboard/ia/analise", documentos: "/advogado/dashboard/documentos", contratos: "/advogado/dashboard/contratos", financeiro: "/advogado/dashboard/financeiro", relatorios: "/advogado/dashboard/relatorios", equipe: "/advogado/dashboard/equipe", configuracoes: "/advogado/dashboard/perfil" };
const dev = process.env.NODE_ENV !== "production";
// 'unsafe-inline' em script é exigido pelo Next sem nonces. Se a tela ficar em branco, veja o console do navegador (violação de CSP).
const csp = ["default-src 'self'", `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self' data:", `connect-src 'self'${dev ? " ws: wss:" : ""}`, "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'"].join("; ");
const nextConfig = {
  reactStrictMode: true,
  experimental: { instrumentationHook: true, serverActions: { bodySizeLimit: "5mb" } }, // upload de documentos
  images: { unoptimized: true }, // não usamos next/image: desliga o otimizador (alvo de vários avisos do Next)
  poweredByHeader: false, // não anuncia "X-Powered-By: Next.js"
  async redirects() { return [...Object.entries(antigas).map(([s, d]) => ({ source: `/${s}`, destination: d, permanent: false })), { source: "/dashboard", destination: "/advogado/dashboard", permanent: false }, { source: "/dashboard/:path*", destination: "/advogado/dashboard/:path*", permanent: false }]; },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "Content-Security-Policy", value: csp },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ...(dev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
    ] }];
  },
};
export default nextConfig;
