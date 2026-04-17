"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import { apiFetch } from "@/lib/api";

type Recommendation = {
  id: number;
  title: string;
  description?: string | null;
  linkUrl?: string | null;
  imageUrl?: string | null;
  createdAt: string;
  meeting?: {
    id: number;
    title: string;
    meetingAt: string;
  } | null;
  author: {
    loginId: string;
    profile?: {
      nickname?: string | null;
    } | null;
  };
};

const DEFAULT_RECOMMENDATION_IMAGE = "/default-profile.png";

function resolveImage(image: string | null | undefined) {
  if (!image) return DEFAULT_RECOMMENDATION_IMAGE;
  return image;
}

export default function RecommendationsPage() {
  const [items, setItems] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadRecommendations = async () => {
    setLoading(true);

    try {
      const data = await apiFetch<Recommendation[]>("/recommendations");
      setItems(data);
      setMessage("");
    } catch (error: any) {
      setMessage(error.message || "추천 콘텐츠를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, []);

  return (
    <AuthGuard>
      <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 24px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 700, marginBottom: "24px" }}>
          추천 콘텐츠
        </h1>

        {loading ? (
          <p>추천 콘텐츠를 불러오는 중...</p>
        ) : message ? (
          <p>{message}</p>
        ) : items.length === 0 ? (
          <p>등록된 추천 콘텐츠가 없습니다.</p>
        ) : (
          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "20px",
            }}
          >
            {items.map((item) => (
              <article
                key={item.id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "16px",
                  overflow: "hidden",
                  backgroundColor: "#fff",
                }}
              >
                <img
                  src={resolveImage(item.imageUrl)}
                  alt={item.title}
                  style={{
                    width: "100%",
                    aspectRatio: "4 / 3",
                    objectFit: "cover",
                    borderBottom: "1px solid #ddd",
                  }}
                />

                <div style={{ padding: "18px", display: "grid", gap: "10px" }}>
                  <div>
                    <h2 style={{ fontSize: "18px", fontWeight: 700 }}>{item.title}</h2>
                    <p style={{ color: "#666", marginTop: "6px", lineHeight: 1.5 }}>
                      {item.description || "설명이 아직 없습니다."}
                    </p>
                  </div>

                  <p style={{ color: "#888", fontSize: "14px" }}>
                    추천자: {item.author.profile?.nickname || item.author.loginId}
                  </p>

                  {item.meeting && (
                    <div
                      style={{
                        padding: "10px 12px",
                        borderRadius: "12px",
                        backgroundColor: "#f8fafc",
                        border: "1px solid #e5e7eb",
                        fontSize: "14px",
                        color: "#334155",
                      }}
                    >
                      <strong>관련 모임</strong>
                      <div style={{ marginTop: "4px" }}>{item.meeting.title}</div>
                      <div style={{ color: "#64748b", marginTop: "2px" }}>
                        {new Date(item.meeting.meetingAt).toLocaleString("ko-KR")}
                      </div>
                    </div>
                  )}

                  {item.linkUrl ? (
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "#1d4ed8", textDecoration: "underline" }}
                    >
                      콘텐츠 보러가기
                    </a>
                  ) : (
                    <p style={{ color: "#999" }}>등록된 링크가 없습니다.</p>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </AuthGuard>
  );
}
