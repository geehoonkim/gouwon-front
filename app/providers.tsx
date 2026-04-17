"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const { setAuth } = useAuthStore();

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    const user = localStorage.getItem("currentUser");

    if (token && user) {
      setAuth(token, JSON.parse(user));
    }
  }, [setAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}