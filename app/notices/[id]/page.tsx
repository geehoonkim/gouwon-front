"use client";

import AuthGuard from "@/components/AuthGuard";
import { useParams } from "next/navigation";
import PostDetail from "@/components/board/PostDetail";

export default function NoticeDetailPage() {
  const params = useParams() as { id: string };
  const id = Number(params.id);

  return (
    <AuthGuard>
      <PostDetail postId={id} boardCode="NOTICE" emptyMessage="없음" />
    </AuthGuard>
  );
}
