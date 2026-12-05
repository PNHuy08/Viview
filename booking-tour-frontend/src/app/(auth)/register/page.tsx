import { Suspense } from "react";
import RegisterForm from "@/features/auth/components/RegisterForm";

export default function RegisterPage() {
  return (
    <Suspense fallback={<div>Đang tải...</div>}>
      <RegisterForm />
    </Suspense>
  );
}

