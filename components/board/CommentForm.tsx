"use client";

import { useState } from "react";
import { useCreateComment } from "@/hooks/mutations/useCreateComment";
import { useAuthStore } from "@/stores/auth-store";

export default function CommentForm({ postId }: { postId: number }) {
  const { currentUser } = useAuthStore();
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");

  const createComment = useCreateComment(postId);

  if (currentUser?.role === "GUEST") {
    return (
      <div
        style={{
          marginTop: "20px",
          border: "1px solid #ddd",
          padding: "16px",
          borderRadius: "10px",
          backgroundColor: "#fafafa",
        }}
      >
        <p style={{ margin: 0, color: "#666" }}>
          댓글 작성은 멤버 이상만 가능합니다.
        </p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    try {
      await createComment.mutateAsync({ content });
      setMessage("댓글 작성 성공");
      setContent("");
    } catch (error: any) {
      setMessage(error.message || "댓글 작성 실패");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "grid",
        gap: "12px",
        marginTop: "20px",
        border: "1px solid #ddd",
        padding: "16px",
        borderRadius: "10px",
      }}
    >
      <h3 style={{ fontSize: "18px", fontWeight: 700 }}>댓글 쓰기</h3>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="댓글 내용"
        rows={4}
        style={{
          padding: "12px",
          border: "1px solid #ccc",
          borderRadius: "8px",
        }}
      />

      <button
        type="submit"
        disabled={createComment.isPending}
        style={{
          padding: "12px",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
        }}
      >
        {createComment.isPending ? "작성 중..." : "댓글 작성"}
      </button>

      {message && <p>{message}</p>}
    </form>
  );
}
