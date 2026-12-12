import { AppShell } from "@/components/layout/app-shell";
import { requirePlatformAdmin } from "@/lib/auth";
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requirePlatformAdmin(); // não logado → /admin/login; logado e não admin → 404
  return <AppShell area="admin" nome={admin.email}>{children}</AppShell>;
}
