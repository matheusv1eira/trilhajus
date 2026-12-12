import type { FormState } from "@/app/(auth)/actions";
export function Msg({ s }: { s: FormState }) {
  if (s.erro) return <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{s.erro}</p>;
  if (s.ok) return <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-verde">{s.ok}</p>;
  return null;
}
