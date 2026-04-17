"use client";

import AuthGuard from "@/components/AuthGuard";
import { useParams } from "next/navigation";
import PostDetail from "@/components/board/PostDetail";

export default function InsightDetailPage() {
  const params = useParams() as { id: string };
  const id = Number(params.id);

  return (
    <AuthGuard>
      <PostDetail
        postId={id}
        boardCode="FREE"
        emptyMessage="게시글이 없습니다."
      />
    </AuthGuard>
  );
}
