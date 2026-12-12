"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Briefcase, User, Eye, EyeOff } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { Msg } from "@/components/auth/msg";
import { signUp } from "../actions";
function Submit() { const { pending } = useFormStatus(); return <button className="w-full rounded-lg bg-dourado py-3 font-semibold text-marinho hover:brightness-95 disabled:opacity-60" disabled={pending}>{pending ? "Aguarde…" : "Cadastrar"}</button>; }
function Senha({ name, ph }: { name: string; ph: string }) {
  const [v, setV] = useState(false);
  return (<div className="relative"><input className="input pr-10" name={name} type={v ? "text" : "password"} placeholder={ph} minLength={8} autoComplete="new-password" required />
    <button type="button" onClick={() => setV(!v)} aria-label="Mostrar senha" className="absolute right-3 top-3 text-slate-500">{v ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>);
}
function Form() {
  const convite = useSearchParams().get("convite") ?? "";
  const [tipo, setTipo] = useState<"ADVOGADO" | "CIVIL">("ADVOGADO");
  const t = convite ? "ADVOGADO" : tipo;
  const [s, action] = useFormState(signUp, {});
  const Op = ({ v, I, l }: { v: "ADVOGADO" | "CIVIL"; I: typeof User; l: string }) => (
    <button type="button" onClick={() => setTipo(v)} className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium ${t === v ? "border-azul bg-azul/10 text-azul" : "border-slate-300"}`}><I size={16} />{l}</button>);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="invite" value={convite} /><input type="hidden" name="tipo" value={t} />
      {!convite && <div className="flex gap-2"><Op v="ADVOGADO" I={Briefcase} l="Sou advogado(a)" /><Op v="CIVIL" I={User} l="Sou pessoa civil" /></div>}
      <input className="input" name="name" placeholder="Nome completo" aria-label="Nome completo" required />
      <div className="grid gap-3 sm:grid-cols-2"><input className="input" name="email" type="email" placeholder="E-mail" aria-label="E-mail" autoComplete="email" required /><input className="input" name="phone" type="tel" placeholder="(11) 98765-4321" aria-label="(11) 98765-4321" required /></div>
      {t === "ADVOGADO" && <input className="input" name="oab" placeholder="OAB com UF (ex.: PE 858474)" aria-label="Número da OAB (ex.: PE 12345)" required />}
      {t === "ADVOGADO" && !convite && <input className="input" name="officeName" placeholder="Nome do escritório" aria-label="Nome do escritório" required />}
      <Senha name="password" ph="Crie uma senha segura" /><Senha name="confirm" ph="Digite a senha novamente" />
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="terms" className="mt-1" required /> Li e aceito os <Link href="/termos" target="_blank" className="text-azul underline">Termos de Uso</Link> e a <Link href="/privacidade" target="_blank" className="text-azul underline">Política de Privacidade</Link>.</label>
      <Msg s={s} /><Submit />
    </form>
  );
}
export default function Cadastro() {
  return (
    <AuthCard title="Criar sua conta" subtitle="Comece agora e transforme sua gestão jurídica.">
      <Suspense><Form /></Suspense>
      <p className="text-center text-sm text-slate-600">Já tem uma conta? <Link href="/login" className="font-semibold text-azul">Faça login</Link></p>
    </AuthCard>
  );
}
