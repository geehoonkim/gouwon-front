"use client";

import { useState } from "react";
import { useCreatePost } from "@/hooks/mutations/useCreatePost";
import { useAuthStore } from "@/stores/auth-store";

export default function PostForm({
  boardCode,
}: {
  boardCode: "NOTICE" | "FREE";
}) {
  const { currentUser } = useAuthStore();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");

  const { mutateAsync, isPending } = useCreatePost();
  const canWriteNotice = currentUser?.role === "ADMIN";
  const canWriteFree =
    currentUser?.role === "ADMIN" || currentUser?.role === "MEMBER";
  const canWrite = boardCode === "NOTICE" ? canWriteNotice : canWriteFree;

  if (!canWrite) {
    return (
      <div
        style={{
          marginBottom: "24px",
          border: "1px solid #ddd",
          padding: "16px",
          borderRadius: "10px",
          backgroundColor: "#fafafa",
        }}
      >
        <p style={{ margin: 0, color: "#666" }}>
          {boardCode === "NOTICE"
            ? "공지 글쓰기는 관리자만 가능합니다."
            : "자유 게시판 글쓰기는 멤버 이상만 가능합니다."}
        </p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    try {
      await mutateAsync({
        boardCode,
        title,
        content,
      });

      setMessage("글 작성 성공");
      setTitle("");
      setContent("");
    } catch (error: any) {
      setMessage(error.message || "글 작성 실패");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "grid",
        gap: "12px",
        marginBottom: "24px",
        border: "1px solid #ddd",
        padding: "16px",
        borderRadius: "10px",
      }}
    >
      <h2 style={{ fontSize: "20px", fontWeight: 700 }}>글쓰기</h2>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="제목"
        disabled={isPending}
        style={{
          padding: "12px",
          border: "1px solid #ccc",
          borderRadius: "8px",
        }}
      />

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="내용"
        rows={6}
        disabled={isPending}
        style={{
          padding: "12px",
          border: "1px solid #ccc",
          borderRadius: "8px",
        }}
      />

      <button
        type="submit"
        disabled={isPending}
        style={{
          padding: "12px",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
        }}
      >
        {isPending ? "작성 중..." : "글 작성"}
      </button>

      {message && <p>{message}</p>}
    </form>
  );
}
