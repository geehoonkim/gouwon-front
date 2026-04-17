"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export function useBoardPosts(boardCode: "NOTICE" | "FREE") {
  return useQuery({
    queryKey: ["boardPosts", boardCode],
    queryFn: () => apiFetch(`/boards/${boardCode}/posts`),
  });
}