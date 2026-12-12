"use client";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useFormState, useFormStatus } from "react-dom";
import { Msg } from "@/components/auth/msg";
import { loginAdmin } from "./actions";
function Entrar() { const { pending } = useFormStatus(); return <button className="w-full rounded-lg bg-dourado py-3 font-semibold text-marinho hover:brightness-95 disabled:opacity-60" disabled={pending}>{pending ? "Verificando…" : "Entrar"}</button>; }
export default function AdminLogin() {
  const [s, action] = useFormState(loginAdmin, {});
  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,#1b3f73,#0a1727_65%)] p-5">
      <div className="w-full max-w-sm space-y-5 rounded-2xl bg-white p-8 shadow-2xl">
        <div className="text-center"><div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-marinho text-dourado"><ShieldCheck size={28} /></div>
          <h1 className="text-xl font-bold">Administração TrilhaJus</h1><p className="text-sm text-slate-500">Acesso restrito. Todas as ações são registradas.</p></div>
        <form action={action} className="space-y-3"><input className="input" name="email" type="email" placeholder="E-mail do administrador" aria-label="E-mail do administrador" autoComplete="username" required /><input className="input" name="password" type="password" placeholder="Senha" aria-label="Senha" autoComplete="current-password" required /><Msg s={s} /><Entrar /></form>
        <Link href="/" className="block text-center text-sm text-slate-500 hover:underline">Voltar ao site</Link>
      </div>
    </div>
  );
}
