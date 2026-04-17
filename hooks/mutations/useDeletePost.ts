"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export function useDeletePost(postId: number, boardCode: "NOTICE" | "FREE") {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      return apiFetch(`/posts/${postId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["boardPosts", boardCode],
      });
    },
  });
}
