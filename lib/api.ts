import { useAuthStore } from "@/stores/auth-store";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";

function handleAuthFailure() {
  useAuthStore.getState().logout();

  if (typeof window === "undefined") return;

  localStorage.removeItem("accessToken");
  localStorage.removeItem("currentUser");

  const currentPath = `${window.location.pathname}${window.location.search}`;
  const loginUrl = `/login?redirect=${encodeURIComponent(currentPath)}`;

  if (window.location.pathname !== "/login") {
    window.location.href = loginUrl;
  }
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const token = useAuthStore.getState().accessToken;
  const isFormData = options?.body instanceof FormData;

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(!isFormData ? { "Content-Type": "application/json" } : {}),
      ...(options?.headers || {}),
    },
  });

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : await res.text();

  if (
    !res.ok &&
    (res.status === 401 ||
      (typeof data === "object" &&
        data !== null &&
        ("message" in data &&
          (data.message === "토큰 유효하지 않음" ||
            data.message === "토큰 없음"))))
  ) {
    handleAuthFailure();
  }

  if (!res.ok) {
    if (typeof data === "object" && data !== null && "message" in data) {
      throw new Error(String(data.message));
    }

    throw new Error(typeof data === "string" ? data : "요청 실패");
  }

  return data;
}
