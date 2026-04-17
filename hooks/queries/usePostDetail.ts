"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export function usePostDetail(postId: number) {
  return useQuery({
    queryKey: ["postDetail", postId],
    queryFn: () => apiFetch(`/posts/${postId}`),
    enabled: !!postId,
  });
}