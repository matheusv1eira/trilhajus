import { AppShell } from "@/components/layout/app-shell";
import { requireCivil } from "@/lib/auth";
export default async function MinhaAreaLayout({ children }: { children: React.ReactNode }) {
  const c = await requireCivil(); // bloqueia advogado
  return <AppShell area="civil" nome={c.name}>{children}</AppShell>;
}
