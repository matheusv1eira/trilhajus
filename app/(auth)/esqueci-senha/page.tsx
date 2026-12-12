"use client";
import Link from "next/link";
import { useFormState } from "react-dom";
import { AuthCard } from "@/components/auth/auth-card";
import { Msg } from "@/components/auth/msg";
import { forgotPassword } from "../actions";
export default function Esqueci() {
  const [s, action] = useFormState(forgotPassword, {});
  return (
    <AuthCard title="Recuperar senha">
      <form action={action} className="space-y-3">
        <input className="input" name="email" type="email" placeholder="E-mail cadastrado" aria-label="E-mail cadastrado" required />
        <Msg s={s} /><button className="btn w-full">Enviar instruções</button>
      </form>
      <Link href="/login" className="block text-center text-sm text-azul">Voltar ao login</Link>
    </AuthCard>
  );
}
