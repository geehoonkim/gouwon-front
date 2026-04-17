"use client";

import AuthGuard from "@/components/AuthGuard";
import BoardList from "@/components/board/BoardList";
import PostForm from "@/components/board/PostForm";

export default function NoticesPage() {
  return (
    <AuthGuard>
      <div style={{ padding: "24px" }}>
        <PostForm boardCode="NOTICE" />
        <BoardList boardCode="NOTICE" title="공지 게시판" />
      </div>
    </AuthGuard>
  );
}