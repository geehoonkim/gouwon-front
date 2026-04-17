"use client";

import Link from "next/link";
import { useBoardPosts } from "@/hooks/queries/useBoardPosts";

export default function BoardList({
  boardCode,
  title,
}: {
  boardCode: "NOTICE" | "FREE";
  title: string;
}) {
  const { data, isLoading, error } = useBoardPosts(boardCode);

  if (isLoading) return <p>불러오는 중...</p>;
  if (error) return <p>게시글을 불러오지 못했습니다.</p>;

  return (
    <section style={{ padding: "24px" }}>
      <h1 style={{ fontSize: "28px", fontWeight: 700, marginBottom: "20px" }}>
        {title}
      </h1>

      <div style={{ display: "grid", gap: "12px" }}>
        {Array.isArray(data) && data.length === 0 && <p>게시글이 없습니다.</p>}

        {Array.isArray(data) &&
          data.map((post: any) => (
            <Link
              key={post.id}
              href={`/${boardCode === "NOTICE" ? "notices" : "insight"}/${post.id}`}
              style={{
                display: "block",
                padding: "16px",
                border: "1px solid #ddd",
                borderRadius: "10px",
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <h2 style={{ fontSize: "18px", fontWeight: 600 }}>{post.title}</h2>
              <p style={{ color: "#666", marginTop: "8px" }}>
                작성자: {post.author?.profile?.nickname || post.author?.loginId}
              </p>
              <p style={{ color: "#999", marginTop: "4px" }}>
                댓글 {post._count?.comments ?? 0}개
              </p>
            </Link>
          ))}
      </div>
    </section>
  );
}