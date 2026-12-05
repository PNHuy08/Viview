import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import AuthGuard from "@/features/auth/components/AuthGuard";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <SiteHeader />
      {children}
      <SiteFooter />
    </AuthGuard>
  );
}
