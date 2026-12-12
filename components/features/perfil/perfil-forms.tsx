"use client";
import { useFormState } from "react-dom";
import { Msg } from "@/components/auth/msg";
import { alterarSenha, salvarPerfil } from "@/lib/actions/perfil";
export function PerfilForms({ nome, telefone, oab, escritorio, admin }: { nome: string; telefone: string; oab: string; escritorio: string; admin: boolean }) {
  const [a, acaoA] = useFormState(salvarPerfil, {}); const [b, acaoB] = useFormState(alterarSenha, {});
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form action={acaoA} className="card space-y-3"><h2 className="font-semibold">Seus dados</h2>
        <label className="block text-sm">Nome<input className="input mt-1" name="name" defaultValue={nome} required /></label>
        <label className="block text-sm">Telefone<input className="input mt-1" name="phone" defaultValue={telefone} /></label>
        <label className="block text-sm">OAB (com a UF)<input className="input mt-1" name="oab" defaultValue={oab} placeholder="PE 858474" /><span className="text-xs text-slate-500">Usada para reconhecer seus processos no DJEN (Processos → Sincronizar).</span></label>
        {admin ? <label className="block text-sm">Nome do escritório<input className="input mt-1" name="officeName" defaultValue={escritorio} /></label> : <p className="text-sm text-slate-500">Escritório: <b>{escritorio}</b> (só o administrador altera).</p>}
        <Msg s={a} /><button className="btn">Salvar</button></form>
      <form action={acaoB} className="card space-y-3"><h2 className="font-semibold">Alterar senha</h2>
        <input className="input" type="password" name="senha" placeholder="Nova senha (mín. 8)" minLength={8} autoComplete="new-password" required /><input className="input" type="password" name="confirma" placeholder="Repita a nova senha" autoComplete="new-password" required />
        <Msg s={b} /><button className="btn">Alterar senha</button></form>
    </div>
  );
}
