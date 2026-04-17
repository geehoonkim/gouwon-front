"use client";

import AuthGuard from "@/components/AuthGuard";
import BoardList from "@/components/board/BoardList";
import PostForm from "@/components/board/PostForm";

export default function InsightPage() {
  return (
    <AuthGuard>
      <div style={{ padding: "24px" }}>
        <PostForm boardCode="FREE" />
        <BoardList boardCode="FREE" title="자유 게시판" />
      </div>
    </AuthGuard>
  );
}