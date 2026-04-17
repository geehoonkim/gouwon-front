"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { API_BASE_URL } from "@/lib/api";

export default function LoginPage() {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect");

  const { accessToken, currentUser, setAuth } = useAuthStore();

  useEffect(() => {
    if (accessToken && currentUser) {
      if (redirectTarget) {
        router.replace(redirectTarget);
        return;
      }

      if (currentUser.role === "ADMIN") {
        router.replace("/admin");
      } else {
        router.replace("/home");
      }
    }
  }, [accessToken, currentUser, redirectTarget, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ loginId, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "로그인 실패");
      }

      setAuth(data.accessToken, data.user);
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("currentUser", JSON.stringify(data.user));

      if (redirectTarget) {
        router.replace(redirectTarget);
        return;
      }

      if (data.user.role === "ADMIN") {
        router.replace("/admin");
      } else {
        router.replace("/home");
      }
    } catch (err: any) {
      setError(err.message || "로그인 실패");
    }
  };

  return (
    <div style={{ padding: "40px" }}>
      <h1>로그인</h1>

      <form onSubmit={handleLogin} style={{ display: "grid", gap: "12px" }}>
        <input
          value={loginId}
          onChange={(e) => setLoginId(e.target.value)}
          placeholder="아이디"
        />

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="비밀번호"
        />

        <button type="submit">로그인</button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
