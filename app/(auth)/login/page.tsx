"use client";
import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { AuthCard } from "@/components/auth/auth-card";
import { Msg } from "@/components/auth/msg";
import { login } from "../actions";
function Submit() { const { pending } = useFormStatus(); return <button className="w-full rounded-lg bg-dourado py-3 font-semibold text-marinho hover:brightness-95 disabled:opacity-60" disabled={pending}>{pending ? "Aguarde…" : "Entrar"}</button>; }
export default function Login() {
  const [s, action] = useFormState(login, {});
  return (
    <AuthCard title="Entrar" subtitle="Advogados e pessoas civis entram por aqui; cada um é levado à sua área.">
      <form action={action} className="space-y-3">
        <input className="input" name="email" type="email" placeholder="E-mail" aria-label="E-mail" autoComplete="email" required />
        <input className="input" name="password" type="password" placeholder="Senha" aria-label="Senha" autoComplete="current-password" required />
        <Msg s={s} /><Submit />
      </form>
      <Link href="/esqueci-senha" className="block text-center text-sm text-azul hover:underline">Esqueci minha senha</Link>
      <p className="text-center text-sm text-slate-600">Não tem conta? <Link href="/cadastro" className="font-semibold text-azul">Cadastre-se</Link></p>
    </AuthCard>
  );
}
