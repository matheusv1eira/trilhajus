export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Redes sem IPv6 funcional deixam as chamadas ao Supabase lentas (~10 s) ou falhando ("fetch failed").
    // Preferir IPv4 vale para TODO o servidor, inclusive login, cadastro e sessão.
    const dns = await import("node:dns");
    dns.setDefaultResultOrder("ipv4first");
  }
}
