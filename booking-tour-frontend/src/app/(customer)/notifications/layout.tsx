import AuthGuard from "@/features/auth/components/AuthGuard";

export default function CustomerNotificationsLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard allowedRoles={["CUSTOMER"]}>{children}</AuthGuard>;
}
