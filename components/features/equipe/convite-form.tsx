"use client";
import { useState, useTransition } from "react";
import { createInvite } from "@/lib/actions/team";
const CARGOS = [["ADVOGADO", "Advogado"], ["SOCIO", "Sócio"], ["ASSISTENTE", "Assistente jurídico"], ["SECRETARIA", "Secretária"], ["FINANCEIRO", "Financeiro"], ["ESTAGIARIO", "Estagiário"]];
export function ConviteForm() {
  const [link, setLink] = useState(""); const [enviado, setEnviado] = useState(false); const [erro, setErro] = useState(""); const [pend, go] = useTransition();
  return (
    <div className="card space-y-3"><h2 className="font-semibold">Convidar integrante</h2>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); setErro(""); setLink(""); go(async () => { try { const r = await createInvite({ email: String(fd.get("email")), role: String(fd.get("role")) }); setLink(r.link); setEnviado(r.enviado); } catch { setErro("Não foi possível gerar o convite. Confira o e-mail."); } }); }}>
        <input className="input !w-64" type="email" name="email" placeholder="E-mail do convidado" required /><select className="input !w-auto" name="role">{CARGOS.map(([v, r]) => <option key={v} value={v}>{r}</option>)}</select><button className="btn" disabled={pend}>Gerar convite</button></form>
      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
      {link && <div className="rounded-lg bg-cinza p-3 text-sm"><p className="mb-1 font-medium">Envie este link ao convidado (vale 7 dias, só para o e-mail informado):</p><div className="flex gap-2"><input readOnly className="input" value={link} onFocus={(e) => e.currentTarget.select()} /><button className="btn" onClick={() => navigator.clipboard.writeText(link)}>Copiar</button></div><p className="mt-1 text-xs text-slate-500">{enviado ? "Um e-mail com o convite também foi enviado." : "O envio automático por e-mail não está configurado (RESEND_API_KEY e EMAIL_FROM); envie o link manualmente."}</p></div>}
    </div>
  );
}
