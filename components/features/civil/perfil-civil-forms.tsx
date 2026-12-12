"use client";
import { useFormState } from "react-dom";
import { Download } from "lucide-react";
import { Msg } from "@/components/auth/msg";
import { alterarSenhaCivil, excluirMinhaConta, exportarMeusDados, salvarPerfilCivil } from "@/lib/actions/civil";
export function PerfilCivilForms({ nome, email, telefone }: { nome: string; email: string; telefone: string }) {
  const [a, acaoA] = useFormState(salvarPerfilCivil, {}); const [b, acaoB] = useFormState(alterarSenhaCivil, {}); const [c, acaoC] = useFormState(excluirMinhaConta, {});
  async function baixar() { const { json } = await exportarMeusDados(); const el = document.createElement("a"); el.href = URL.createObjectURL(new Blob([json], { type: "application/json" })); el.download = "meus-dados-trilhajus.json"; el.click(); URL.revokeObjectURL(el.href); }
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <form action={acaoA} className="card space-y-3"><h2 className="font-semibold">Seus dados</h2><p className="text-sm text-slate-500">E-mail: {email}</p>
          <label className="block text-sm">Nome<input className="input mt-1" name="name" defaultValue={nome} required /></label><label className="block text-sm">Telefone<input className="input mt-1" name="phone" defaultValue={telefone} /></label><Msg s={a} /><button className="btn">Salvar</button></form>
        <form action={acaoB} className="card space-y-3"><h2 className="font-semibold">Alterar senha</h2><input className="input" type="password" name="senha" placeholder="Nova senha (mín. 8)" minLength={8} autoComplete="new-password" required /><input className="input" type="password" name="confirma" placeholder="Repita a nova senha" autoComplete="new-password" required /><Msg s={b} /><button className="btn">Alterar senha</button></form>
      </div>
      <section className="card space-y-4"><h2 className="font-semibold">Privacidade e seus dados (LGPD)</h2>
        <div><p className="mb-2 text-sm text-slate-600">Baixe uma cópia de tudo que o TrilhaJus guarda sobre você.</p><button type="button" onClick={baixar} className="btn gap-2"><Download size={15} />Exportar meus dados</button></div>
        <form action={acaoC} className="space-y-2 border-t pt-4"><p className="text-sm text-slate-600"><b>Excluir minha conta</b>: apaga seus processos acompanhados, lembretes, documentos e conversas. Não pode ser desfeito.</p>
          <input className="input !w-64" name="confirmacao" placeholder="Digite EXCLUIR" autoComplete="off" /><Msg s={c} /><button className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Excluir minha conta</button></form></section>
    </div>
  );
}
