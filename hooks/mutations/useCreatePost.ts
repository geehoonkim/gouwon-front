"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      boardCode: "NOTICE" | "FREE";
      title: string;
      content: string;
    }) => {
      return apiFetch("/posts", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["boardPosts", variables.boardCode],
      });
    },
  });
}