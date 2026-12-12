import "@/lib/net";
export const escHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Envia por Resend se RESEND_API_KEY e EMAIL_FROM existirem. Retorna false (sem erro) se não configurado ou se falhar. */
export async function enviarEmail(para: string, assunto: string, html: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY, de = process.env.EMAIL_FROM;
  if (!key || !de) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: de, to: [para], subject: assunto, html }), signal: AbortSignal.timeout(10000) });
    return r.ok;
  } catch { return false; }
}
