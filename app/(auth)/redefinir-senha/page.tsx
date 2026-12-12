"use client";
import { useFormState } from "react-dom";
import { AuthCard } from "@/components/auth/auth-card";
import { Msg } from "@/components/auth/msg";
import { resetPassword } from "../actions";
export default function Redefinir() {
  const [s, action] = useFormState(resetPassword, {});
  return (
    <AuthCard title="Nova senha">
      <form action={action} className="space-y-3">
        <input className="input" name="password" type="password" placeholder="Nova senha (mín. 8)" aria-label="Nova senha (mín. 8)" minLength={8} autoComplete="new-password" required />
        <Msg s={s} /><button className="btn w-full">Salvar nova senha</button>
      </form>
    </AuthCard>
  );
}
