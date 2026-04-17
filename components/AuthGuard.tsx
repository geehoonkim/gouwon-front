"use client";

import { useAuthStore } from "@/stores/auth-store";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AuthGuard({
  children,
  requiredRole,
}: {
  children: React.ReactNode;
  requiredRole?: "ADMIN" | "MEMBER" | "GUEST";
}) {
  const { accessToken, currentUser } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!accessToken) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (requiredRole && currentUser?.role !== requiredRole) {
      router.replace("/home");
    }
  }, [accessToken, currentUser, requiredRole, pathname, router]);

  if (!accessToken) return null;
  if (requiredRole && currentUser?.role !== requiredRole) return null;

  return <>{children}</>;
}