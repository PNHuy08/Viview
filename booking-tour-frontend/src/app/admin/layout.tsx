import AuthGuard from "@/features/auth/components/AuthGuard";
import { AdminShell } from "@/features/admin/components/AdminShell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <AdminShell>{children}</AdminShell>
    </AuthGuard>
  );
}
