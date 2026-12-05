import { Suspense } from "react";
import LoginForm from "@/features/auth/components/LoginForm";
export default function LoginPage() {
  return (
    <Suspense fallback={<div>Đang tải...</div>}>
      <LoginForm />
    </Suspense>
  );
}
